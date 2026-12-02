const LEGACY_PROGRESS_KEY = 'teleport_dash_progress';
let currentProgressKey = `${LEGACY_PROGRESS_KEY}_ninja`;

export function setPlayerProgressKey(name) {
  const normalized = (name || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_') || 'ninja';
  currentProgressKey = `${LEGACY_PROGRESS_KEY}_${normalized}`;
}

export const FLOOR_Y = 470;
export const CEILING_Y = 70;

export const LEVELS = [
  {
    id: 1,
    name: 'Level 1 – Easy',
    difficulty: 'easy',
    unlocked: true,
    speed: 270,
    goalX: 2400,
    obstacles: [
      { x: 520, surface: 'floor', w: 42, h: 52 },
      { x: 900, surface: 'ceiling', w: 46, h: 56 },
      { x: 1320, surface: 'floor', w: 48, h: 58 },
      { x: 1740, surface: 'ceiling', w: 48, h: 58 },
      { x: 2080, surface: 'floor', w: 44, h: 52 },
    ],
  },
  {
    id: 2,
    name: 'Level 2 – Medium',
    difficulty: 'medium',
    unlocked: false,
    speed: 310,
    goalX: 2800,
    scares: [{ x: 1020, variant: 'eye' }, { x: 2050, variant: 'fangs' }],
    obstacles: [
      { x: 480, surface: 'floor', w: 44, h: 56 },
      { x: 820, surface: 'ceiling', w: 50, h: 64, type: 'spike' },
      { x: 1180, surface: 'floor', w: 52, h: 64 },
      { x: 1520, surface: 'floor', w: 46, h: 56, type: 'drone' },
      { x: 1860, surface: 'ceiling', w: 52, h: 64 },
      { x: 2240, surface: 'floor', w: 54, h: 64, type: 'spike' },
      { x: 2520, surface: 'ceiling', w: 48, h: 56 },
    ],
  },
  {
    id: 3,
    name: 'Level 3 – Medium',
    difficulty: 'medium',
    unlocked: false,
    speed: 335,
    goalX: 3000,
    scares: [{ x: 960, variant: 'fangs' }, { x: 2220, variant: 'eye' }],
    obstacles: [
      { x: 460, surface: 'ceiling', w: 48, h: 60 },
      { x: 780, surface: 'floor', w: 50, h: 64, type: 'spike' },
      { x: 1100, surface: 'ceiling', w: 54, h: 66, type: 'drone' },
      { x: 1440, surface: 'floor', w: 52, h: 64 },
      { x: 1760, surface: 'ceiling', w: 50, h: 62, type: 'spike' },
      { x: 2080, surface: 'floor', w: 54, h: 66 },
      { x: 2420, surface: 'ceiling', w: 54, h: 66, type: 'drone' },
      { x: 2720, surface: 'floor', w: 48, h: 58 },
    ],
  },
  {
    id: 4,
    name: 'Level 4 – Hard',
    difficulty: 'hard',
    unlocked: false,
    speed: 370,
    goalX: 3300,
    scares: [
      { x: 1150, variant: 'eye', moving: true },
      { x: 2100, variant: 'fangs', moving: true },
    ],
    obstacles: [
      { x: 450, surface: 'floor', w: 48, h: 64 },
      { x: 730, surface: 'ceiling', w: 52, h: 68 },
      { x: 1020, surface: 'floor', w: 54, h: 68 },
      { x: 1310, surface: 'ceiling', w: 52, h: 68 },
      { x: 1620, surface: 'floor', w: 56, h: 70 },
      { x: 1930, surface: 'ceiling', w: 54, h: 70 },
      { x: 2240, surface: 'floor', w: 54, h: 68 },
      { x: 2560, surface: 'ceiling', w: 56, h: 70 },
      { x: 2900, surface: 'floor', w: 52, h: 66 },
    ],
  },
  {
    id: 5,
    name: 'Level 5 – Hard',
    difficulty: 'hard',
    unlocked: false,
    speed: 400,
    goalX: 3600,
    scares: [
      { x: 1050, variant: 'fangs', moving: true },
      { x: 1950, variant: 'eye', moving: true },
      { x: 2800, variant: 'fangs', moving: true },
    ],
    obstacles: [
      { x: 440, surface: 'floor', w: 50, h: 68 },
      { x: 700, surface: 'ceiling', w: 54, h: 72 },
      { x: 960, surface: 'floor', w: 54, h: 72 },
      { x: 1230, surface: 'ceiling', w: 56, h: 72 },
      { x: 1510, surface: 'floor', w: 56, h: 72 },
      { x: 1790, surface: 'ceiling', w: 56, h: 72 },
      { x: 2080, surface: 'floor', w: 58, h: 74 },
      { x: 2370, surface: 'ceiling', w: 58, h: 74 },
      { x: 2670, surface: 'floor', w: 56, h: 72 },
      { x: 2980, surface: 'ceiling', w: 56, h: 72 },
      { x: 3280, surface: 'floor', w: 52, h: 68 },
    ],
  },
];

export function getLevelsByDifficulty(difficulty) {
  return LEVELS.filter((level) => level.difficulty === difficulty);
}

export function getObstacleRect(obs) {
  const y = obs.surface === 'floor' ? FLOOR_Y - obs.h : CEILING_Y;
  return { x: obs.x, y, w: obs.w, h: obs.h };
}

export function loadProgress() {
  let data = { unlockedIds: [1], completedIds: [], bestScores: {} };
  try {
    let raw = localStorage.getItem(currentProgressKey);
    if (!raw) {
      const legacy = localStorage.getItem(LEGACY_PROGRESS_KEY);
      if (legacy) {
        raw = legacy;
        localStorage.setItem(currentProgressKey, legacy);
      }
    }
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.unlockedIds) && Array.isArray(parsed.completedIds)) {
        data = {
          unlockedIds: parsed.unlockedIds.includes(1) ? parsed.unlockedIds : [1, ...parsed.unlockedIds],
          completedIds: parsed.completedIds,
          bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
        };
      }
    }
  } catch {
    // Fallback to default progress on invalid JSON
  }

  LEVELS.forEach((level) => {
    level.unlocked = data.unlockedIds.includes(level.id);
    level.completed = data.completedIds.includes(level.id);
    level.bestScore = data.bestScores[level.id] || 0;
  });

  return data;
}

export function markLevelCompleted(levelId, score = 0) {
  const data = loadProgress();
  if (!data.completedIds.includes(levelId)) {
    data.completedIds.push(levelId);
  }
  const nextId = levelId + 1;
  if (LEVELS.some((l) => l.id === nextId) && !data.unlockedIds.includes(nextId)) {
    data.unlockedIds.push(nextId);
  }
  if (!data.bestScores[levelId] || score > data.bestScores[levelId]) {
    data.bestScores[levelId] = score;
  }

  try {
    localStorage.setItem(currentProgressKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
  loadProgress();
  return data;
}

export function getBestScore(levelId) {
  const data = loadProgress();
  return data.bestScores[levelId] || 0;
}

export function updateBestScore(levelId, score) {
  const data = loadProgress();
  if (!data.bestScores[levelId] || score > data.bestScores[levelId]) {
    data.bestScores[levelId] = score;
    try {
      localStorage.setItem(currentProgressKey, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }
  return data.bestScores[levelId] || 0;
}
