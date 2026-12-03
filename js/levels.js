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
    speed: 340,
    goalX: 4600,
    obstacles: [
      { x: 520, surface: 'floor', w: 42, h: 52 },
      { x: 940, surface: 'ceiling', w: 46, h: 56 },
      { x: 1380, surface: 'floor', w: 48, h: 58 },
      { x: 1840, surface: 'ceiling', w: 48, h: 58 },
      { x: 2300, surface: 'floor', w: 46, h: 54 },
      { x: 2780, surface: 'ceiling', w: 48, h: 56 },
      { x: 3260, surface: 'floor', w: 46, h: 54 },
      { x: 3760, surface: 'ceiling', w: 48, h: 56 },
      { x: 4200, surface: 'floor', w: 46, h: 54 },
    ],
  },
  {
    id: 2,
    name: 'Level 2 – Medium',
    difficulty: 'medium',
    unlocked: false,
    speed: 390,
    goalX: 5600,
    scares: [{ x: 1400, variant: 'eye' }, { x: 3500, variant: 'fangs' }],
    obstacles: [
      { x: 480, surface: 'floor', w: 44, h: 56 },
      { x: 880, surface: 'ceiling', w: 50, h: 64, type: 'spike' },
      { x: 1300, surface: 'floor', w: 50, h: 62, dynamic: true, moveSpeed: 240 },
      { x: 1760, surface: 'floor', w: 46, h: 56, type: 'drone' },
      { x: 2220, surface: 'ceiling', w: 52, h: 64 },
      { x: 2700, surface: 'floor', w: 54, h: 64, type: 'spike' },
      { x: 3200, surface: 'ceiling', w: 50, h: 62, dynamic: true, moveSpeed: 260 },
      { x: 3720, surface: 'floor', w: 50, h: 60 },
      { x: 4180, surface: 'ceiling', w: 48, h: 56 },
      { x: 4680, surface: 'floor', w: 50, h: 60, type: 'spike' },
      { x: 5160, surface: 'ceiling', w: 48, h: 58 },
    ],
  },
  {
    id: 3,
    name: 'Level 3 – Medium',
    difficulty: 'medium',
    unlocked: false,
    speed: 430,
    goalX: 6600,
    scares: [{ x: 1600, variant: 'fangs' }, { x: 4200, variant: 'eye' }],
    obstacles: [
      { x: 460, surface: 'ceiling', w: 48, h: 60 },
      { x: 860, surface: 'floor', w: 50, h: 64, type: 'spike' },
      { x: 1280, surface: 'ceiling', w: 54, h: 66, type: 'drone' },
      { x: 1720, surface: 'floor', w: 52, h: 64, dynamic: true, moveSpeed: 270 },
      { x: 2180, surface: 'ceiling', w: 50, h: 62, type: 'spike' },
      { x: 2640, surface: 'floor', w: 54, h: 66 },
      { x: 3120, surface: 'ceiling', w: 54, h: 66, dynamic: true, moveSpeed: 290 },
      { x: 3600, surface: 'floor', w: 52, h: 64, type: 'drone' },
      { x: 4100, surface: 'ceiling', w: 52, h: 64, dynamic: true, moveSpeed: 280 },
      { x: 4600, surface: 'floor', w: 50, h: 60 },
      { x: 5080, surface: 'ceiling', w: 48, h: 58 },
      { x: 5600, surface: 'floor', w: 52, h: 62, type: 'spike' },
      { x: 6120, surface: 'ceiling', w: 50, h: 60 },
    ],
  },
  {
    id: 4,
    name: 'Level 4 – Hard',
    difficulty: 'hard',
    unlocked: false,
    speed: 470,
    goalX: 7600,
    scares: [
      { x: 1500, variant: 'eye', moving: true },
      { x: 4200, variant: 'fangs', moving: true },
    ],
    obstacles: [
      { x: 450, surface: 'floor', w: 48, h: 64 },
      { x: 820, surface: 'ceiling', w: 52, h: 68, type: 'spike' },
      { x: 1220, surface: 'floor', w: 54, h: 68, dynamic: true, moveSpeed: 300 },
      { x: 1640, surface: 'ceiling', w: 52, h: 68 },
      { x: 2080, surface: 'floor', w: 56, h: 70, type: 'drone' },
      { x: 2520, surface: 'ceiling', w: 54, h: 70, dynamic: true, moveSpeed: 320 },
      { x: 2980, surface: 'floor', w: 54, h: 68, type: 'spike' },
      { x: 3460, surface: 'ceiling', w: 56, h: 70, dynamic: true, moveSpeed: 310 },
      { x: 3960, surface: 'floor', w: 54, h: 68 },
      { x: 4460, surface: 'ceiling', w: 54, h: 68, dynamic: true, moveSpeed: 330 },
      { x: 4980, surface: 'floor', w: 54, h: 68, type: 'drone' },
      { x: 5520, surface: 'ceiling', w: 52, h: 66 },
      { x: 6080, surface: 'floor', w: 54, h: 68, type: 'spike' },
      { x: 6640, surface: 'ceiling', w: 54, h: 68 },
      { x: 7140, surface: 'floor', w: 52, h: 66 },
    ],
  },
  {
    id: 5,
    name: 'Level 5 – Hard',
    difficulty: 'hard',
    unlocked: false,
    speed: 520,
    goalX: 8800,
    scares: [
      { x: 1400, variant: 'fangs', moving: true },
      { x: 4000, variant: 'eye', moving: true },
      { x: 6600, variant: 'fangs', moving: true },
    ],
    obstacles: [
      { x: 440, surface: 'floor', w: 50, h: 68 },
      { x: 800, surface: 'ceiling', w: 54, h: 72, type: 'spike' },
      { x: 1180, surface: 'floor', w: 54, h: 72, dynamic: true, moveSpeed: 330 },
      { x: 1580, surface: 'ceiling', w: 56, h: 72, type: 'drone' },
      { x: 2000, surface: 'floor', w: 56, h: 72, dynamic: true, moveSpeed: 340 },
      { x: 2440, surface: 'ceiling', w: 56, h: 72 },
      { x: 2880, surface: 'floor', w: 58, h: 74, type: 'spike' },
      { x: 3340, surface: 'ceiling', w: 58, h: 74, dynamic: true, moveSpeed: 350 },
      { x: 3820, surface: 'floor', w: 56, h: 72, type: 'drone' },
      { x: 4300, surface: 'ceiling', w: 56, h: 72, dynamic: true, moveSpeed: 340 },
      { x: 4800, surface: 'floor', w: 56, h: 72 },
      { x: 5300, surface: 'ceiling', w: 56, h: 72, dynamic: true, moveSpeed: 360 },
      { x: 5820, surface: 'floor', w: 56, h: 72, type: 'spike' },
      { x: 6360, surface: 'ceiling', w: 54, h: 70 },
      { x: 6900, surface: 'floor', w: 56, h: 72, type: 'drone' },
      { x: 7460, surface: 'ceiling', w: 56, h: 72, type: 'spike' },
      { x: 8020, surface: 'floor', w: 54, h: 70 },
    ],
  },
];

export function getLevelsByDifficulty(difficulty) {
  return LEVELS.filter((level) => level.difficulty === difficulty);
}

export function getObstacleRect(obs) {
  const y = typeof obs.y === 'number'
    ? obs.y
    : (obs.surface === 'floor' ? FLOOR_Y - obs.h : CEILING_Y);
  return { x: obs.x, y, w: obs.w, h: obs.h };
}

export function initLevelObstacles(level) {
  return level.obstacles.map((obs) => ({
    ...obs,
    y: obs.surface === 'floor' ? FLOOR_Y - obs.h : CEILING_Y,
    state: 'idle',
    waitTimer: 0.6 + Math.random() * 1.4,
    warnTimer: 0,
    targetY: obs.surface === 'floor' ? FLOOR_Y - obs.h : CEILING_Y,
    moveSpeed: obs.moveSpeed || 280,
  }));
}

export function updateDynamicObstacles(obstacles, dt) {
  obstacles.forEach((obs) => {
    if (!obs.dynamic) return;
    if (obs.state === 'idle') {
      obs.waitTimer -= dt;
      if (obs.waitTimer <= 0) {
        obs.state = 'warning';
        obs.warnTimer = 0.45;
        obs.targetY = obs.surface === 'floor' ? CEILING_Y : FLOOR_Y - obs.h;
      }
    } else if (obs.state === 'warning') {
      obs.warnTimer -= dt;
      if (obs.warnTimer <= 0) {
        obs.state = 'moving';
      }
    } else if (obs.state === 'moving') {
      const dir = obs.targetY > obs.y ? 1 : -1;
      obs.y += dir * obs.moveSpeed * dt;
      if ((dir > 0 && obs.y >= obs.targetY) || (dir < 0 && obs.y <= obs.targetY)) {
        obs.y = obs.targetY;
        obs.surface = obs.surface === 'floor' ? 'ceiling' : 'floor';
        obs.state = 'idle';
        obs.waitTimer = 0.7 + Math.random() * 1.5;
      }
    }
  });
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
