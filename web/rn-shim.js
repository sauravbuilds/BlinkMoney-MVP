/*
 * Minimal React Native -> DOM compatibility layer.
 * Lets the unmodified App.js render in a browser inside the phone frame.
 * Exposes: window.RN, window.ExpoLG, window.RNSvg
 */
(function () {
  const React = window.React;
  const ReactDOM = window.ReactDOM;
  const h = React.createElement;
  const { useState, useEffect, useRef, useLayoutEffect } = React;

  /* ---------- style translation ---------- */

  const UNITLESS = new Set(['flex', 'flexGrow', 'flexShrink', 'opacity', 'fontWeight', 'zIndex', 'aspectRatio']);

  function flatten(style) {
    if (!style) return {};
    if (Array.isArray(style)) return style.reduce((acc, s) => Object.assign(acc, flatten(s)), {});
    return style;
  }

  function px(v) {
    return typeof v === 'number' ? v + 'px' : v;
  }

  function withAlpha(color, alpha) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color || '');
    if (!m) return color;
    let hex = m[1];
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const n = parseInt(hex, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function toCss(style) {
    const s = flatten(style);
    const o = {};
    const shadow = {};
    for (const k in s) {
      const v = s[k];
      if (v == null || v === false) continue;
      switch (k) {
        case 'paddingHorizontal': o.paddingLeft = o.paddingRight = px(v); break;
        case 'paddingVertical': o.paddingTop = o.paddingBottom = px(v); break;
        case 'marginHorizontal': o.marginLeft = o.marginRight = px(v); break;
        case 'marginVertical': o.marginTop = o.marginBottom = px(v); break;
        case 'flex':
          if (v > 0) { o.flexGrow = v; o.flexShrink = 1; o.flexBasis = '0%'; }
          else { o.flexGrow = 0; o.flexShrink = v === 0 ? 0 : 1; }
          break;
        case 'fontVariant': if (v.indexOf('tabular-nums') >= 0) o.fontVariantNumeric = 'tabular-nums'; break;
        case 'textDecorationLine': o.textDecoration = v; break;
        case 'resizeMode': case 'tintColor': case 'elevation': break;
        case 'shadowColor': case 'shadowOpacity': case 'shadowRadius': case 'shadowOffset': shadow[k] = v; break;
        case 'transform':
          o.transform = v.map((t) => {
            const name = Object.keys(t)[0];
            const val = t[name];
            return `${name}(${typeof val === 'number' && name.indexOf('translate') === 0 ? val + 'px' : val})`;
          }).join(' ');
          break;
        default:
          o[k] = typeof v === 'number' && !UNITLESS.has(k) ? v + 'px' : v;
      }
    }
    if (shadow.shadowColor) {
      const off = shadow.shadowOffset || { width: 0, height: 2 };
      o.boxShadow = `${off.width}px ${off.height}px ${(shadow.shadowRadius || 4)}px ${withAlpha(shadow.shadowColor, shadow.shadowOpacity == null ? 1 : shadow.shadowOpacity)}`;
    }
    return o;
  }

  const BASE_VIEW = {
    display: 'flex', flexDirection: 'column', position: 'relative', boxSizing: 'border-box',
    alignItems: 'stretch', alignContent: 'flex-start', flexShrink: 0, minWidth: 0, minHeight: 0,
    borderStyle: 'solid', borderWidth: 0,
  };

  const StyleSheet = { create: (s) => s, flatten, absoluteFill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } };

  /* ---------- layout hook ---------- */

  function useLayout(ref, onLayout) {
    useLayoutEffect(() => {
      if (!onLayout || !ref.current) return undefined;
      const el = ref.current;
      const fire = () => onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: el.offsetWidth, height: el.offsetHeight } } });
      fire();
      const ro = new ResizeObserver(fire);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
  }

  /* ---------- core components ---------- */

  const View = React.forwardRef(function View({ style, children, onLayout }, fwd) {
    const own = useRef(null);
    const ref = fwd || own;
    useLayout(ref, onLayout);
    return h('div', { ref, style: Object.assign({}, BASE_VIEW, toCss(style)) }, children);
  });

  function Text({ style, children }) {
    return h('span', {
      style: Object.assign({ color: '#000', fontSize: '14px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', margin: 0 }, toCss(style)),
    }, children);
  }

  function Image({ source, style }) {
    const css = toCss(style);
    const flat = flatten(style);
    if (flat.tintColor) {
      const mask = `url("${source}")`;
      return h('div', {
        style: Object.assign({ flexShrink: 0 }, css, {
          backgroundColor: flat.tintColor, WebkitMaskImage: mask, maskImage: mask,
          WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center', maskPosition: 'center',
        }),
      });
    }
    return h('img', { src: source, draggable: false, style: Object.assign({ flexShrink: 0, objectFit: flat.resizeMode || 'cover', display: 'block' }, css) });
  }

  function TouchableOpacity({ style, onPress, disabled, activeOpacity = 0.2, children }) {
    const [pressed, setPressed] = useState(false);
    const css = toCss(style);
    const live = !!onPress && !disabled;
    const baseOpacity = css.opacity == null ? 1 : css.opacity;
    return h('div', {
      role: 'button',
      style: Object.assign({}, BASE_VIEW, css, {
        cursor: live ? 'pointer' : 'default',
        opacity: pressed && !disabled ? activeOpacity : baseOpacity,
        transition: 'opacity .12s',
      }),
      onPointerDown: () => setPressed(true),
      onPointerUp: () => setPressed(false),
      onPointerLeave: () => setPressed(false),
      onPointerCancel: () => setPressed(false),
      onClick: (e) => {
        if (!live) return;
        e.stopPropagation();
        onPress(e);
      },
    }, children);
  }

  function Pressable({ style, onPress, onTouchMove, onLayout, children }) {
    const ref = useRef(null);
    const down = useRef(false);
    useLayout(ref, onLayout);
    const loc = (e) => {
      const el = ref.current;
      const r = el.getBoundingClientRect();
      const scale = r.width / (el.offsetWidth || 1) || 1;
      return { nativeEvent: { locationX: (e.clientX - r.left) / scale, locationY: (e.clientY - r.top) / scale } };
    };
    const draggable = !!onTouchMove;
    return h('div', {
      ref,
      style: Object.assign({}, BASE_VIEW, toCss(style), { cursor: onPress ? 'pointer' : 'default' }, draggable ? { touchAction: 'none' } : null),
      onPointerDown: (e) => {
        if (!draggable) return;
        e.stopPropagation(); // keep the parent ScrollView from starting a drag-scroll
        down.current = true;
        try { ref.current.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      },
      onPointerMove: (e) => { if (draggable && down.current) onTouchMove(loc(e)); },
      onPointerUp: () => { down.current = false; },
      onPointerCancel: () => { down.current = false; },
      onClick: (e) => { if (onPress) onPress(loc(e)); },
    }, children);
  }

  function ScrollView({ style, contentContainerStyle, children }) {
    const ref = useRef(null);
    const moved = useRef(false);
    const onPointerDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const el = ref.current;
      const startY = e.clientY;
      const startTop = el.scrollTop;
      moved.current = false;
      const move = (ev) => {
        const dy = (ev.clientY - startY) / (window.__phoneScale || 1);
        if (Math.abs(dy) > 4) moved.current = true;
        if (moved.current) el.scrollTop = startTop - dy;
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    };
    return h('div', {
      ref,
      className: 'rn-scroll',
      style: Object.assign({}, BASE_VIEW, { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', overflowY: 'auto', overflowX: 'hidden' }, toCss(style)),
      onPointerDown,
      onClickCapture: (e) => {
        if (moved.current) { e.stopPropagation(); e.preventDefault(); moved.current = false; }
      },
    }, h('div', { style: Object.assign({}, BASE_VIEW, toCss(contentContainerStyle)) }, children));
  }

  function TextInput({ value, onChangeText, placeholder, placeholderTextColor, keyboardType, style }) {
    const numeric = keyboardType && /number|numeric|phone/.test(keyboardType);
    return h('input', {
      className: 'rn-input',
      value: value == null ? '' : value,
      placeholder,
      inputMode: numeric ? 'numeric' : undefined,
      onChange: (e) => onChangeText && onChangeText(e.target.value),
      style: Object.assign({
        boxSizing: 'border-box', minWidth: 0, border: '0 solid transparent', background: 'transparent',
        padding: 0, margin: 0, outline: 'none', fontFamily: 'inherit', flexShrink: 0,
      }, toCss(style), { '--ph': placeholderTextColor || '#999' }),
    });
  }

  function Switch({ value, onValueChange, trackColor = {}, thumbColor = '#fff' }) {
    return h('div', {
      role: 'switch', 'aria-checked': !!value,
      onClick: (e) => { e.stopPropagation(); onValueChange && onValueChange(!value); },
      style: {
        width: 42, height: 22, borderRadius: 11, position: 'relative', cursor: 'pointer', flexShrink: 0,
        background: value ? trackColor.true : trackColor.false, transition: 'background .15s',
      },
    }, h('div', {
      style: {
        position: 'absolute', top: -1, left: value ? 21 : -1, width: 24, height: 24, borderRadius: 12,
        background: thumbColor, boxShadow: '0 1px 3px rgba(0,0,0,.3)', transition: 'left .15s',
      },
    }));
  }

  function Modal({ visible, children }) {
    if (!visible) return null;
    const root = document.getElementById('modal-root') || document.body;
    return ReactDOM.createPortal(h('div', {
      style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', zIndex: 50, animation: 'rnfade .2s ease' },
    }, children), root);
  }

  /* ---------- Animated ---------- */

  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t;
    const Y = (t) => ((ay * t + by) * t + cy) * t;
    return (x) => {
      let lo = 0, hi = 1, t = x;
      for (let i = 0; i < 24; i++) {
        t = (lo + hi) / 2;
        if (X(t) < x) lo = t; else hi = t;
      }
      return Y(t);
    };
  }

  const Easing = {
    linear: (t) => t,
    ease: bezier(0.42, 0, 1, 1),
    inOut: (f) => (t) => (t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2),
  };

  class Value {
    constructor(v) { this._v = v; this._l = new Set(); }
    setValue(v) { this._v = v; this._l.forEach((f) => f(v)); }
    __get() { return this._v; }
    addListener(f) { this._l.add(f); return () => this._l.delete(f); }
    interpolate(cfg) { return new Interpolation(this, cfg); }
  }

  class Interpolation {
    constructor(parent, cfg) { this.parent = parent; this.cfg = cfg; }
    addListener(f) { return this.parent.addListener(f); }
    __get() {
      const { inputRange: inp, outputRange: out } = this.cfg;
      const v = this.parent.__get();
      let i = 1;
      while (i < inp.length - 1 && v > inp[i]) i++;
      const t = Math.max(0, Math.min(1, (v - inp[i - 1]) / (inp[i] - inp[i - 1] || 1)));
      const a = out[i - 1], b = out[i];
      if (typeof a === 'string') {
        const unit = a.replace(/^-?[\d.]+/, '');
        return (parseFloat(a) + (parseFloat(b) - parseFloat(a)) * t) + unit;
      }
      return a + (b - a) * t;
    }
  }

  function timing(value, { toValue, duration = 500, easing = Easing.ease }) {
    let raf = 0;
    return {
      start(cb) {
        const from = value.__get();
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          value.setValue(from + (toValue - from) * easing(p));
          if (p < 1) raf = requestAnimationFrame(step);
          else cb && cb({ finished: true });
        };
        raf = requestAnimationFrame(step);
      },
      stop() { cancelAnimationFrame(raf); },
    };
  }

  function sequence(anims) {
    let stopped = false, cur = null;
    return {
      start(cb) {
        stopped = false;
        let i = 0;
        const next = () => {
          if (stopped) return;
          if (i >= anims.length) { cb && cb({ finished: true }); return; }
          cur = anims[i++];
          cur.start(next);
        };
        next();
      },
      stop() { stopped = true; cur && cur.stop(); },
    };
  }

  function loop(anim) {
    let stopped = false;
    return {
      start() {
        stopped = false;
        const run = () => { if (!stopped) anim.start(run); };
        run();
      },
      stop() { stopped = true; anim.stop(); },
    };
  }

  function AnimatedView({ style, children, ...rest }) {
    const [, force] = useState(0);
    const flat = flatten(style);
    const watched = [];
    (flat.transform || []).forEach((t) => {
      const val = t[Object.keys(t)[0]];
      if (val && typeof val === 'object') watched.push(val);
    });
    useEffect(() => {
      const offs = watched.map((w) => w.addListener(() => force((n) => n + 1)));
      return () => offs.forEach((off) => off());
    }, []);
    const resolved = Object.assign({}, flat);
    if (flat.transform) {
      resolved.transform = flat.transform.map((t) => {
        const name = Object.keys(t)[0];
        const val = t[name];
        return { [name]: val && typeof val === 'object' ? val.__get() : val };
      });
    }
    return h(View, Object.assign({}, rest, { style: resolved }), children);
  }

  const Animated = { Value, timing, sequence, loop, View: AnimatedView };

  /* ---------- platform / system ---------- */

  const Platform = { OS: 'android', select: (o) => (o.android !== undefined ? o.android : o.default) };

  const StatusBar = () => null;
  StatusBar.currentHeight = window.__FULL ? 0 : 32;

  const Linking = { openURL: (url) => { window.open(url, '_blank', 'noopener'); return Promise.resolve(); } };

  const BackHandler = (() => {
    const handlers = [];
    return {
      addEventListener(_name, fn) {
        handlers.push(fn);
        return { remove() { const i = handlers.indexOf(fn); if (i >= 0) handlers.splice(i, 1); } };
      },
      press() {
        for (let i = handlers.length - 1; i >= 0; i--) if (handlers[i]()) return true;
        return false;
      },
    };
  })();

  const Share = {
    share({ message }) {
      const root = document.getElementById('share-root');
      if (!root) return Promise.resolve({ action: 'dismissedAction' });
      root.innerHTML = '';
      const sheet = document.createElement('div');
      sheet.className = 'share-shade';
      sheet.innerHTML =
        '<div class="share-sheet"><div class="share-title">Share</div><div class="share-msg"></div>' +
        '<div class="share-row"><button data-a="wa">WhatsApp</button><button data-a="copy">Copy</button><button data-a="close">Close</button></div></div>';
      sheet.querySelector('.share-msg').textContent = message;
      const close = () => { root.innerHTML = ''; };
      sheet.addEventListener('click', (e) => {
        const a = e.target.getAttribute && e.target.getAttribute('data-a');
        if (a === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(message), '_blank', 'noopener');
        else if (a === 'copy') {
          try { navigator.clipboard.writeText(message); } catch (_) { /* ignore */ }
          e.target.textContent = 'Copied!';
          return;
        }
        if (a === 'close' || a === 'wa' || e.target === sheet) close();
      });
      root.appendChild(sheet);
      return Promise.resolve({ action: 'sharedAction' });
    },
  };

  /* ---------- expo-linear-gradient ---------- */

  function LinearGradient({ colors, style, start, end, children }) {
    const s = start || { x: 0.5, y: 0 };
    const e = end || { x: 0.5, y: 1 };
    const angle = Math.round((Math.atan2(e.x - s.x, -(e.y - s.y)) * 180) / Math.PI);
    return h('div', {
      style: Object.assign({}, BASE_VIEW, toCss(style), { background: `linear-gradient(${angle}deg, ${colors.join(', ')})` }),
    }, children);
  }

  /* ---------- react-native-svg ---------- */

  const svgEl = (tag) => ({ children, ...p }) => h(tag, p, children);
  const RNSvg = {
    Svg: ({ children, ...p }) => h('svg', Object.assign({ style: { display: 'block', flexShrink: 0 } }, p), children),
    Circle: ({ rotation, origin, ...p }) => h('circle', Object.assign({}, p, rotation != null
      ? { transform: `rotate(${rotation} ${String(origin).replace(',', ' ')})` } : null)),
    Defs: svgEl('defs'),
    LinearGradient: svgEl('linearGradient'),
    Path: svgEl('path'),
    Polyline: svgEl('polyline'),
    Stop: svgEl('stop'),
  };

  window.RN = {
    Animated, BackHandler, Easing, Platform, Image, Linking, Modal, Pressable, SafeAreaView: View,
    ScrollView, Share, StatusBar, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View,
  };
  window.ExpoLG = { LinearGradient };
  window.RNSvg = RNSvg;
})();
