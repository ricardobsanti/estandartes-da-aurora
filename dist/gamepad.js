/* Mapeamento padrão Xbox da Gamepad API. Um instantâneo por quadro. */
(function (root) {
  'use strict';
  const buttons = { a:0, b:1, x:2, y:3, lb:4, rb:5, lt:6, rt:7, view:8, menu:9, ls:10, rs:11, up:12, down:13, left:14, right:15 };
  const axes = (x, y, deadzone = .19) => {
    x = Number.isFinite(x) ? x : 0;
    y = Number.isFinite(y) ? y : 0;
    const size = Math.hypot(x, y);
    if (size <= deadzone) return { x:0, y:0 };
    const scale = (Math.min(1, size) - deadzone) / ((1 - deadzone) * size);
    return { x:x*scale, y:y*scale };
  };
  const directions = ['up','down','left','right'];
  const arrows = { up:'ArrowUp', down:'ArrowDown', left:'ArrowLeft', right:'ArrowRight' };
  const neutral = { connected:false, stick:{ x:0,y:0 }, move:{ x:0,y:0 }, held:{}, tap:{}, dpad:null, nav:null };

  function create(getPads) {
    let device = null, last = {}, lastDir = null, repeatAt = 0;
    let active = false;
    function read(now) {
      let pads;
      try { pads = Array.from(getPads() || []); } catch { pads = []; }
      const usable = pads.filter(p => p && p.connected !== false && p.mapping === 'standard');
      const pad = usable.find(p => p.index === device) || usable[0];
      if (!pad) {
        device = null; last = {}; lastDir = null; active = false;
        return neutral;
      }
      const held = {}, tap = {}, changed = device !== pad.index;
      for (const [name, i] of Object.entries(buttons)) {
        const button = pad.buttons[i];
        held[name] = !!(button?.pressed || button?.value >= .55);
        tap[name] = held[name] && !changed && !last[name];
      }
      const stick = axes(pad.axes[0],pad.axes[1]);
      const dpad = directions.find(name => held[name]) || null;
      const dx = Number(held.right) - Number(held.left), dy = Number(held.down) - Number(held.up);
      const diagonal = dx && dy ? Math.SQRT1_2 : 1;
      const move = dpad ? { x:dx*diagonal, y:dy*diagonal } : stick;
      const dir = dpad || (Math.max(Math.abs(stick.x),Math.abs(stick.y)) < .38 ? null :
        Math.abs(stick.x) > Math.abs(stick.y) ? (stick.x > 0 ? 'right' : 'left') : (stick.y > 0 ? 'down' : 'up'));
      const newDirection = dir !== lastDir;
      const nav = dir && !changed && (newDirection || now >= repeatAt) ? dir : null;
      if (newDirection || changed) repeatAt = now + 340;
      else if (nav) repeatAt = now + 125;
      if (stick.x || stick.y || Object.values(held).some(Boolean)) active = true;
      last = held; lastDir = dir; device = pad.index;
      return { connected:true, stick, move, held, tap, dpad, nav };
    }
    return { read, usePointerOrKeyboard() { active = false; }, get active() { return active; } };
  }

  function navigate(scope, input, selector = 'button, a[href], input[type="range"]') {
    const items = [...scope.querySelectorAll(selector)].filter(el => !el.disabled && el.getClientRects().length);
    if (!items.length) return;
    const doc = scope.ownerDocument;
    const at = items.indexOf(doc.activeElement);
    if (input.nav) {
      const horizontal = input.nav === 'left' || input.nav === 'right';
      const delta = input.nav === 'left' || input.nav === 'up' ? -1 : 1;
      const current = items[at];
      if (horizontal && current?.type === 'range') {
        if (delta > 0) current.stepUp(); else current.stepDown();
        current.dispatchEvent(new Event('input',{ bubbles:true }));
      } else items[at < 0 ? (delta > 0 ? 0 : items.length-1) : (at + delta + items.length) % items.length].focus();
    } else if (input.tap.a) {
      (items[at] || items[0]).click();
    }
  }

  const api = { create, axes, navigate, arrows };
  if (typeof module !== 'undefined') module.exports = api;
  else {
    const controller = create(() => root.navigator.getGamepads?.());
    for (const event of ['keydown','pointerdown']) root.addEventListener(event, controller.usePointerOrKeyboard);
    root.AuroraGamepad = Object.assign(controller, api);
  }
})(typeof window === 'undefined' ? globalThis : window);
