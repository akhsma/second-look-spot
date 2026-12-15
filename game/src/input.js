// SECOND LOOK — mouse and keyboard. Clicks land on buttons, the map's mode
// bar and scene cards, or either picture (a guess). Keyboard: H hint,
// M magnifier, J dossier, P pause, R restart, Esc map, arrows move a
// crosshair, Tab switches picture, Enter/Space guesses at the crosshair.

import { PANEL_L, PANEL_R, PANEL_W, PANEL_H, VIEW_W, VIEW_H } from './render.js';
import { buttonsFor, mapCardRect, modeButtonRects } from './render-ui.js';
import { SCENES } from './data-scenes.js';

export function panelAt(x, y) {
  for (const [i, panel] of [PANEL_L, PANEL_R].entries()) {
    if (x >= panel.x && x <= panel.x + PANEL_W && y >= panel.y && y <= panel.y + PANEL_H)
      return { index: i, panel, px: x - panel.x, py: y - panel.y };
  }
  return null;
}

export function attachInput(canvas, view, actions) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * VIEW_W / rect.width,
      y: (event.clientY - rect.top) * VIEW_H / rect.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    view.mouse = toView(event);
    const hit = panelAt(view.mouse.x, view.mouse.y);
    view.mousePanel = hit && view.run
      ? { panel: hit.panel, px: hit.px, py: hit.py, objects: hit.index === 0 ? view.run.original : view.run.forged }
      : null;
    canvas.style.cursor = view.lens && hit ? 'none' : 'pointer';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toView(event);
    view.mouse = { x, y };
    if (view.screen === 'map') {
      for (const b of modeButtonRects()) {
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
          return actions.modeButton(b.id);
      }
      for (let i = 0; i < SCENES.length; i++) {
        const r = mapCardRect(i);
        const open = view.mode === 'zen' || i < view.campaign.unlocked;
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && open)
          return actions.startScene(i);
      }
      return;
    }
    for (const b of buttonsFor(view.screen === 'pause' ? 'play' : view.screen)) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
        return actions.button(b.id);
    }
    if (view.screen !== 'play') return;
    const hit = panelAt(x, y);
    if (hit) actions.guess(hit.panel, hit.px, hit.py);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') actions.button('hint');
    else if (key === 'm') actions.button('lens');
    else if (key === 'j') actions.button(view.screen === 'journal' ? 'back' : 'journal');
    else if (key === 'p') actions.button('pause');
    else if (key === 'r' && view.run) actions.button('restart');
    else if (key === 'escape') actions.button(view.screen === 'play' ? 'pause' : view.screen === 'journal' ? 'back' : 'map');
    else if (key === 'tab') { event.preventDefault(); view.crosshair.panel = 1 - view.crosshair.panel; view.crosshair.on = true; }
    else if (key.startsWith('arrow')) {
      event.preventDefault();
      view.crosshair.on = true;
      const step = event.shiftKey ? 42 : 14;
      if (key === 'arrowleft') view.crosshair.x = Math.max(8, view.crosshair.x - step);
      if (key === 'arrowright') view.crosshair.x = Math.min(PANEL_W - 8, view.crosshair.x + step);
      if (key === 'arrowup') view.crosshair.y = Math.max(8, view.crosshair.y - step);
      if (key === 'arrowdown') view.crosshair.y = Math.min(PANEL_H - 8, view.crosshair.y + step);
    } else if ((key === 'enter' || key === ' ') && view.screen === 'play') {
      event.preventDefault();
      const panel = view.crosshair.panel === 0 ? PANEL_L : PANEL_R;
      actions.guess(panel, view.crosshair.x, view.crosshair.y);
    }
  });
}
