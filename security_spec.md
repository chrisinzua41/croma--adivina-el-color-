# Security Specification — croma.uy Firestore Rules

## 1. Data Invariants
1. A `UserProgress` document at `/users/{userId}` can only be read or created/updated by the authenticated, email-verified user whose `request.auth.uid == userId` (or a verified administrator), with `ownerId` immutably bound to `userId` and server timestamps (`createdAt`, `updatedAt`) strictly matching `request.time`.
2. Bounded lists on `UserProgress` (`discoveredColors` max 36, `topTimes` max 10) cannot grow unboundedly to cause denial-of-wallet storage inflation.
3. No PII (`email`, `phone`, `address`) is stored on `UserProgress` documents.
4. `AdminRecord` documents at `/admins/{adminUid}` can only be listed, created, or deleted by verified administrators (`email_verified == true` for bootstrapped owner `chrisinzua41@gmail.com` or existing `/admins/{uid}` record).
5. `GlobalAppConfig` at `/app_config/global` is readable only by exact document ID `'global'` (no collection listing) and writable only by verified administrators.
6. `RedeemCode` documents at `/redeem_codes/{codeId}` can only be created, listed, edited, or deleted by verified administrators, and must contain at least one reward item (`rewardPoints`, `rewardFreeHints`, `rewardStreakShields`, `rewardUnlockLiveDelta`, or `rewardUnlockAdmin`).
7. Non-admin players can only look up a `/redeem_codes/{codeId}` document by exact `codeId` (never `list` the collection) and verified players can only increment `usesCount` by `+1` while `active == true` and `usesCount < maxUses` (or `maxUses == 0`).
8. `/banned_players/{banId}` contains zero PII (keyed by 64-char SHA-256 hex digest), allows exact single-document `get` by signed-in users for self-check, and restricts `list`, `create`, `update`, and `delete` strictly to the supreme owner (`chrisinzua41@gmail.com` with `email_verified == true`).
9. `/owner_bans/{banId}` (the owner's readable ban directory) is strictly readable and writable ONLY by the supreme owner (`isSupremeOwner()`), never by other admins or players.
10. `/player_warnings/{warnId}` contains zero PII (keyed by 64-char SHA-256 hex digest), allows exact single-document `get` by signed-in users for self-check, and restricts `list`, `create`, `update`, and `delete` strictly to `isSupremeOwner()`.
11. `/owner_warnings/{warnId}` is strictly readable and writable ONLY by `isSupremeOwner()`.
12. `/player_directory/{userId}` stores player account contact info (`email`, `displayName`, `photoURL`) and summary stats; only the owning verified user (`isOwner(userId)`) or an admin (`isAdmin()`) can read it, and only the owning verified user can create/update their own document with immutable `uid`, `ownerId`, and `createdAt`.
13. `/player_gifts/{giftBoxId}` contains zero PII (keyed by 64-char SHA-256 hex digest), allows exact single-document `get` by signed-in users and claiming (`active: true -> false` only) by verified users, while creating, listing, editing rewards, or deleting is strictly restricted to `isSupremeOwner()`.
14. `/owner_gifts/{giftBoxId}` is strictly readable and writable ONLY by `isSupremeOwner()`.
15. `/public_players/{userId}` stores zero-PII public profile fields (`displayName`, `photoURL`, `level`, `bestScore`, `gamesPlayed` — no `email`) so signed-in players can discover opponents and send friend requests; only the owning verified user can create/update their own profile.
16. `/friend_requests/{requestId}` enforces `fromUid == request.auth.uid` on create, `toUid != fromUid`, `status == 'pending'`, and `toUid` existence in `/public_players` or `/users`. Only the recipient (`toUid`) can transition `pending -> accepted|rejected` (terminal state lock); either participant can delete to cancel, dismiss, or unfriend.
17. `/chat_rooms/{roomId}/messages/{messageId}` uses the Master Gate subcollection pattern: `roomId == 'global'` is accessible to all signed-in users, while private DM rooms (`{uidA}_{uidB}`) require an `accepted` `/friend_requests/{roomId}` document where the caller is `fromUid` or `toUid`. `senderIsOwner` can only be `true` when `isSupremeOwner()`.

## 2. "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read of `/users/{uid}` -> `PERMISSION_DENIED`
2. Authenticated non-owner read of another user's `/users/{otherUid}` -> `PERMISSION_DENIED`
3. Unverified email user write to `/users/{uid}` (`email_verified: false`) -> `PERMISSION_DENIED`
4. Identity spoofing: creating `/users/{uid}` with `ownerId: otherUid` -> `PERMISSION_DENIED`
5. Shadow field injection: adding `ghostField: true` to `/users/{uid}` -> `PERMISSION_DENIED`
6. Immutable field tampering: changing `createdAt` or `ownerId` during `update` -> `PERMISSION_DENIED`
7. Client timestamp spoofing: submitting `updatedAt` != `request.time` -> `PERMISSION_DENIED`
8. Unbounded array attack: submitting `discoveredColors` with 40 items or `redeemedCodes` with 60 items -> `PERMISSION_DENIED`
9. Negative numeric poisoning: submitting `pointsBalance: -500` -> `PERMISSION_DENIED`
10. Oversized document ID injection (>128 chars or invalid chars) -> `PERMISSION_DENIED`
11. Email spoofing on admin gate: `email: 'chrisinzua41@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`
12. Non-admin mutation of `/app_config/global` or `/admins/{uid}` -> `PERMISSION_DENIED`
13. Non-admin collection `list` scrape on `/redeem_codes` -> `PERMISSION_DENIED`
14. Non-admin `create` or `delete` on `/redeem_codes/{codeId}` -> `PERMISSION_DENIED`
15. Non-admin tampering with `rewardPoints` or `active` on `/redeem_codes/{codeId}` -> `PERMISSION_DENIED`
16. Redeeming an inactive or exhausted code (`usesCount >= maxUses`) via direct Firestore update -> `PERMISSION_DENIED`
17. Secondary admin or regular player reading/listing `/owner_bans` or `/owner_warnings`, or creating/updating `/banned_players` or `/player_warnings` -> `PERMISSION_DENIED`
18. Non-owner collection `list` on `/banned_players` or `/player_warnings` -> `PERMISSION_DENIED`
19. Non-admin collection `list` or cross-user `get` on `/player_directory` -> `PERMISSION_DENIED`
20. Forging another player's `/player_directory/{otherUid}` or modifying `uid`/`ownerId`/`createdAt` -> `PERMISSION_DENIED`
21. Non-owner reading `/owner_gifts`, creating `/player_gifts`, or tampering with `points`/`giftSeq` while claiming a gift -> `PERMISSION_DENIED`
22. Adding `email` shadow field or forging another player's `/public_players/{otherUid}` -> `PERMISSION_DENIED`
23. Sender accepting their own `/friend_requests/{id}` or flipping `rejected -> accepted` -> `PERMISSION_DENIED`
24. Unrelated third party reading or listing someone else's `/friend_requests` -> `PERMISSION_DENIED`
25. Non-friend reading or posting inside a private `/chat_rooms/{uidA}_{uidB}/messages` room -> `PERMISSION_DENIED`
26. Non-owner forging `senderIsOwner: true` or oversized message (>400 chars) in `/chat_rooms/global/messages` -> `PERMISSION_DENIED`

