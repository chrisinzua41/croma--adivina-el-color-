import {
  Award,
  Crown,
  Medal,
  Play,
  RefreshCw,
  Snowflake,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  PlayerStats,
  RegisteredPlayerEntry,
  TopLeaderboardEntry,
  VerifiedPlayerEntry,
} from '../types/game';
import { findVerifiedPlayer } from '../utils/verification';
import { VerificationBadge } from './VerificationBadge';

interface TopLeaderboardViewProps {
  customEntries: TopLeaderboardEntry[];
  registeredPlayers: RegisteredPlayerEntry[];
  playerStats: PlayerStats;
  currentPlayerName: string;
  isOwner: boolean;
  playersLoading?: boolean;
  onRefreshPlayers?: () => void;
  onRemoveCustomEntry: (id: string) => void;
  onAddManualEntry?: (name: string, score: number, note?: string) => void;
  onStartGame: () => void;
  verifiedPlayers?: VerifiedPlayerEntry[];
}

type SortFilter = 'all' | 'manual' | 'players';

export function TopLeaderboardView({
  customEntries,
  registeredPlayers,
  playerStats,
  currentPlayerName,
  isOwner,
  playersLoading = false,
  onRefreshPlayers,
  onRemoveCustomEntry,
  onAddManualEntry,
  onStartGame,
  verifiedPlayers = [],
}: TopLeaderboardViewProps) {
  const [filter, setFilter] = useState<SortFilter>('all');
  const [quickName, setQuickName] = useState('');
  const [quickScore, setQuickScore] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [formMsg, setFormMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const combinedRows = useMemo<TopLeaderboardEntry[]>(() => {
    const map = new Map<string, TopLeaderboardEntry>();

    // Add registered players when available (e.g. for owner/admin)
    if (filter !== 'manual') {
      for (const p of registeredPlayers) {
        const key = (p.displayName || p.email || p.uid).trim().toLowerCase();
        map.set(`player:${key}`, {
          id: `player-${p.uid}`,
          name: p.displayName || p.email || p.uid,
          score: p.bestScore,
          level: p.level,
          note: `${p.gamesPlayed} partidas`,
          source: 'player',
          addedAt: new Date(p.updatedAtMs || Date.now()).toISOString(),
        });
      }

      // Always ensure current player is visible
      const selfLabel = currentPlayerName.trim() || 'Tú';
      const selfKey = `player:${selfLabel.toLowerCase()}`;
      if (!map.has(selfKey)) {
        map.set(`self:${selfLabel.toLowerCase()}`, {
          id: 'self-entry',
          name: selfLabel,
          score: playerStats.bestScore,
          level: playerStats.level,
          note: 'Tu mejor marca',
          source: 'self',
          addedAt: new Date().toISOString(),
        });
      }
    }

    // Add Owner-curated /addtop entries (override duplicate display name score if higher or distinct)
    if (filter !== 'players') {
      for (const entry of customEntries) {
        map.set(`manual:${entry.id}`, entry);
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.level ?? 0) - (a.level ?? 0);
    });
  }, [customEntries, registeredPlayers, playerStats, currentPlayerName, filter]);

  const top3 = combinedRows.slice(0, 3);
  const restRows = combinedRows.slice(3);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddManualEntry) return;
    const cleanName = quickName.trim();
    const numericScore = Math.round(Number(quickScore));
    if (cleanName.length < 2) {
      setFormMsg({ ok: false, text: 'Escribe un nombre o jugador válido.' });
      return;
    }
    if (!Number.isFinite(numericScore) || numericScore < 0) {
      setFormMsg({ ok: false, text: 'Ingresa una puntuación válida (0 o más).' });
      return;
    }
    onAddManualEntry(cleanName, numericScore, quickNote.trim() || undefined);
    setQuickName('');
    setQuickScore('');
    setQuickNote('');
    setFormMsg({
      ok: true,
      text: `Agregado ${cleanName} (${numericScore.toLocaleString('es-ES')} pts) al Top.`,
    });
  };

  return (
    <main className="max-w-[1040px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C6DDD3] pb-6">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
            <Snowflake className="w-3.5 h-3.5" />
            <span>Edición Navidad · Clasificación</span>
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#0B3B2E] flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-[#D97706]" />
            <span>Tabla de Top</span>
          </h1>
          <p className="text-sm text-[#3F594E]">
            Ranking cromático de mejores puntuaciones. El propietario puede agregar puestos con{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#E6F2EC] text-[#0B3B2E] font-mono text-xs">
              /addtop
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isOwner && onRefreshPlayers && (
            <button
              type="button"
              onClick={onRefreshPlayers}
              disabled={playersLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F5132] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${playersLoading ? 'animate-spin' : ''}`}
              />
              <span>Actualizar jugadores</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartGame}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Jugar ahora</span>
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Todos (${combinedRows.length})` },
            { id: 'manual', label: `Top oficial (${customEntries.length})` },
            { id: 'players', label: 'Jugadores' },
          ] as Array<{ id: SortFilter; label: string }>
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B3B2E] text-[#FBBF24] border-[#0B3B2E]'
                  : 'bg-white text-[#3F594E] border-[#C6DDD3] hover:border-[#0F5132] hover:text-[#0B3B2E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Owner quick add form */}
      {isOwner && onAddManualEntry && (
        <form
          onSubmit={handleQuickAdd}
          className="bg-[#0B1F1A] border border-[#0F5132] rounded-2xl p-5 space-y-3 shadow-md"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
              <Crown className="w-4 h-4" />
              <span>Solo Owner · Añadir al Top (/addtop)</span>
            </p>
            <span className="text-[11px] font-mono text-[#9AC2B3]">
              /addtop &lt;jugador&gt; &lt;puntos&gt; [nota]
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder="Nombre o jugador"
              className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#102C24] border border-[#1E5942] text-sm text-white placeholder-[#7BA696] focus:outline-none focus:border-[#FBBF24]"
            />
            <input
              type="number"
              min={0}
              value={quickScore}
              onChange={(e) => setQuickScore(e.target.value)}
              placeholder="Puntuación"
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#102C24] border border-[#1E5942] text-sm text-white placeholder-[#7BA696] focus:outline-none focus:border-[#FBBF24]"
            />
            <input
              type="text"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              placeholder="Nota opcional (ej. Campeón Navidad)"
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#102C24] border border-[#1E5942] text-sm text-white placeholder-[#7BA696] focus:outline-none focus:border-[#FBBF24]"
            />
            <button
              type="submit"
              className="sm:col-span-2 px-4 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Añadir
            </button>
          </div>
          {formMsg && (
            <p
              className={`text-xs font-mono ${
                formMsg.ok ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
              }`}
            >
              {formMsg.text}
            </p>
          )}
        </form>
      )}

      {/* Podium Top 3 */}
      {top3.length > 0 && (
        <section
          aria-label="Podio Top 3"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {top3.map((entry, idx) => {
            const rank = idx + 1;
            const style =
              rank === 1
                ? {
                    card: 'bg-[#FFFBEB] border-[#F59E0B]',
                    badge: 'bg-[#D97706] text-white',
                    icon: <Crown className="w-5 h-5 text-[#D97706]" />,
                    label: '#1 Oro',
                  }
                : rank === 2
                ? {
                    card: 'bg-[#F8FAFC] border-[#94A3B8]',
                    badge: 'bg-[#475569] text-white',
                    icon: <Medal className="w-5 h-5 text-[#64748B]" />,
                    label: '#2 Plata',
                  }
                : {
                    card: 'bg-[#FFF7ED] border-[#FB923C]',
                    badge: 'bg-[#C2410C] text-white',
                    icon: <Award className="w-5 h-5 text-[#C2410C]" />,
                    label: '#3 Bronce',
                  };

            return (
              <div
                key={entry.id}
                className={`relative rounded-2xl border-2 p-5 flex flex-col gap-3 shadow-sm ${style.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  {style.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#0B3B2E] truncate flex items-center gap-1.5">
                    <span className="truncate">{entry.name}</span>
                    <VerificationBadge
                      badge={findVerifiedPlayer(verifiedPlayers, {
                        uid: entry.id.startsWith('player-')
                          ? entry.id.replace('player-', '')
                          : undefined,
                        displayName: entry.name,
                      })}
                      size="sm"
                    />
                  </h2>
                  <p className="text-2xl font-extrabold font-mono text-[#B91C1C] tabular-nums">
                    {entry.score.toLocaleString('es-ES')} pts
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#3F594E]">
                  <span className="truncate">
                    {entry.note ??
                      (entry.level ? `Nivel ${entry.level}` : 'Top oficial')}
                  </span>
                  {isOwner && entry.source === 'manual' && (
                    <button
                      type="button"
                      onClick={() => onRemoveCustomEntry(entry.id)}
                      title="Quitar del Top"
                      className="p-1.5 rounded-md text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Full leaderboard table */}
      <section className="bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 bg-[#0B3B2E] text-white flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
          <span>Clasificación completa</span>
          <span className="text-[#FBBF24] font-mono">
            {combinedRows.length} registros
          </span>
        </div>

        {combinedRows.length === 0 ? (
          <div className="p-10 text-center space-y-2 text-[#3F594E]">
            <Trophy className="w-8 h-8 mx-auto text-[#94A3B8]" />
            <p className="text-sm font-medium">
              Todavía no hay registros en esta categoría.
            </p>
            <p className="text-xs">
              Usa <code className="font-mono">/addtop</code> (Owner) o juega una partida para aparecer aquí.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2ECE7] text-[11px] font-bold uppercase tracking-wider text-[#3F594E] bg-[#F4F8F6]">
                  <th className="py-3 px-4 w-16">Pos.</th>
                  <th className="py-3 px-4">Jugador</th>
                  <th className="py-3 px-4">Puntuación</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Detalle</th>
                  <th className="py-3 px-4 text-right">Origen</th>
                  {isOwner && <th className="py-3 px-4 w-14 text-right" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECF3F0] text-sm">
                {(filter === 'all' && restRows.length > 0
                  ? combinedRows
                  : combinedRows
                ).map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      row.source === 'self'
                        ? 'bg-[#ECFDF5]/60'
                        : 'hover:bg-[#F7FAF8]'
                    }`}
                  >
                    <td className="py-3 px-4 font-mono font-bold text-[#0B3B2E]">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#121417]">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{row.name}</span>
                        <VerificationBadge
                          badge={findVerifiedPlayer(verifiedPlayers, {
                            uid: row.id.startsWith('player-')
                              ? row.id.replace('player-', '')
                              : undefined,
                            displayName: row.name,
                          })}
                          size="sm"
                        />
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#B91C1C] tabular-nums">
                      {row.score.toLocaleString('es-ES')} pts
                    </td>
                    <td className="py-3 px-4 text-xs text-[#3F594E] hidden sm:table-cell">
                      {row.note ?? (row.level ? `Nivel ${row.level}` : '—')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          row.source === 'manual'
                            ? 'bg-[#FEF3C7] text-[#B45309]'
                            : row.source === 'self'
                            ? 'bg-[#D1FAE5] text-[#047857]'
                            : 'bg-[#E6F2EC] text-[#0B3B2E]'
                        }`}
                      >
                        {row.source === 'manual'
                          ? 'Top Oficial'
                          : row.source === 'self'
                          ? 'Tú'
                          : 'Jugador'}
                      </span>
                    </td>
                    {isOwner && (
                      <td className="py-3 px-4 text-right">
                        {row.source === 'manual' ? (
                          <button
                            type="button"
                            onClick={() => onRemoveCustomEntry(row.id)}
                            title="Quitar del Top"
                            className="p-1.5 rounded-md text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : null}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
