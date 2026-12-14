import { useState } from 'react';
import { AdminView } from './components/AdminView';
import { GameArena } from './components/GameArena';
import { GameOverView } from './components/GameOverView';
import { RulesView } from './components/RulesView';
import { StatsArchiveView } from './components/StatsArchiveView';
import { TitleMenu } from './components/TitleMenu';
import { TopBar } from './components/TopBar';
import type {
  AdminConfig,
  ColorFormat,
  ColorSpecimen,
  Difficulty,
  GameMode,
  GameScreen,
  MatchType,
  PlayerStats,
  RGB,
  RoundConfig,
  RoundResult,
} from './types/game';
import {
  formatColorCode,
  generateRound,
  getSpanishColorName,
  rgbToHex,
  rgbToHsl,
} from './utils/colorEngine';
import {
  playCorrectSound,
  playHintSound,
  playVictorySound,
  playWrongSound,
} from './utils/sound';
import {
  DEFAULT_ADMIN_CONFIG,
  addDiscoveredColor,
  clearStats,
  loadAdminConfig,
  loadStats,
  saveAdminConfig,
  saveStats,
} from './utils/storage';

export default function App() {
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(() =>
    loadAdminConfig()
  );
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');

  // Match configuration
  const [mode, setMode] = useState<GameMode>('classic');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [format, setFormat] = useState<ColorFormat>('hex');
  const [matchType, setMatchType] = useState<MatchType>('rounds10');

  // Active match state
  const [roundNumber, setRoundNumber] = useState(1);
  const [lives, setLives] = useState(adminConfig.survivalLives);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreakInMatch, setBestStreakInMatch] = useState(0);
  const [roundConfig, setRoundConfig] = useState<RoundConfig>(() =>
    generateRound('normal', 'hex')
  );
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [history, setHistory] = useState<RoundResult[]>([]);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const hasActiveMatch =
    screen === 'PLAYING' ||
    (history.length > 0 && screen !== 'GAME_OVER' && screen !== 'TITLE_MENU');

  const updateAndPersistStats = (updater: (prev: PlayerStats) => PlayerStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  };

  const handleUpdateAdminConfig = (next: AdminConfig) => {
    setAdminConfig(next);
    saveAdminConfig(next);
  };

  const handleResetAdminConfig = () => {
    setAdminConfig(DEFAULT_ADMIN_CONFIG);
    saveAdminConfig(DEFAULT_ADMIN_CONFIG);
  };

  const startNewGame = (
    overrideMode = mode,
    overrideDiff = difficulty,
    overrideFmt = format
  ) => {
    setRoundNumber(1);
    setLives(adminConfig.survivalLives);
    setScore(0);
    setStreak(0);
    setBestStreakInMatch(0);
    setHistory([]);
    setLastResult(null);
    setIsNewRecord(false);
    setRoundConfig(generateRound(overrideDiff, overrideFmt));
    setMode(overrideMode);
    setScreen('PLAYING');
  };

  const finalizeMatch = (finalScore: number, finalBestStreak: number) => {
    if (stats.soundEnabled) {
      playVictorySound();
    }
    const beatRecord = finalScore > stats.bestScore && finalScore > 0;
    setIsNewRecord(beatRecord);

    updateAndPersistStats((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      bestScore: Math.max(prev.bestScore, finalScore),
      bestStreak: Math.max(prev.bestStreak, finalBestStreak),
    }));

    setScreen('GAME_OVER');
  };

  const recordRoundOutcome = (
    isCorrect: boolean,
    selected: ColorSpecimen | null,
    pointsEarned: number,
    usedHint: boolean,
    accuracyPercent?: number
  ) => {
    const target = roundConfig.target;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextBestStreak = Math.max(bestStreakInMatch, nextStreak);
    const nextScore = score + pointsEarned;

    if (stats.soundEnabled) {
      if (isCorrect) {
        playCorrectSound(nextStreak);
      } else {
        playWrongSound();
      }
    }

    setScore(nextScore);
    setStreak(nextStreak);
    setBestStreakInMatch(nextBestStreak);

    if (!isCorrect && matchType === 'survival') {
      setLives((prev) => Math.max(0, prev - 1));
    }

    const result: RoundResult = {
      roundNumber,
      target,
      selected,
      isCorrect,
      pointsEarned,
      accuracyPercent,
      usedHint,
    };

    setLastResult(result);
    setHistory((prev) => [...prev, result]);

    updateAndPersistStats((prev) => ({
      ...prev,
      totalRounds: prev.totalRounds + 1,
      correctRounds: prev.correctRounds + (isCorrect ? 1 : 0),
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      bestMixerAccuracy:
        accuracyPercent !== undefined
          ? Math.max(prev.bestMixerAccuracy, accuracyPercent)
          : prev.bestMixerAccuracy,
      discoveredColors: isCorrect
        ? addDiscoveredColor(prev.discoveredColors, {
            hex: target.hex,
            name: target.name,
            rgbString: formatColorCode(target.rgb, target.hsl, 'rgb'),
            hslString: formatColorCode(target.rgb, target.hsl, 'hsl'),
            discoveredAt: new Date().toISOString(),
            mode,
          })
        : prev.discoveredColors,
    }));
  };

  const handleSelectOption = (specimen: ColorSpecimen, usedHint: boolean) => {
    if (lastResult !== null) return;
    const isCorrect = specimen.isTarget;
    const streakBonus = Math.min(streak, 8) * 25;
    const hintPenalty = usedHint ? adminConfig.hintPenalty : 0;
    const pointsEarned = isCorrect
      ? Math.max(20, adminConfig.basePoints + streakBonus - hintPenalty)
      : 0;

    recordRoundOutcome(isCorrect, specimen, pointsEarned, usedHint);
  };

  const handleSubmitMixer = (
    guessRgb: RGB,
    accuracy: number,
    isSuccess: boolean,
    usedHint: boolean
  ) => {
    if (lastResult !== null) return;
    const guessHsl = rgbToHsl(guessRgb);
    const guessSpecimen: ColorSpecimen = {
      id: 'mixer-guess',
      rgb: guessRgb,
      hsl: guessHsl,
      hex: rgbToHex(guessRgb),
      name: getSpanishColorName(guessHsl),
      formattedCode: rgbToHex(guessRgb),
      isTarget: false,
    };

    const hintPenalty = usedHint ? adminConfig.hintPenalty : 0;
    const streakBonus = Math.min(streak, 8) * 20;
    const accuracyPoints = Math.round((accuracy / 100) * adminConfig.basePoints * 1.4);
    const pointsEarned = isSuccess
      ? Math.max(25, accuracyPoints + streakBonus - hintPenalty)
      : 0;

    recordRoundOutcome(
      isSuccess,
      guessSpecimen,
      pointsEarned,
      usedHint,
      accuracy
    );
  };

  const handleNextRound = () => {
    const isOutOfRounds =
      matchType === 'rounds10' && roundNumber >= adminConfig.roundsPerMatch;
    const isOutOfLives = matchType === 'survival' && lives <= 0;

    if (isOutOfRounds || isOutOfLives) {
      finalizeMatch(score, bestStreakInMatch);
      return;
    }

    setRoundNumber((prev) => prev + 1);
    setLastResult(null);
    setRoundConfig(generateRound(difficulty, format));
  };

  const handleToggleSound = () => {
    updateAndPersistStats((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  };

  const handleResetStats = () => {
    const reset = clearStats();
    setStats(reset);
  };

  const handleNavigate = (targetScreen: GameScreen) => {
    if (targetScreen === 'PLAYING' && !hasActiveMatch) {
      startNewGame();
      return;
    }
    setScreen(targetScreen);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#121417]">
      <TopBar
        currentScreen={screen}
        hasActiveMatch={hasActiveMatch}
        onNavigate={handleNavigate}
        onNewGame={() => startNewGame()}
      />

      <div className="flex-1">
        {screen === 'TITLE_MENU' && (
          <TitleMenu
            mode={mode}
            difficulty={difficulty}
            format={format}
            matchType={matchType}
            roundsPerMatch={adminConfig.roundsPerMatch}
            stats={stats}
            onChangeMode={setMode}
            onChangeDifficulty={setDifficulty}
            onChangeFormat={setFormat}
            onChangeMatchType={setMatchType}
            onStartGame={() => startNewGame()}
          />
        )}

        {screen === 'PLAYING' && (
          <GameArena
            mode={mode}
            difficulty={difficulty}
            matchType={matchType}
            roundNumber={roundNumber}
            totalRounds={adminConfig.roundsPerMatch}
            lives={lives}
            maxLives={adminConfig.survivalLives}
            score={score}
            streak={streak}
            hintPenalty={adminConfig.hintPenalty}
            revealTargetNameInPlay={adminConfig.revealTargetCodeInPlay}
            soundEnabled={stats.soundEnabled}
            roundConfig={roundConfig}
            lastResult={lastResult}
            onToggleSound={handleToggleSound}
            onSelectOption={handleSelectOption}
            onSubmitMixer={handleSubmitMixer}
            onNextRound={handleNextRound}
            onUseHintSound={() => {
              if (stats.soundEnabled) playHintSound();
            }}
          />
        )}

        {screen === 'GAME_OVER' && (
          <GameOverView
            mode={mode}
            score={score}
            bestStreakInMatch={bestStreakInMatch}
            isNewRecord={isNewRecord}
            history={history}
            onPlayAgain={() => startNewGame()}
            onChangeMode={() => setScreen('TITLE_MENU')}
          />
        )}

        {screen === 'STATS' && (
          <StatsArchiveView
            stats={stats}
            onResetStats={handleResetStats}
            onStartGame={() => startNewGame()}
          />
        )}

        {screen === 'RULES' && (
          <RulesView onStartGame={() => startNewGame()} />
        )}

        {screen === 'ADMIN' && (
          <AdminView
            adminConfig={adminConfig}
            stats={stats}
            hasActiveMatch={hasActiveMatch}
            activeRound={roundConfig}
            activeScore={score}
            activeLives={lives}
            onUpdateConfig={handleUpdateAdminConfig}
            onResetConfig={handleResetAdminConfig}
            onGrantPoints={(delta) => setScore((prev) => prev + delta)}
            onGrantLife={() => setLives((prev) => prev + 1)}
            onInjectCustomTarget={(rgb, customName) => {
              setLastResult(null);
              setRoundConfig(
                generateRound(difficulty, format, { rgb, name: customName })
              );
            }}
            onBackToPlay={() =>
              hasActiveMatch ? setScreen('PLAYING') : startNewGame()
            }
          />
        )}
      </div>
    </div>
  );
}
