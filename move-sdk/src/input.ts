import { Data, delay } from './transport';
import { Wire, call, target, release, verifyHitAt } from './targets';

/**
 * Splits a keyboard chord string while preserving literal '+' keys:
 *   '+'                -> ['+']
 *   'Control++'        -> ['Control', '+']
 *   'Control+Shift++'  -> ['Control', 'Shift', '+']
 *   'Control+a'        -> ['Control', 'a']
 */
export function splitChord(chord: string): string[] {
  if (!chord) return [];
  if (chord === '+') return ['+'];
  const parts: string[] = [];
  let token = '';
  for (let i = 0; i < chord.length; i++) {
    const ch = chord[i];
    if (ch === '+') {
      if (token.length > 0) {
        parts.push(token);
        token = '';
      } else {
        // Consecutive '+' (e.g. "Control++"): the second '+' is the key itself.
        parts.push('+');
      }
    } else {
      token += ch;
    }
  }
  if (token.length > 0) parts.push(token);
  return parts;
}

function resolvePoint(m: Data, o: Data): { x: number; y: number } {
  const pos = o?.position;
  const relX =
    typeof pos?.x === 'number'
      ? pos.x
      : typeof o?.offsetX === 'number'
        ? o.offsetX
        : typeof o?.x === 'number'
          ? o.x
          : undefined;
  const relY =
    typeof pos?.y === 'number'
      ? pos.y
      : typeof o?.offsetY === 'number'
        ? o.offsetY
        : typeof o?.y === 'number'
          ? o.y
          : undefined;
  if (relX !== undefined || relY !== undefined) {
    const baseX = typeof m.left === 'number' ? m.left : m.x - (m.width ?? 0) / 2;
    const baseY = typeof m.top === 'number' ? m.top : m.y - (m.height ?? 0) / 2;
    return {
      x: relX !== undefined ? baseX + relX : m.x,
      y: relY !== undefined ? baseY + relY : m.y,
    };
  }
  return { x: m.x, y: m.y };
}

export function inputs(w: Wire, perform: (fn: () => Promise<any>) => Promise<Data>) {
  let x = 0,
    y = 0,
    buttons = 0,
    modifiers = 0;
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  const randInt = (min: number, max: number) => Math.round(rand(min, max));
  // Minimum-jerk human arm velocity profile: smooth start, cruise, and soft settle.
  const minJerk = (u: number) => u * u * u * (10 + u * (-15 + 6 * u));
  const masks: Data = { left: 1, right: 2, middle: 4 };
  const keys: Data = {
    Enter: 13,
    Tab: 9,
    Backspace: 8,
    Escape: 27,
    Delete: 46,
    Space: 32,
    ArrowDown: 40,
    ArrowUp: 38,
    ArrowLeft: 37,
    ArrowRight: 39,
    Home: 36,
    End: 35,
    Shift: 16,
    Control: 17,
    Alt: 18,
    Meta: 91,
    '+': 187,
    '=': 187,
    '-': 189,
  };
  const mods: Data = { Shift: 8, Control: 2, Alt: 1, Meta: 4 };
  async function key(k: string, down: boolean) {
    if (mods[k]) modifiers = down ? modifiers | mods[k] : modifiers & ~mods[k];
    const letter = /^[a-z]$/i.test(k);
    const code = letter
      ? 'Key' + k.toUpperCase()
      : /^\d$/.test(k)
        ? 'Digit' + k
        : k === '+' || k === '='
          ? 'Equal'
          : k === '-'
            ? 'Minus'
            : mods[k]
              ? k + 'Left'
              : k;
    const name = k === 'Space' ? ' ' : letter && modifiers & 8 ? k.toUpperCase() : k;
    const text = name.length === 1 ? name : k === 'Enter' ? '\r' : '';
    return w.send('Input.dispatchKeyEvent', {
      type: down ? 'keyDown' : 'keyUp',
      modifiers,
      key: name,
      code,
      windowsVirtualKeyCode: keys[k] ?? (name.length === 1 ? name.toUpperCase().charCodeAt(0) : 0),
      text: down && !(modifiers & 7) ? text : '',
    });
  }
  async function press(chord: string, o: Data = {}) {
    const parts = splitChord(chord);
    const held: string[] = [];
    try {
      for (const k of parts) {
        await key(k, true);
        held.unshift(k);
      }
      if (o.delay) await delay(o.delay);
    } finally {
      for (const k of held) {
        await key(k, false).catch(() => {
          if (mods[k]) modifiers &= ~mods[k];
        });
      }
    }
  }
  const insert = (text: string) => w.send('Input.insertText', { text });
  const keyboard = {
    down: (k: string) => perform(() => key(k, true)),
    up: (k: string) => perform(() => key(k, false)),
    press: (k: string, o?: Data) => perform(() => press(k, o)),
    type: (text: string, o: Data = {}) =>
      perform(async () => {
        const smooth = o.smooth !== false;
        const base = !smooth ? 0 : (o.delay ?? 46);
        const vary = smooth && o.jitter !== false && base > 0;
        let prev = '';
        let sincePause = 0;
        let nextPauseAt = randInt(12, 18);
        let first = true;
        for (const ch of text) {
          if (!first && base > 0) {
            let wait = base;
            if (vary) {
              wait = base * rand(0.6, 1.5);
              if (ch === prev) wait *= 0.72;
              if (/[ ,.!?;:，。！？；：\n]/.test(prev)) wait += rand(25, 70);
              if (++sincePause >= nextPauseAt) {
                wait += rand(65, 130);
                sincePause = 0;
                nextPauseAt = randInt(12, 18);
              }
            }
            await delay(Math.max(8, Math.round(wait)));
          }
          first = false;
          const hold = vary ? randInt(16, 40) : 0;
          if (ch.length === 1 && ch.charCodeAt(0) < 128)
            await press(ch === '\n' ? 'Enter' : ch, hold ? { delay: hold } : undefined);
          else await insert(ch);
          prev = ch;
        }
      }),
    insertText: (text: string) => perform(() => insert(text)),
    paste: (text: string, o: Data = {}) =>
      perform(async () => {
        const html = typeof o?.html === 'string' ? o.html : '';
        const accepted = await w.send('Runtime.evaluate', {
          expression:
            '(' +
            function (value: string, htmlValue: string) {
              const data = new DataTransfer();
              data.setData('text/plain', value);
              if (htmlValue) data.setData('text/html', htmlValue);
              return document.activeElement?.dispatchEvent(
                new ClipboardEvent('paste', {
                  clipboardData: data,
                  bubbles: true,
                  cancelable: true,
                }),
              );
            } +
            ')(' +
            JSON.stringify(text) +
            ',' +
            JSON.stringify(html) +
            ')',
          returnByValue: true,
        });
        if (accepted.result.value) await insert(text);
      }),
  };
  const pointer = (type: string, extra: Data = {}) =>
    w.send('Input.dispatchMouseEvent', { type, x, y, buttons, modifiers, ...extra });
  async function moveTo(tx: number, ty: number, o: Data = {}) {
    if (typeof o.label === 'string') {
      await w.cmd('animationHighlightMouseToPosition', { x: tx, y: ty, label: o.label });
    }
    const sx = x,
      sy = y,
      dx = tx - sx,
      dy = ty - sy,
      distance = Math.hypot(dx, dy);
    const smooth = o.smooth !== false && distance > 12 && o.steps !== 1;
    if (!smooth) {
      x = tx;
      y = ty;
      await pointer('mouseMoved', { button: buttons & 1 ? 'left' : 'none' });
      return;
    }
    const defaultSteps = Math.max(8, Math.min(22, Math.round(6 + Math.sqrt(distance) * 0.65)));
    const n = Math.max(2, Math.floor(o.steps ?? defaultSteps));
    const totalMs = Math.max(
      55,
      Math.min(250, Math.round((42 + Math.log2(distance + 16) * 22) * rand(0.86, 1.16))),
    );
    // Cubic Bezier control points with randomized curvature side & subtle asymmetry.
    const sign = Math.random() < 0.5 ? 1 : -1;
    const arch = rand(0.1, 0.19) * Math.min(distance, 520);
    const nx = -dy / distance;
    const ny = dx / distance;
    const c1x = sx + dx * rand(0.22, 0.36) + nx * sign * arch * rand(0.85, 1.15);
    const c1y = sy + dy * rand(0.22, 0.36) + ny * sign * arch * rand(0.85, 1.15);
    const c2x = sx + dx * rand(0.64, 0.8) + nx * sign * arch * rand(0.55, 0.95);
    const c2y = sy + dy * rand(0.64, 0.8) + ny * sign * arch * rand(0.55, 0.95);
    const overshoot =
      o.steps === undefined && distance > 200 && !(buttons & 1) && Math.random() < 0.35;
    const overPx = overshoot ? rand(2.5, 5.5) : 0;
    const endX = tx + (dx / distance) * overPx;
    const endY = ty + (dy / distance) * overPx;
    const start = Date.now();
    for (let i = 1; i <= n; i++) {
      if (o.signal?.aborted) {
        throw Object.assign(new Error('Pointer move aborted'), { code: 'MOVE_ABORTED' });
      }
      const u = i / n;
      const targetTime = start + Math.round(totalMs * u);
      const remaining = targetTime - Date.now();
      if (remaining > 0) await delay(remaining);
      const t = minJerk(u);
      const mt = 1 - t;
      const bx =
        mt * mt * mt * sx + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * endX;
      const by =
        mt * mt * mt * sy + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * endY;
      const tremor = i === n ? 0 : Math.sin(Math.PI * u) * 0.55;
      x = i === n && !overshoot ? tx : bx + (tremor ? rand(-tremor, tremor) : 0);
      y = i === n && !overshoot ? ty : by + (tremor ? rand(-tremor, tremor) : 0);
      await pointer('mouseMoved', { button: buttons & 1 ? 'left' : 'none' });
    }
    if (overshoot) {
      await delay(randInt(14, 24));
      x = (x + tx) * 0.5;
      y = (y + ty) * 0.5;
      await pointer('mouseMoved', { button: buttons & 1 ? 'left' : 'none' });
      await delay(randInt(12, 22));
      x = tx;
      y = ty;
      await pointer('mouseMoved', { button: buttons & 1 ? 'left' : 'none' });
    }
  }
  async function button(down: boolean, o: Data = {}) {
    const btn = o.button ?? 'left';
    buttons = down ? buttons | masks[btn] : buttons & ~masks[btn];
    await pointer(down ? 'mousePressed' : 'mouseReleased', {
      button: btn,
      clickCount: o.clickCount ?? 1,
    });
  }
  async function click(tx: number, ty: number, o: Data, verifyId?: string) {
    if (o.signal?.aborted) {
      throw Object.assign(new Error('Pointer click aborted'), { code: 'MOVE_ABORTED' });
    }
    await moveTo(tx, ty, o);
    const smooth = o.smooth !== false;
    if (smooth && o.delay === undefined) await delay(randInt(14, 36));
    const count = Math.max(1, Math.floor(o.clickCount ?? 1));
    for (let clickCount = 1; clickCount <= count; clickCount++) {
      if (o.signal?.aborted) {
        throw Object.assign(new Error('Pointer click aborted'), { code: 'MOVE_ABORTED' });
      }
      // Re-verify target connectedness & occlusion before EVERY mousePressed so
      // 2nd+ clicks in dblclick/clickCount>=2 never hit a replaced or obscuring node.
      if (verifyId && !o.force) {
        await verifyHitAt(w, verifyId, tx, ty);
      }
      if (o.signal?.aborted) {
        throw Object.assign(new Error('Pointer click aborted'), { code: 'MOVE_ABORTED' });
      }
      const hold = o.delay !== undefined ? o.delay : !smooth ? 0 : randInt(42, 86);
      let pressed = false;
      try {
        await button(true, { ...o, clickCount });
        pressed = true;
        if (hold) {
          if (o.signal) {
            await new Promise<void>((resolve) => {
              if (o.signal.aborted) return resolve();
              const onAbort = () => {
                clearTimeout(t);
                resolve();
              };
              const t = setTimeout(() => {
                o.signal.removeEventListener('abort', onAbort);
                resolve();
              }, hold);
              o.signal.addEventListener('abort', onAbort, { once: true });
            });
          } else {
            await delay(hold);
          }
        }
      } finally {
        if (pressed) {
          await button(false, { ...o, clickCount }).catch(() => {
            const btn = o.button ?? 'left';
            buttons &= ~masks[btn];
          });
        }
      }
      if (o.signal?.aborted) {
        throw Object.assign(new Error('Pointer click aborted'), { code: 'MOVE_ABORTED' });
      }
      if (clickCount < count && smooth) await delay(randInt(55, 105));
    }
  }
  async function wheel(deltaX: number, deltaY: number, o: Data = {}) {
    const dist = Math.hypot(deltaX, deltaY);
    if (o.smooth === false || dist <= 120) {
      await pointer('mouseWheel', { deltaX, deltaY });
      return;
    }
    const steps = Math.max(4, Math.min(9, Math.round(dist / 75) + 3));
    const weights: number[] = [];
    let sum = 0;
    for (let i = 0; i < steps; i++) {
      const wgt = Math.pow(Math.sin((Math.PI * (i + 0.5)) / steps), 1.25) * rand(0.85, 1.15);
      weights.push(wgt);
      sum += wgt;
    }
    let sentX = 0;
    let sentY = 0;
    for (let i = 0; i < steps; i++) {
      if (o.signal?.aborted) break;
      const last = i === steps - 1;
      const dx = last ? deltaX - sentX : Math.round((deltaX * weights[i]) / sum);
      const dy = last ? deltaY - sentY : Math.round((deltaY * weights[i]) / sum);
      sentX += dx;
      sentY += dy;
      if (dx !== 0 || dy !== 0 || last) {
        await pointer('mouseWheel', { deltaX: dx, deltaY: dy });
      }
      if (!last) await delay(randInt(14, 30));
    }
  }
  const mouse = {
    click: (tx: number, ty: number, o: Data = {}) => perform(() => click(tx, ty, o)),
    move: (tx: number, ty: number, o?: Data) => perform(() => moveTo(tx, ty, o)),
    down: (o?: Data) => perform(() => button(true, o)),
    up: (o?: Data) => perform(() => button(false, o)),
    wheel: (deltaX: number, deltaY: number, o?: Data) =>
      perform(() => wheel(deltaX, deltaY, o)),
  };
  async function act(action: string, selector: string, value?: any, o: Data = {}) {
    const m = await target(w, selector, action, o);
    try {
      if (action === 'hover') {
        const pt = resolvePoint(m, o);
        return await moveTo(pt.x, pt.y, o);
      }
      if (action === 'dragAndDrop') {
        const dest = await target(w, value, action, o);
        try {
          const fromPt = resolvePoint(m, o.sourcePosition ? { position: o.sourcePosition } : {});
          const toPt = resolvePoint(dest, o.targetPosition ? { position: o.targetPosition } : {});
          await moveTo(fromPt.x, fromPt.y, o);
          await button(true, { button: o.button ?? 'left' });
          try {
            await moveTo(toPt.x, toPt.y, {
              smooth: o.smooth,
              steps: o.steps ?? 12,
              signal: o.signal,
            });
          } finally {
            await button(false, { button: o.button ?? 'left' }).catch(() => {
              buttons &= ~masks[o.button ?? 'left'];
            });
          }
        } finally {
          await release(w, dest.id);
        }
        return;
      }
      if (action === 'click' || action === 'dblclick') {
        const count =
          o.clickCount !== undefined ? o.clickCount : action === 'dblclick' ? 2 : 1;
        if (o.force && (m.obscured || m.pointerNone)) {
          await call(
            w,
            m.id,
            function (this: HTMLElement, n: number) {
              for (let i = 0; i < n; i++) this.click();
              if (n >= 2) {
                this.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, detail: n }));
              }
            },
            count,
          );
        } else {
          const pt = resolvePoint(m, o);
          await click(pt.x, pt.y, { ...o, clickCount: count }, m.id);
        }
        return;
      }
      await w.send('DOM.focus', { objectId: m.id });
      if (action === 'press') await press(value, o);
      if (action === 'fill') {
        const clearFirst = o.clearFirst !== false;
        const forceSensitive = Boolean(o.sensitive || o.redact);
        const fillResult = await call(
          w,
          m.id,
          async function (
            this: HTMLElement,
            v: string,
            shouldClear: boolean,
            forceRedact: boolean,
          ) {
            const flushAsync = async () => {
              await Promise.resolve();
              await new Promise((r) => setTimeout(r, 0));
            };
            const ac = (this.getAttribute('autocomplete') || '').toLowerCase();
            const sensitive =
              forceRedact ||
              (this instanceof HTMLInputElement && this.type.toLowerCase() === 'password') ||
              /\b(current-password|new-password|one-time-code|cc-number|cc-csc)\b/.test(ac);
            const report = (expected: string, actual: string) => {
              const matched = actual === expected;
              return sensitive
                ? {
                    matched,
                    sensitive: true,
                    expectedLength: expected.length,
                    actualLength: actual.length,
                  }
                : { matched, sensitive: false, expected, actual };
            };
            const setNativeValue = (el: HTMLInputElement | HTMLTextAreaElement, next: string) => {
              const proto =
                el instanceof HTMLTextAreaElement
                  ? HTMLTextAreaElement.prototype
                  : HTMLInputElement.prototype;
              const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
              if (setter) setter.call(el, next);
              else el.value = next;
            };
            if (this.isContentEditable) {
              let expected = v;
              if (shouldClear) {
                this.textContent = v;
              } else {
                const prev = this.textContent ?? '';
                const sel = window.getSelection();
                if (sel && sel.rangeCount > 0 && this.contains(sel.anchorNode)) {
                  const range = sel.getRangeAt(0);
                  range.deleteContents();
                  const node = document.createTextNode(v);
                  range.insertNode(node);
                  range.setStartAfter(node);
                  range.collapse(true);
                  sel.removeAllRanges();
                  sel.addRange(range);
                  expected = this.textContent ?? '';
                } else {
                  expected = prev + v;
                  this.textContent = expected;
                }
              }
              this.dispatchEvent(
                new InputEvent('input', { bubbles: true, data: v, inputType: 'insertText' }),
              );
              this.dispatchEvent(new Event('change', { bubbles: true }));
              await flushAsync();
              return report(expected, this.textContent ?? '');
            }
            const input = this as HTMLInputElement | HTMLTextAreaElement;
            let nextValue = v;
            if (!shouldClear) {
              const cur = input.value ?? '';
              const start =
                typeof input.selectionStart === 'number' ? input.selectionStart : cur.length;
              const end =
                typeof input.selectionEnd === 'number' ? input.selectionEnd : cur.length;
              nextValue = cur.slice(0, start) + v + cur.slice(end);
              setNativeValue(input, nextValue);
              try {
                const caret = start + v.length;
                input.setSelectionRange(caret, caret);
              } catch {
                // Some input types (e.g., email/number) disallow setSelectionRange.
              }
            } else {
              setNativeValue(input, nextValue);
            }
            input.dispatchEvent(
              new InputEvent('input', { bubbles: true, data: v, inputType: 'insertText' }),
            );
            input.dispatchEvent(new Event('change', { bubbles: true }));
            await flushAsync();
            const proto =
              input instanceof HTMLTextAreaElement
                ? HTMLTextAreaElement.prototype
                : HTMLInputElement.prototype;
            const getter = Object.getOwnPropertyDescriptor(proto, 'value')?.get;
            const actual = getter ? getter.call(input) : input.value;
            return report(nextValue, actual);
          },
          value,
          clearFirst,
          forceSensitive,
        );
        if (o.verify !== false && fillResult && !fillResult.matched) {
          if (fillResult.sensitive) {
            throw Object.assign(
              new Error(
                `fill verification failed for sensitive input (expected length ${fillResult.expectedLength}, got length ${fillResult.actualLength})`,
              ),
              {
                code: 'MOVE_FILL_VERIFICATION_FAILED',
                sensitive: true,
                expectedLength: fillResult.expectedLength,
                actualLength: fillResult.actualLength,
              },
            );
          }
          throw Object.assign(
            new Error(
              `fill verification failed: expected ${JSON.stringify(fillResult.expected)}, got ${JSON.stringify(fillResult.actual)}`,
            ),
            {
              code: 'MOVE_FILL_VERIFICATION_FAILED',
              expected: fillResult.expected,
              actual: fillResult.actual,
            },
          );
        }
      }
      if (action === 'selectOption') {
        await call(
          w,
          m.id,
          function (this: HTMLSelectElement, v: any) {
            if (!(this instanceof HTMLSelectElement)) throw Error('Expected select');
            if (v === null || (Array.isArray(v) && v.length === 0)) {
              for (const opt of this.options) opt.selected = false;
              this.dispatchEvent(new Event('input', { bubbles: true }));
              this.dispatchEvent(new Event('change', { bubbles: true }));
              return [];
            }
            const wanted = Array.isArray(v) ? v : [v];
            const options = [...this.options];
            const choices = wanted.map((item) => {
              if (typeof item === 'string') {
                return (
                  options.find((opt) => opt.value === item) ??
                  options.find((opt) => opt.label === item || opt.text.trim() === item)
                );
              }
              return options.find(
                (opt) =>
                  (item.value !== undefined && opt.value === item.value) ||
                  (item.label !== undefined &&
                    (opt.label === item.label || opt.text.trim() === item.label)) ||
                  (item.index !== undefined && opt.index === item.index),
              );
            });
            if (choices.includes(undefined) || (!this.multiple && choices.length > 1))
              throw Error('Invalid option');
            for (const opt of options) opt.selected = choices.includes(opt);
            this.dispatchEvent(new Event('input', { bubbles: true }));
            this.dispatchEvent(new Event('change', { bubbles: true }));
            return choices.map((opt) => opt!.value);
          },
          value,
        );
      }
    } finally {
      await release(w, m.id);
    }
  }
  return {
    mouse,
    keyboard,
    act: (action: string, selector: string, value?: any, o: Data = {}) =>
      perform(() => act(action, selector, value, o)),
  };
}
