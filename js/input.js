const pressed = new Set();

export function initInput() {
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      pressed.add(e.code);
    }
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

export function clearInput() {
  pressed.clear();
}
