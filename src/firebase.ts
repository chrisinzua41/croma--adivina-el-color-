import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  ActiveBanStatus,
  ActivePlayerGift,
  ActiveWarningStatus,
  AdminConfig,
  BanTargetType,
  BannedPlayerEntry,
  ChatMessage,
  FriendGift,
  FriendRequest,
  FriendRequestStatus,
  GiftPayload,
  PlayerGiftEntry,
  PlayerStats,
  PublicPlayerProfile,
  RedeemCode,
  RegisteredPlayerEntry,
  VerificationBadgeStyle,
  VerifiedPlayerEntry,
  WarnedPlayerEntry,
} from './types/game';
import { OWNER_ADMIN_EMAIL } from './utils/storage';
import {
  DEFAULT_VERIFICATION_STYLE,
  getVerificationStyleMeta,
  normalizeVerificationLabel,
} from './utils/verification';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function subscribeToAuth(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code)
        : '';
    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      return null;
    }
    throw error;
  }
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

function buildMutableProgressPayload(stats: PlayerStats) {
  return {
    gamesPlayed: Math.max(0, Math.round(stats.gamesPlayed)),
    totalRounds: Math.max(0, Math.round(stats.totalRounds)),
    correctRounds: Math.max(0, Math.round(stats.correctRounds)),
    bestScore: Math.max(0, Math.round(stats.bestScore)),
    bestStreak: Math.max(0, Math.round(stats.bestStreak)),
    bestMixerAccuracy: Math.min(
      100,
      Math.max(0, Math.round(stats.bestMixerAccuracy))
    ),
    soundEnabled: Boolean(stats.soundEnabled),
    pointsBalance: Math.max(0, Math.round(stats.pointsBalance)),
    adminUnlocked: Boolean(stats.adminUnlocked),
    freeHints: Math.max(0, Math.round(stats.freeHints)),
    streakShields: Math.max(0, Math.round(stats.streakShields)),
    liveDeltaUnlocked: Boolean(stats.liveDeltaUnlocked),
    skipIntro: Boolean(stats.skipIntro),
    discoveredColors: (Array.isArray(stats.discoveredColors)
      ? stats.discoveredColors
      : []
    ).slice(0, 36),
    topTimes: (Array.isArray(stats.topTimes) ? stats.topTimes : []).slice(
      0,
      10
    ),
    redeemedCodes: (Array.isArray(stats.redeemedCodes)
      ? stats.redeemedCodes
      : []
    )
      .filter((c): c is string => typeof c === 'string' && c.length > 0)
      .slice(0, 50),
    level: Math.min(9999, Math.max(1, Math.round(stats.level || 1))),
    xp: Math.max(0, Math.round(stats.xp || 0)),
    eliminators: Math.max(0, Math.round(stats.eliminators || 0)),
    xpBoostCharges: Math.max(0, Math.round(stats.xpBoostCharges || 0)),
    pointBoostCharges: Math.max(0, Math.round(stats.pointBoostCharges || 0)),
    vipUnlocked: Boolean(stats.vipUnlocked),
  };
}

export async function loadUserProgressFromCloud(
  uid: string
): Promise<Partial<PlayerStats> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as Partial<PlayerStats>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProgressToCloud(
  uid: string,
  stats: PlayerStats,
  isCreate: boolean
): Promise<void> {
  const path = `users/${uid}`;
  const mutable = buildMutableProgressPayload(stats);
  try {
    const ref = doc(db, 'users', uid);
    if (isCreate) {
      await setDoc(ref, {
        ownerId: uid,
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isCreate ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function loadGlobalConfigFromCloud(): Promise<Partial<AdminConfig> | null> {
  const path = 'app_config/global';
  try {
    const snap = await getDoc(doc(db, 'app_config', 'global'));
    if (!snap.exists()) return null;
    return snap.data() as Partial<AdminConfig>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveGlobalConfigToCloud(
  config: AdminConfig
): Promise<void> {
  const path = 'app_config/global';
  const payload = {
    roundsPerMatch: Math.min(50, Math.max(1, Math.round(config.roundsPerMatch))),
    survivalLives: Math.min(20, Math.max(1, Math.round(config.survivalLives))),
    basePoints: Math.min(10000, Math.max(10, Math.round(config.basePoints))),
    hintPenalty: Math.min(1000, Math.max(0, Math.round(config.hintPenalty))),
    revealTargetCodeInPlay: Boolean(config.revealTargetCodeInPlay),
    adminUsers: (Array.isArray(config.adminUsers)
      ? config.adminUsers
      : []
    ).slice(0, 50),
    announcementText: String(config.announcementText || '').slice(0, 500),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementTone:
      config.announcementTone === 'highlight' ||
      config.announcementTone === 'alert'
        ? config.announcementTone
        : 'neutral',
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'app_config', 'global');
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function parseRedeemCodeDoc(data: Record<string, unknown>): RedeemCode {
  return {
    code: String(data.code || ''),
    active: Boolean(data.active),
    maxUses: Math.max(0, Number(data.maxUses) || 0),
    usesCount: Math.max(0, Number(data.usesCount) || 0),
    rewardPoints: Math.max(0, Number(data.rewardPoints) || 0),
    rewardFreeHints: Math.max(0, Number(data.rewardFreeHints) || 0),
    rewardStreakShields: Math.max(0, Number(data.rewardStreakShields) || 0),
    rewardUnlockLiveDelta: Boolean(data.rewardUnlockLiveDelta),
    rewardUnlockAdmin: Boolean(data.rewardUnlockAdmin),
    requiredPoints: Math.max(0, Number(data.requiredPoints) || 0),
    requiredGames: Math.max(0, Number(data.requiredGames) || 0),
    requiredItem:
      data.requiredItem === 'free_hint' ||
      data.requiredItem === 'streak_shield' ||
      data.requiredItem === 'live_delta'
        ? data.requiredItem
        : 'none',
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
  };
}

export async function listRedeemCodesFromCloud(): Promise<RedeemCode[]> {
  const path = 'redeem_codes';
  try {
    const snap = await getDocs(query(collection(db, 'redeem_codes'), limit(100)));
    return snap.docs.map((d) =>
      parseRedeemCodeDoc(d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getRedeemCodeFromCloud(
  code: string
): Promise<RedeemCode | null> {
  const path = `redeem_codes/${code}`;
  try {
    const snap = await getDoc(doc(db, 'redeem_codes', code));
    if (!snap.exists()) return null;
    return parseRedeemCodeDoc(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveRedeemCodeToCloud(
  adminUid: string,
  item: RedeemCode,
  isCreate: boolean
): Promise<void> {
  const path = `redeem_codes/${item.code}`;
  const mutable = {
    active: Boolean(item.active),
    maxUses: Math.min(1000000, Math.max(0, Math.round(item.maxUses))),
    usesCount: Math.min(1000000, Math.max(0, Math.round(item.usesCount))),
    rewardPoints: Math.min(1000000, Math.max(0, Math.round(item.rewardPoints))),
    rewardFreeHints: Math.min(1000, Math.max(0, Math.round(item.rewardFreeHints))),
    rewardStreakShields: Math.min(
      1000,
      Math.max(0, Math.round(item.rewardStreakShields))
    ),
    rewardUnlockLiveDelta: Boolean(item.rewardUnlockLiveDelta),
    rewardUnlockAdmin: Boolean(item.rewardUnlockAdmin),
    requiredPoints: Math.min(
      1000000,
      Math.max(0, Math.round(item.requiredPoints))
    ),
    requiredGames: Math.min(100000, Math.max(0, Math.round(item.requiredGames))),
    requiredItem: item.requiredItem,
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'redeem_codes', item.code);
    if (isCreate) {
      await setDoc(ref, {
        code: item.code,
        ...mutable,
        usesCount: 0,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, mutable);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isCreate ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function incrementRedeemCodeUsesInCloud(
  code: string,
  currentUsesCount: number
): Promise<void> {
  const path = `redeem_codes/${code}`;
  try {
    await updateDoc(doc(db, 'redeem_codes', code), {
      usesCount: Math.max(0, Math.round(currentUsesCount)) + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRedeemCodeFromCloud(code: string): Promise<void> {
  const path = `redeem_codes/${code}`;
  try {
    await deleteDoc(doc(db, 'redeem_codes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* -------------------------------------------------------------------------- */
/* Supreme-Owner Exclusive BanPlayer Helpers                                  */
/* -------------------------------------------------------------------------- */

export async function hashBanIdentifier(
  rawIdentifier: string,
  targetType: BanTargetType
): Promise<string> {
  const normalized =
    targetType === 'email'
      ? rawIdentifier.trim().toLowerCase()
      : rawIdentifier.trim();
  const data = new TextEncoder().encode(normalized);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function listOwnerBansFromCloud(): Promise<BannedPlayerEntry[]> {
  const path = 'owner_bans';
  try {
    const snap = await getDocs(query(collection(db, 'owner_bans'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        banId: String(data.banId || d.id),
        targetLabel: String(data.targetLabel || ''),
        targetType: data.targetType === 'uid' ? 'uid' : 'email',
        active: Boolean(data.active),
        reason: String(data.reason || ''),
        createdBy:
          typeof data.createdBy === 'string' ? data.createdBy : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function collectUserModerationCandidates(
  user: User
): Array<{ value: string; type: BanTargetType }> {
  const emails = new Set<string>();
  const rawEmails = [
    user.email,
    ...(user.providerData?.map((provider) => provider.email) ?? []),
  ];

  for (const raw of rawEmails) {
    const cleaned = (raw || '').trim().toLowerCase();
    if (!cleaned) continue;
    if (cleaned === OWNER_ADMIN_EMAIL) {
      return [];
    }
    emails.add(cleaned);
    const atIdx = cleaned.indexOf('@');
    if (atIdx > 0) {
      const local = cleaned.slice(0, atIdx);
      const domain = cleaned.slice(atIdx + 1);
      if (domain === 'gmail.com' || domain === 'googlemail.com') {
        const dotless = local.replace(/\./g, '');
        if (dotless && dotless !== local) {
          emails.add(`${dotless}@${domain}`);
        }
      }
    }
  }

  const candidates: Array<{ value: string; type: BanTargetType }> = [];
  for (const email of emails) {
    candidates.push({ value: email, type: 'email' });
  }
  if (user.uid) {
    candidates.push({ value: user.uid.trim(), type: 'uid' });
  }
  return candidates;
}

export async function banPlayerInCloud(
  ownerUid: string,
  rawTarget: string,
  rawReason: string
): Promise<BannedPlayerEntry> {
  const targetType: BanTargetType = rawTarget.includes('@') ? 'email' : 'uid';
  const targetLabel = (
    targetType === 'email' ? rawTarget.trim().toLowerCase() : rawTarget.trim()
  ).slice(0, 160);
  const reason = (
    rawReason.trim() || 'Cuenta suspendida por el propietario.'
  ).slice(0, 200);
  const banId = await hashBanIdentifier(targetLabel, targetType);
  const path = `owner_bans/${banId}`;

  try {
    const ownerRef = doc(db, 'owner_bans', banId);
    const statusRef = doc(db, 'banned_players', banId);
    const [ownerSnap, statusSnap] = await Promise.all([
      getDoc(ownerRef),
      getDoc(statusRef),
    ]);
    const batch = writeBatch(db);

    if (ownerSnap.exists()) {
      batch.update(ownerRef, {
        active: true,
        reason,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ownerRef, {
        banId,
        targetLabel,
        targetType,
        active: true,
        reason,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (statusSnap.exists()) {
      batch.update(statusRef, {
        active: true,
        reason,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(statusRef, {
        banId,
        active: true,
        reason,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return {
      banId,
      targetLabel,
      targetType,
      active: true,
      reason,
      createdBy: ownerUid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleBanStatusInCloud(
  ownerUid: string,
  banId: string,
  active: boolean
): Promise<void> {
  const path = `owner_bans/${banId}`;
  try {
    const ownerRef = doc(db, 'owner_bans', banId);
    const statusRef = doc(db, 'banned_players', banId);
    const [ownerSnap, statusSnap] = await Promise.all([
      getDoc(ownerRef),
      getDoc(statusRef),
    ]);
    const ownerData = ownerSnap.exists()
      ? (ownerSnap.data() as Record<string, unknown>)
      : null;
    const reason =
      ownerData && typeof ownerData.reason === 'string'
        ? ownerData.reason.slice(0, 200)
        : 'Cuenta suspendida por el propietario.';

    const batch = writeBatch(db);
    if (ownerSnap.exists()) {
      batch.update(ownerRef, {
        active,
        updatedAt: serverTimestamp(),
      });
    }
    if (statusSnap.exists()) {
      batch.update(statusRef, {
        active,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(statusRef, {
        banId,
        active,
        reason,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBanInCloud(banId: string): Promise<void> {
  const path = `owner_bans/${banId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'owner_bans', banId));
    batch.delete(doc(db, 'banned_players', banId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkUserBanStatusInCloud(
  user: User
): Promise<ActiveBanStatus> {
  const candidates = collectUserModerationCandidates(user);
  if (candidates.length === 0) {
    return { banned: false, reason: '' };
  }

  for (const candidate of candidates) {
    const banId = await hashBanIdentifier(candidate.value, candidate.type);
    const path = `banned_players/${banId}`;
    try {
      const snap = await getDoc(doc(db, 'banned_players', banId));
      if (snap.exists()) {
        const data = snap.data() as Record<string, unknown>;
        if (data.active === true) {
          return {
            banned: true,
            reason:
              typeof data.reason === 'string' && data.reason.trim().length > 0
                ? data.reason
                : 'Tu cuenta fue suspendida por el administrador propietario.',
          };
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  return { banned: false, reason: '' };
}

/* -------------------------------------------------------------------------- */
/* Supreme-Owner Exclusive Player Warnings Helpers                            */
/* -------------------------------------------------------------------------- */

export async function listOwnerWarningsFromCloud(): Promise<
  WarnedPlayerEntry[]
> {
  const path = 'owner_warnings';
  try {
    const snap = await getDocs(
      query(collection(db, 'owner_warnings'), limit(100))
    );
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        warnId: String(data.warnId || d.id),
        targetLabel: String(data.targetLabel || ''),
        targetType: data.targetType === 'uid' ? 'uid' : 'email',
        active: Boolean(data.active),
        message: String(data.message || ''),
        warningCount: Math.max(1, Number(data.warningCount) || 1),
        createdBy:
          typeof data.createdBy === 'string' ? data.createdBy : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function warnPlayerInCloud(
  ownerUid: string,
  rawTarget: string,
  rawMessage: string
): Promise<WarnedPlayerEntry> {
  const targetType: BanTargetType = rawTarget.includes('@') ? 'email' : 'uid';
  const targetLabel = (
    targetType === 'email' ? rawTarget.trim().toLowerCase() : rawTarget.trim()
  ).slice(0, 160);
  const message = (
    rawMessage.trim() ||
    'Advertencia del propietario: cumple con las normas del juego para evitar un AddBan.'
  ).slice(0, 250);
  const warnId = await hashBanIdentifier(targetLabel, targetType);
  const path = `owner_warnings/${warnId}`;

  try {
    const ownerRef = doc(db, 'owner_warnings', warnId);
    const statusRef = doc(db, 'player_warnings', warnId);
    const [ownerSnap, statusSnap] = await Promise.all([
      getDoc(ownerRef),
      getDoc(statusRef),
    ]);
    const batch = writeBatch(db);

    const existingOwnerCount = ownerSnap.exists()
      ? Number((ownerSnap.data() as Record<string, unknown>).warningCount) || 0
      : 0;
    const existingStatusCount = statusSnap.exists()
      ? Number((statusSnap.data() as Record<string, unknown>).warningCount) || 0
      : 0;
    const previousCount = Math.max(existingOwnerCount, existingStatusCount);
    const nextCount =
      previousCount > 0 ? Math.min(99, previousCount + 1) : 1;

    if (ownerSnap.exists()) {
      batch.update(ownerRef, {
        active: true,
        message,
        warningCount: nextCount,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ownerRef, {
        warnId,
        targetLabel,
        targetType,
        active: true,
        message,
        warningCount: nextCount,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (statusSnap.exists()) {
      batch.update(statusRef, {
        active: true,
        message,
        warningCount: nextCount,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(statusRef, {
        warnId,
        active: true,
        message,
        warningCount: nextCount,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return {
      warnId,
      targetLabel,
      targetType,
      active: true,
      message,
      warningCount: nextCount,
      createdBy: ownerUid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleWarningStatusInCloud(
  ownerUid: string,
  warnId: string,
  active: boolean
): Promise<void> {
  const path = `owner_warnings/${warnId}`;
  try {
    const ownerRef = doc(db, 'owner_warnings', warnId);
    const statusRef = doc(db, 'player_warnings', warnId);
    const [ownerSnap, statusSnap] = await Promise.all([
      getDoc(ownerRef),
      getDoc(statusRef),
    ]);
    const ownerData = ownerSnap.exists()
      ? (ownerSnap.data() as Record<string, unknown>)
      : null;
    const message =
      ownerData && typeof ownerData.message === 'string'
        ? ownerData.message.slice(0, 250)
        : 'Advertencia del propietario: cumple con las normas del juego para evitar un AddBan.';
    const warningCount = Math.min(
      99,
      Math.max(1, Number(ownerData?.warningCount) || 1)
    );

    const batch = writeBatch(db);
    if (ownerSnap.exists()) {
      batch.update(ownerRef, {
        active,
        updatedAt: serverTimestamp(),
      });
    }
    if (statusSnap.exists()) {
      batch.update(statusRef, {
        active,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(statusRef, {
        warnId,
        active,
        message,
        warningCount,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWarningInCloud(warnId: string): Promise<void> {
  const path = `owner_warnings/${warnId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'owner_warnings', warnId));
    batch.delete(doc(db, 'player_warnings', warnId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkUserWarningStatusInCloud(
  user: User
): Promise<ActiveWarningStatus> {
  const candidates = collectUserModerationCandidates(user);
  if (candidates.length === 0) {
    return { warned: false, message: '', warningCount: 0 };
  }

  for (const candidate of candidates) {
    const warnId = await hashBanIdentifier(candidate.value, candidate.type);
    const path = `player_warnings/${warnId}`;
    try {
      const snap = await getDoc(doc(db, 'player_warnings', warnId));
      if (snap.exists()) {
        const data = snap.data() as Record<string, unknown>;
        if (data.active === true) {
          return {
            warned: true,
            message:
              typeof data.message === 'string' && data.message.trim().length > 0
                ? data.message
                : 'Recibiste una advertencia del administrador propietario.',
            warningCount: Math.max(1, Number(data.warningCount) || 1),
          };
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  return { warned: false, message: '', warningCount: 0 };
}

export function subscribeUserModerationStatusInCloud(
  user: User,
  handlers: {
    onBanChange: (status: ActiveBanStatus) => void;
    onWarningChange: (status: ActiveWarningStatus) => void;
  }
): () => void {
  const candidates = collectUserModerationCandidates(user);
  if (candidates.length === 0) {
    handlers.onBanChange({ banned: false, reason: '' });
    handlers.onWarningChange({ warned: false, message: '', warningCount: 0 });
    return () => {};
  }

  let disposed = false;
  const unsubscribers: Unsubscribe[] = [];
  const banStates = new Map<string, ActiveBanStatus>();
  const warningStates = new Map<string, ActiveWarningStatus>();

  const emitAggregateBan = () => {
    for (const status of banStates.values()) {
      if (status.banned) {
        handlers.onBanChange(status);
        return;
      }
    }
    handlers.onBanChange({ banned: false, reason: '' });
  };

  const emitAggregateWarning = () => {
    let best: ActiveWarningStatus | null = null;
    for (const status of warningStates.values()) {
      if (status.warned && (!best || status.warningCount >= best.warningCount)) {
        best = status;
      }
    }
    handlers.onWarningChange(
      best ?? { warned: false, message: '', warningCount: 0 }
    );
  };

  void Promise.all(
    candidates.map((c) => hashBanIdentifier(c.value, c.type))
  ).then((hashedIds) => {
    if (disposed) return;
    const uniqueIds = Array.from(new Set(hashedIds));

    for (const docId of uniqueIds) {
      const banPath = `banned_players/${docId}`;
      const unsubBan = onSnapshot(
        doc(db, 'banned_players', docId),
        (snap) => {
          if (disposed) return;
          if (snap.exists()) {
            const data = snap.data() as Record<string, unknown>;
            if (data.active === true) {
              banStates.set(docId, {
                banned: true,
                reason:
                  typeof data.reason === 'string' &&
                  data.reason.trim().length > 0
                    ? data.reason
                    : 'Tu cuenta fue suspendida por el administrador propietario.',
              });
            } else {
              banStates.set(docId, { banned: false, reason: '' });
            }
          } else {
            banStates.set(docId, { banned: false, reason: '' });
          }
          emitAggregateBan();
        },
        (error) => {
          const errInfo = buildFirestoreErrorInfo(
            error,
            OperationType.GET,
            banPath
          );
          console.error('Firestore Error: ', JSON.stringify(errInfo));
        }
      );
      unsubscribers.push(unsubBan);

      const warnPath = `player_warnings/${docId}`;
      const unsubWarn = onSnapshot(
        doc(db, 'player_warnings', docId),
        (snap) => {
          if (disposed) return;
          if (snap.exists()) {
            const data = snap.data() as Record<string, unknown>;
            if (data.active === true) {
              warningStates.set(docId, {
                warned: true,
                message:
                  typeof data.message === 'string' &&
                  data.message.trim().length > 0
                    ? data.message
                    : 'Recibiste una advertencia del administrador propietario.',
                warningCount: Math.max(1, Number(data.warningCount) || 1),
              });
            } else {
              warningStates.set(docId, {
                warned: false,
                message: '',
                warningCount: 0,
              });
            }
          } else {
            warningStates.set(docId, {
              warned: false,
              message: '',
              warningCount: 0,
            });
          }
          emitAggregateWarning();
        },
        (error) => {
          const errInfo = buildFirestoreErrorInfo(
            error,
            OperationType.GET,
            warnPath
          );
          console.error('Firestore Error: ', JSON.stringify(errInfo));
        }
      );
      unsubscribers.push(unsubWarn);
    }
  });

  return () => {
    disposed = true;
    for (const unsub of unsubscribers) {
      unsub();
    }
  };
}

function extractTimestampMs(value: unknown): number {
  if (typeof value === 'object' && value !== null) {
    const maybe = value as { toMillis?: () => number; seconds?: number };
    if (typeof maybe.toMillis === 'function') {
      const ms = maybe.toMillis();
      return Number.isFinite(ms) ? ms : 0;
    }
    if (typeof maybe.seconds === 'number' && Number.isFinite(maybe.seconds)) {
      return maybe.seconds * 1000;
    }
  }
  return 0;
}

export async function syncPlayerDirectoryToCloud(
  user: User,
  stats: PlayerStats
): Promise<void> {
  const path = `player_directory/${user.uid}`;
  const resolvedEmail = (
    user.email ||
    user.providerData?.find((provider) => Boolean(provider.email))?.email ||
    ''
  )
    .trim()
    .toLowerCase()
    .slice(0, 160);
  const emailPrefix = resolvedEmail ? resolvedEmail.split('@')[0] : '';
  const displayName =
    (user.displayName || emailPrefix || 'Jugador').trim().slice(0, 120) ||
    'Jugador';
  const photoURL = (user.photoURL || '').trim().slice(0, 500);

  const mutable = {
    displayName,
    email: resolvedEmail,
    photoURL,
    level: Math.min(9999, Math.max(1, Math.round(stats.level || 1))),
    bestScore: Math.max(0, Math.round(stats.bestScore || 0)),
    gamesPlayed: Math.max(0, Math.round(stats.gamesPlayed || 0)),
    pointsBalance: Math.max(0, Math.round(stats.pointsBalance || 0)),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'player_directory', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, mutable);
    } else {
      await setDoc(ref, {
        uid: user.uid,
        ownerId: user.uid,
        ...mutable,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listRegisteredPlayersFromCloud(): Promise<
  RegisteredPlayerEntry[]
> {
  const path = 'player_directory';
  try {
    const [directoryResult, progressResult] = await Promise.allSettled([
      getDocs(query(collection(db, 'player_directory'), limit(100))),
      getDocs(query(collection(db, 'users'), limit(100))),
    ]);

    if (
      directoryResult.status === 'rejected' &&
      progressResult.status === 'rejected'
    ) {
      throw directoryResult.reason;
    }

    const byUid = new Map<string, RegisteredPlayerEntry>();

    if (progressResult.status === 'fulfilled') {
      for (const d of progressResult.value.docs) {
        const data = d.data() as Record<string, unknown>;
        const uid = String(data.ownerId || d.id || '').trim();
        if (!uid) continue;
        byUid.set(uid, {
          uid,
          displayName: `Jugador ${uid.slice(0, 6)}`,
          email: '',
          photoURL: '',
          level: Math.min(9999, Math.max(1, Number(data.level) || 1)),
          bestScore: Math.max(0, Number(data.bestScore) || 0),
          gamesPlayed: Math.max(0, Number(data.gamesPlayed) || 0),
          pointsBalance: Math.max(0, Number(data.pointsBalance) || 0),
          updatedAtMs: extractTimestampMs(data.updatedAt),
          source: 'progress',
        });
      }
    }

    if (directoryResult.status === 'fulfilled') {
      for (const d of directoryResult.value.docs) {
        const data = d.data() as Record<string, unknown>;
        const uid = String(data.uid || d.id || '').trim();
        if (!uid) continue;
        const existing = byUid.get(uid);
        const email = String(data.email || '').trim().toLowerCase();
        const displayName =
          String(data.displayName || '').trim() ||
          (email ? email.split('@')[0] : `Jugador ${uid.slice(0, 6)}`);
        const updatedAtMs = Math.max(
          extractTimestampMs(data.updatedAt),
          existing?.updatedAtMs ?? 0
        );

        byUid.set(uid, {
          uid,
          displayName,
          email,
          photoURL: String(data.photoURL || '').trim(),
          level: Math.max(
            existing?.level ?? 1,
            Math.min(9999, Math.max(1, Number(data.level) || 1))
          ),
          bestScore: Math.max(
            existing?.bestScore ?? 0,
            Math.max(0, Number(data.bestScore) || 0)
          ),
          gamesPlayed: Math.max(
            existing?.gamesPlayed ?? 0,
            Math.max(0, Number(data.gamesPlayed) || 0)
          ),
          pointsBalance: Math.max(
            existing?.pointsBalance ?? 0,
            Math.max(0, Number(data.pointsBalance) || 0)
          ),
          updatedAtMs,
          source: 'directory',
        });
      }
    }

    return Array.from(byUid.values()).sort((a, b) => {
      if (b.updatedAtMs !== a.updatedAtMs) {
        return b.updatedAtMs - a.updatedAtMs;
      }
      return b.bestScore - a.bestScore;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/* -------------------------------------------------------------------------- */
/* Supreme-Owner AddGift Helpers                                              */
/* -------------------------------------------------------------------------- */

function collectUserGiftCandidates(
  user: User
): Array<{ value: string; type: BanTargetType }> {
  const emails = new Set<string>();
  const rawEmails = [
    user.email,
    ...(user.providerData?.map((provider) => provider.email) ?? []),
  ];

  for (const raw of rawEmails) {
    const cleaned = (raw || '').trim().toLowerCase();
    if (!cleaned) continue;
    emails.add(cleaned);
    const atIdx = cleaned.indexOf('@');
    if (atIdx > 0) {
      const local = cleaned.slice(0, atIdx);
      const domain = cleaned.slice(atIdx + 1);
      if (domain === 'gmail.com' || domain === 'googlemail.com') {
        const dotless = local.replace(/\./g, '');
        if (dotless && dotless !== local) {
          emails.add(`${dotless}@${domain}`);
        }
      }
    }
  }

  const candidates: Array<{ value: string; type: BanTargetType }> = [];
  for (const email of emails) {
    candidates.push({ value: email, type: 'email' });
  }
  if (user.uid) {
    candidates.push({ value: user.uid.trim(), type: 'uid' });
  }
  return candidates;
}

export async function listOwnerGiftsFromCloud(): Promise<PlayerGiftEntry[]> {
  const path = 'owner_gifts';
  try {
    const snap = await getDocs(
      query(collection(db, 'owner_gifts'), limit(100))
    );
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        giftBoxId: String(data.giftBoxId || d.id),
        targetLabel: String(data.targetLabel || ''),
        targetType: data.targetType === 'uid' ? 'uid' : 'email',
        active: Boolean(data.active),
        giftSeq: Math.max(1, Number(data.giftSeq) || 1),
        points: Math.max(0, Number(data.points) || 0),
        freeHints: Math.max(0, Number(data.freeHints) || 0),
        streakShields: Math.max(0, Number(data.streakShields) || 0),
        eliminators: Math.max(0, Number(data.eliminators) || 0),
        xp: Math.max(0, Number(data.xp) || 0),
        unlockVip: Boolean(data.unlockVip),
        unlockLiveDelta: Boolean(data.unlockLiveDelta),
        unlockAdmin: Boolean(data.unlockAdmin),
        message: String(data.message || ''),
        createdBy:
          typeof data.createdBy === 'string' ? data.createdBy : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendPlayerGiftInCloud(
  ownerUid: string,
  rawTarget: string,
  payload: GiftPayload
): Promise<PlayerGiftEntry> {
  const targetType: BanTargetType = rawTarget.includes('@') ? 'email' : 'uid';
  const targetLabel = (
    targetType === 'email' ? rawTarget.trim().toLowerCase() : rawTarget.trim()
  ).slice(0, 160);
  const sanitized = {
    points: Math.min(1000000, Math.max(0, Math.round(payload.points || 0))),
    freeHints: Math.min(
      1000,
      Math.max(0, Math.round(payload.freeHints || 0))
    ),
    streakShields: Math.min(
      1000,
      Math.max(0, Math.round(payload.streakShields || 0))
    ),
    eliminators: Math.min(
      1000,
      Math.max(0, Math.round(payload.eliminators || 0))
    ),
    xp: Math.min(100000, Math.max(0, Math.round(payload.xp || 0))),
    unlockVip: Boolean(payload.unlockVip),
    unlockLiveDelta: Boolean(payload.unlockLiveDelta),
    unlockAdmin: Boolean(payload.unlockAdmin),
    message: (
      payload.message.trim() || '¡Un regalo especial del propietario para ti!'
    ).slice(0, 250),
  };

  const giftBoxId = await hashBanIdentifier(targetLabel, targetType);
  const path = `owner_gifts/${giftBoxId}`;

  try {
    const ownerRef = doc(db, 'owner_gifts', giftBoxId);
    const statusRef = doc(db, 'player_gifts', giftBoxId);
    const [ownerSnap, statusSnap] = await Promise.all([
      getDoc(ownerRef),
      getDoc(statusRef),
    ]);
    const prevOwnerSeq = ownerSnap.exists()
      ? Number((ownerSnap.data() as Record<string, unknown>).giftSeq) || 0
      : 0;
    const prevStatusSeq = statusSnap.exists()
      ? Number((statusSnap.data() as Record<string, unknown>).giftSeq) || 0
      : 0;
    const nextSeq = Math.min(
      1000000,
      Math.max(prevOwnerSeq, prevStatusSeq) + 1
    );

    const batch = writeBatch(db);
    if (ownerSnap.exists()) {
      batch.update(ownerRef, {
        active: true,
        giftSeq: nextSeq,
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ownerRef, {
        giftBoxId,
        targetLabel,
        targetType,
        active: true,
        giftSeq: nextSeq,
        ...sanitized,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (statusSnap.exists()) {
      batch.update(statusRef, {
        active: true,
        giftSeq: nextSeq,
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(statusRef, {
        giftBoxId,
        active: true,
        giftSeq: nextSeq,
        ...sanitized,
        createdBy: ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return {
      giftBoxId,
      targetLabel,
      targetType,
      active: true,
      giftSeq: nextSeq,
      ...sanitized,
      createdBy: ownerUid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function claimPlayerGiftInCloud(giftBoxId: string): Promise<void> {
  const path = `player_gifts/${giftBoxId}`;
  try {
    await updateDoc(doc(db, 'player_gifts', giftBoxId), {
      active: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePlayerGiftInCloud(
  giftBoxId: string
): Promise<void> {
  const path = `owner_gifts/${giftBoxId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'owner_gifts', giftBoxId));
    batch.delete(doc(db, 'player_gifts', giftBoxId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserGiftsInCloud(
  user: User,
  onGiftChange: (gift: ActivePlayerGift | null) => void
): () => void {
  const candidates = collectUserGiftCandidates(user);
  if (candidates.length === 0) {
    onGiftChange(null);
    return () => {};
  }

  let disposed = false;
  const unsubscribers: Unsubscribe[] = [];
  const giftStates = new Map<string, ActivePlayerGift | null>();

  const emitBestGift = () => {
    let best: ActivePlayerGift | null = null;
    for (const item of giftStates.values()) {
      if (item && item.hasGift && (!best || item.giftSeq >= best.giftSeq)) {
        best = item;
      }
    }
    onGiftChange(best);
  };

  void Promise.all(
    candidates.map((c) => hashBanIdentifier(c.value, c.type))
  ).then((hashedIds) => {
    if (disposed) return;
    const uniqueIds = Array.from(new Set(hashedIds));

    for (const docId of uniqueIds) {
      const giftPath = `player_gifts/${docId}`;
      const unsub = onSnapshot(
        doc(db, 'player_gifts', docId),
        (snap) => {
          if (disposed) return;
          if (snap.exists()) {
            const data = snap.data() as Record<string, unknown>;
            if (data.active === true) {
              giftStates.set(docId, {
                hasGift: true,
                giftBoxId: docId,
                giftSeq: Math.max(1, Number(data.giftSeq) || 1),
                points: Math.max(0, Number(data.points) || 0),
                freeHints: Math.max(0, Number(data.freeHints) || 0),
                streakShields: Math.max(0, Number(data.streakShields) || 0),
                eliminators: Math.max(0, Number(data.eliminators) || 0),
                xp: Math.max(0, Number(data.xp) || 0),
                unlockVip: Boolean(data.unlockVip),
                unlockLiveDelta: Boolean(data.unlockLiveDelta),
                unlockAdmin: Boolean(data.unlockAdmin),
                message:
                  typeof data.message === 'string' &&
                  data.message.trim().length > 0
                    ? data.message
                    : '¡Recibiste un regalo especial del propietario!',
              });
            } else {
              giftStates.set(docId, null);
            }
          } else {
            giftStates.set(docId, null);
          }
          emitBestGift();
        },
        (error) => {
          const errInfo = buildFirestoreErrorInfo(
            error,
            OperationType.GET,
            giftPath
          );
          console.error('Firestore Error: ', JSON.stringify(errInfo));
        }
      );
      unsubscribers.push(unsub);
    }
  });

  return () => {
    disposed = true;
    for (const unsub of unsubscribers) {
      unsub();
    }
  };
}

/* -------------------------------------------------------------------------- */
/* Public Players, Friend Requests & Real-Time Chat Helpers                   */
/* -------------------------------------------------------------------------- */

export function getFriendPairId(uidA: string, uidB: string): string {
  return [uidA.trim(), uidB.trim()].sort().join('_');
}

function resolveUserDisplayName(user: User): string {
  const email =
    user.email ||
    user.providerData?.find((provider) => Boolean(provider.email))?.email ||
    '';
  const emailPrefix = email ? email.split('@')[0] : '';
  return (user.displayName || emailPrefix || 'Jugador').trim().slice(0, 120) || 'Jugador';
}

export async function syncPublicPlayerToCloud(
  user: User,
  stats: PlayerStats
): Promise<void> {
  const path = `public_players/${user.uid}`;
  const displayName = resolveUserDisplayName(user);
  const photoURL = (user.photoURL || '').trim().slice(0, 500);
  const mutable = {
    displayName,
    photoURL,
    level: Math.min(9999, Math.max(1, Math.round(stats.level || 1))),
    bestScore: Math.max(0, Math.round(stats.bestScore || 0)),
    gamesPlayed: Math.max(0, Math.round(stats.gamesPlayed || 0)),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'public_players', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, mutable);
    } else {
      await setDoc(ref, {
        uid: user.uid,
        ownerId: user.uid,
        ...mutable,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listPublicPlayersFromCloud(): Promise<PublicPlayerProfile[]> {
  const path = 'public_players';
  try {
    const snap = await getDocs(
      query(collection(db, 'public_players'), where('level', '>=', 1), limit(100))
    );
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || 'Jugador').trim() || 'Jugador',
          photoURL: String(data.photoURL || '').trim(),
          level: Math.min(9999, Math.max(1, Number(data.level) || 1)),
          bestScore: Math.max(0, Number(data.bestScore) || 0),
          gamesPlayed: Math.max(0, Number(data.gamesPlayed) || 0),
          updatedAtMs: extractTimestampMs(data.updatedAt),
        };
      })
      .sort((a, b) => {
        if (b.updatedAtMs !== a.updatedAtMs) return b.updatedAtMs - a.updatedAtMs;
        return b.bestScore - a.bestScore;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function parseFriendRequestDoc(
  id: string,
  data: Record<string, unknown>
): FriendRequest {
  const rawStatus = data.status;
  const status: FriendRequestStatus =
    rawStatus === 'accepted' || rawStatus === 'rejected'
      ? rawStatus
      : 'pending';
  return {
    requestId: String(data.requestId || id),
    fromUid: String(data.fromUid || ''),
    fromName: String(data.fromName || 'Jugador'),
    fromPhotoURL: String(data.fromPhotoURL || ''),
    toUid: String(data.toUid || ''),
    toName: String(data.toName || 'Jugador'),
    toPhotoURL: String(data.toPhotoURL || ''),
    status,
    createdAtMs: extractTimestampMs(data.createdAt),
    updatedAtMs: extractTimestampMs(data.updatedAt),
  };
}

export function subscribeFriendRequestsInCloud(
  uid: string,
  onUpdate: (requests: FriendRequest[]) => void
): () => void {
  const byIdIncoming = new Map<string, FriendRequest>();
  const byIdOutgoing = new Map<string, FriendRequest>();
  let disposed = false;

  const emitMerged = () => {
    if (disposed) return;
    const merged = new Map<string, FriendRequest>();
    for (const [id, req] of byIdIncoming) merged.set(id, req);
    for (const [id, req] of byIdOutgoing) merged.set(id, req);
    const list = Array.from(merged.values()).sort(
      (a, b) => b.updatedAtMs - a.updatedAtMs
    );
    onUpdate(list);
  };

  const incomingQuery = query(
    collection(db, 'friend_requests'),
    where('toUid', '==', uid),
    limit(50)
  );
  const outgoingQuery = query(
    collection(db, 'friend_requests'),
    where('fromUid', '==', uid),
    limit(50)
  );

  const unsubIncoming = onSnapshot(
    incomingQuery,
    (snap) => {
      byIdIncoming.clear();
      for (const d of snap.docs) {
        byIdIncoming.set(
          d.id,
          parseFriendRequestDoc(d.id, d.data() as Record<string, unknown>)
        );
      }
      emitMerged();
    },
    (error) => {
      const errInfo = buildFirestoreErrorInfo(
        error,
        OperationType.LIST,
        'friend_requests'
      );
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    }
  );

  const unsubOutgoing = onSnapshot(
    outgoingQuery,
    (snap) => {
      byIdOutgoing.clear();
      for (const d of snap.docs) {
        byIdOutgoing.set(
          d.id,
          parseFriendRequestDoc(d.id, d.data() as Record<string, unknown>)
        );
      }
      emitMerged();
    },
    (error) => {
      const errInfo = buildFirestoreErrorInfo(
        error,
        OperationType.LIST,
        'friend_requests'
      );
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    }
  );

  return () => {
    disposed = true;
    unsubIncoming();
    unsubOutgoing();
  };
}

export async function sendFriendRequestInCloud(
  fromUser: User,
  target: { uid: string; displayName: string; photoURL?: string }
): Promise<FriendRequest> {
  const fromUid = fromUser.uid;
  const toUid = target.uid.trim();
  if (!toUid || toUid === fromUid) {
    throw new Error('No puedes enviarte una solicitud a ti mismo.');
  }
  const requestId = getFriendPairId(fromUid, toUid);
  const path = `friend_requests/${requestId}`;
  const fromName = resolveUserDisplayName(fromUser);
  const fromPhotoURL = (fromUser.photoURL || '').trim().slice(0, 500);
  const toName = (target.displayName || 'Jugador').trim().slice(0, 120) || 'Jugador';
  const toPhotoURL = (target.photoURL || '').trim().slice(0, 500);

  try {
    const ref = doc(db, 'friend_requests', requestId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const parsed = parseFriendRequestDoc(
        existing.id,
        existing.data() as Record<string, unknown>
      );
      if (parsed.status === 'accepted') {
        return parsed;
      }
      if (parsed.status === 'pending') {
        return parsed;
      }
      // If previously rejected, clear it first so a fresh pending request can be created
      await deleteDoc(ref);
    }

    await setDoc(ref, {
      requestId,
      fromUid,
      fromName,
      fromPhotoURL,
      toUid,
      toName,
      toPhotoURL,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const now = Date.now();
    return {
      requestId,
      fromUid,
      fromName,
      fromPhotoURL,
      toUid,
      toName,
      toPhotoURL,
      status: 'pending',
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function respondFriendRequestInCloud(
  requestId: string,
  status: 'accepted' | 'rejected'
): Promise<void> {
  const path = `friend_requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'friend_requests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFriendRequestInCloud(
  requestId: string
): Promise<void> {
  const path = `friend_requests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'friend_requests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeChatMessagesInCloud(
  roomId: string,
  onUpdate: (messages: ChatMessage[]) => void
): () => void {
  const path = `chat_rooms/${roomId}/messages`;
  const q = query(
    collection(db, 'chat_rooms', roomId, 'messages'),
    orderBy('createdAt', 'desc'),
    limit(60)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            messageId: String(data.messageId || d.id),
            roomId: String(data.roomId || roomId),
            senderUid: String(data.senderUid || ''),
            senderName: String(data.senderName || 'Jugador'),
            senderPhotoURL: String(data.senderPhotoURL || ''),
            senderLevel: Math.min(9999, Math.max(1, Number(data.senderLevel) || 1)),
            senderIsOwner: Boolean(data.senderIsOwner),
            text: String(data.text || ''),
            createdAtMs: extractTimestampMs(data.createdAt),
          };
        })
        .sort((a, b) => a.createdAtMs - b.createdAtMs);
      onUpdate(list);
    },
    (error) => {
      const errInfo = buildFirestoreErrorInfo(error, OperationType.LIST, path);
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    }
  );
}

export async function sendChatMessageInCloud(
  roomId: string,
  sender: User,
  senderLevel: number,
  senderIsOwner: boolean,
  rawText: string
): Promise<void> {
  const text = rawText.trim().slice(0, 400);
  if (!text) return;
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const messageId = `m_${Date.now()}_${sender.uid.slice(0, 8)}_${randomSuffix}`
    .replace(/[^a-zA-Z0-9_\-]/g, '')
    .slice(0, 128);
  const path = `chat_rooms/${roomId}/messages/${messageId}`;
  const senderName = resolveUserDisplayName(sender);
  const senderPhotoURL = (sender.photoURL || '').trim().slice(0, 500);

  try {
    await setDoc(doc(db, 'chat_rooms', roomId, 'messages', messageId), {
      messageId,
      roomId,
      senderUid: sender.uid,
      senderName,
      senderPhotoURL,
      senderLevel: Math.min(9999, Math.max(1, Math.round(senderLevel || 1))),
      senderIsOwner: Boolean(senderIsOwner),
      text,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* -------------------------------------------------------------------------- */
/* Custom Verification Badges (/verified_players/{userId})                    */
/* -------------------------------------------------------------------------- */

function parseVerifiedPlayerDoc(
  id: string,
  data: Record<string, unknown>
): VerifiedPlayerEntry {
  const styleMeta = getVerificationStyleMeta(
    typeof data.style === 'string' ? data.style : DEFAULT_VERIFICATION_STYLE
  );
  return {
    uid: String(data.uid || id),
    displayName: String(data.displayName || 'Jugador').trim() || 'Jugador',
    style: styleMeta.id,
    label: normalizeVerificationLabel(
      typeof data.label === 'string' ? data.label : undefined,
      styleMeta.id
    ),
    active: data.active === true,
    grantedBy: typeof data.grantedBy === 'string' ? data.grantedBy : undefined,
    createdAtMs: extractTimestampMs(data.createdAt),
    updatedAtMs: extractTimestampMs(data.updatedAt),
  };
}

export function subscribeVerifiedPlayersInCloud(
  onUpdate: (entries: VerifiedPlayerEntry[]) => void
): () => void {
  const path = 'verified_players';
  const q = query(
    collection(db, 'verified_players'),
    where('active', '==', true),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) =>
          parseVerifiedPlayerDoc(d.id, d.data() as Record<string, unknown>)
        )
        .filter((item) => item.active)
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onUpdate(list);
    },
    (error) => {
      const errInfo = buildFirestoreErrorInfo(error, OperationType.LIST, path);
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    }
  );
}

export async function grantVerificationInCloud(
  adminUid: string,
  target: {
    uid: string;
    displayName: string;
    style: VerificationBadgeStyle;
    label?: string;
  }
): Promise<VerifiedPlayerEntry> {
  const cleanUid = target.uid.trim().slice(0, 128);
  if (!/^[a-zA-Z0-9_\-]+$/.test(cleanUid)) {
    throw new Error('UID de jugador inválido para asignar verificación.');
  }
  const displayName =
    (target.displayName || 'Jugador').trim().slice(0, 120) || 'Jugador';
  const styleMeta = getVerificationStyleMeta(target.style);
  const label = normalizeVerificationLabel(target.label, styleMeta.id);
  const path = `verified_players/${cleanUid}`;

  try {
    const ref = doc(db, 'verified_players', cleanUid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        displayName,
        style: styleMeta.id,
        label,
        active: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: cleanUid,
        displayName,
        style: styleMeta.id,
        label,
        active: true,
        grantedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const now = Date.now();
    return {
      uid: cleanUid,
      displayName,
      style: styleMeta.id,
      label,
      active: true,
      grantedBy: adminUid,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function revokeVerificationInCloud(uid: string): Promise<void> {
  const cleanUid = uid.trim();
  const path = `verified_players/${cleanUid}`;
  try {
    await deleteDoc(doc(db, 'verified_players', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* -------------------------------------------------------------------------- */
/* Friend-to-Friend Shop Gifts (/friend_gifts/{giftId})                       */
/* -------------------------------------------------------------------------- */

function parseFriendGiftDoc(
  id: string,
  data: Record<string, unknown>
): FriendGift {
  const status = data.status === 'claimed' ? 'claimed' : 'pending';
  return {
    giftId: String(data.giftId || id),
    friendshipId: String(data.friendshipId || ''),
    fromUid: String(data.fromUid || ''),
    fromName: String(data.fromName || 'Amigo').trim() || 'Amigo',
    toUid: String(data.toUid || ''),
    toName: String(data.toName || 'Amigo').trim() || 'Amigo',
    itemId: String(data.itemId || 'gift_points'),
    itemTitle: String(data.itemTitle || 'Regalo de Tienda'),
    points: Math.max(0, Math.min(100000, Math.round(Number(data.points) || 0))),
    freeHints: Math.max(0, Math.min(100, Math.round(Number(data.freeHints) || 0))),
    streakShields: Math.max(0, Math.min(100, Math.round(Number(data.streakShields) || 0))),
    eliminators: Math.max(0, Math.min(100, Math.round(Number(data.eliminators) || 0))),
    xp: Math.max(0, Math.min(50000, Math.round(Number(data.xp) || 0))),
    xpBoostCharges: Math.max(0, Math.min(100, Math.round(Number(data.xpBoostCharges) || 0))),
    pointBoostCharges: Math.max(0, Math.min(100, Math.round(Number(data.pointBoostCharges) || 0))),
    unlockVip: data.unlockVip === true,
    unlockLiveDelta: data.unlockLiveDelta === true,
    unlockAdmin: data.unlockAdmin === true,
    message: String(data.message || '').slice(0, 200),
    status,
    createdAtMs: extractTimestampMs(data.createdAt),
    updatedAtMs: extractTimestampMs(data.updatedAt),
  };
}

export async function sendFriendGiftInCloud(
  sender: User,
  input: {
    friendshipId: string;
    toUid: string;
    toName: string;
    itemId: string;
    itemTitle: string;
    points: number;
    freeHints: number;
    streakShields: number;
    eliminators: number;
    xp: number;
    xpBoostCharges: number;
    pointBoostCharges: number;
    unlockVip: boolean;
    unlockLiveDelta: boolean;
    unlockAdmin: boolean;
    message: string;
  }
): Promise<FriendGift> {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const giftId = `fg_${Date.now()}_${sender.uid.slice(0, 8)}_${randomSuffix}`
    .replace(/[^a-zA-Z0-9_\-]/g, '')
    .slice(0, 128);
  const friendshipId = input.friendshipId.trim().slice(0, 128);
  const toUid = input.toUid.trim().slice(0, 128);
  const itemId = input.itemId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64) || 'gift_points';
  const itemTitle = (input.itemTitle || 'Regalo de Tienda').trim().slice(0, 100);
  const fromName = resolveUserDisplayName(sender);
  const toName = (input.toName || 'Amigo').trim().slice(0, 120) || 'Amigo';
  const message = (input.message || '').trim().slice(0, 200);
  const path = `friend_gifts/${giftId}`;

  const payload = {
    giftId,
    friendshipId,
    fromUid: sender.uid,
    fromName,
    toUid,
    toName,
    itemId,
    itemTitle,
    points: Math.max(0, Math.min(100000, Math.round(input.points || 0))),
    freeHints: Math.max(0, Math.min(100, Math.round(input.freeHints || 0))),
    streakShields: Math.max(0, Math.min(100, Math.round(input.streakShields || 0))),
    eliminators: Math.max(0, Math.min(100, Math.round(input.eliminators || 0))),
    xp: Math.max(0, Math.min(50000, Math.round(input.xp || 0))),
    xpBoostCharges: Math.max(0, Math.min(100, Math.round(input.xpBoostCharges || 0))),
    pointBoostCharges: Math.max(0, Math.min(100, Math.round(input.pointBoostCharges || 0))),
    unlockVip: Boolean(input.unlockVip),
    unlockLiveDelta: Boolean(input.unlockLiveDelta),
    unlockAdmin: Boolean(input.unlockAdmin),
    message,
    status: 'pending' as const,
  };

  try {
    await setDoc(doc(db, 'friend_gifts', giftId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    return {
      ...payload,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeIncomingFriendGiftsInCloud(
  userUid: string,
  onUpdate: (gifts: FriendGift[]) => void
): () => void {
  const path = 'friend_gifts';
  const q = query(
    collection(db, 'friend_gifts'),
    where('toUid', '==', userUid),
    where('status', '==', 'pending'),
    limit(20)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => parseFriendGiftDoc(d.id, d.data() as Record<string, unknown>))
        .filter((item) => item.status === 'pending')
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(list);
    },
    (error) => {
      const errInfo = buildFirestoreErrorInfo(error, OperationType.LIST, path);
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    }
  );
}

export async function claimFriendGiftInCloud(giftId: string): Promise<void> {
  const cleanId = giftId.trim();
  const path = `friend_gifts/${cleanId}`;
  try {
    await updateDoc(doc(db, 'friend_gifts', cleanId), {
      status: 'claimed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}


