const pressed = new Set();
const held = new Set();

export function initInput() {
  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }

    if (!e.repeat && !held.has(e.code)) {
      held.add(e.code);
      pressed.add(e.code);
    }
  });

  window.addEventListener('keyup', (e) => {
    held.delete(e.code);
  });

  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInput();
  });
}

export function consumePress(codes) {
  for (const code of codes) {
    if (pressed.has(code)) {
      pressed.delete(code);
      return true;
    }
  }
  return false;
}

export function isHeld(codes) {
  return codes.some((code) => held.has(code));
}

export function clearInput() {
  pressed.clear();
  held.clear();
}
