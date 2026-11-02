// Builds BlinkMoney-Phone.html from App.js (unmodified) + the RN shim + the phone-frame template.
// Usage: node web/build.js
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');

let app = read('App.js');

// Inline the icon assets as data URIs.
app = app.replace(/require\('\.\/assets\/icons\/([a-z]+\.png)'\)/g, (_m, file) => {
  const b64 = fs.readFileSync(path.join(root, 'assets', 'icons', file)).toString('base64');
  return JSON.stringify(`data:image/png;base64,${b64}`);
});

// Drop ES imports; the shim provides the same names as globals.
app = app.replace(/^import[\s\S]*?from\s+'[^']+';\s*$/gm, '');
app = app.replace('export default function App()', 'function App()');

const header = `
const { useEffect, useMemo, useRef, useState } = React;
const { Animated, BackHandler, Easing, Platform, Image, Linking, Modal, Pressable, SafeAreaView, ScrollView, Share,
  StatusBar, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } = window.RN;
const { LinearGradient } = window.ExpoLG;
const Svg = window.RNSvg.Svg, Circle = window.RNSvg.Circle, Defs = window.RNSvg.Defs,
  SvgGradient = window.RNSvg.LinearGradient, Path = window.RNSvg.Path, Polyline = window.RNSvg.Polyline, Stop = window.RNSvg.Stop;
`;

const wrapped = `window.__App = (function () {${header}\n${app}\nreturn App;\n})();`;

const compiled = babel.transformSync(wrapped, {
  babelrc: false,
  configFile: false,
  presets: [[require.resolve('@babel/preset-react'), { runtime: 'classic' }]],
  compact: false,
}).code;

const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const shim = read('web', 'rn-shim.js');
const template = read('web', 'template.html');

const out = template
  .replace('/*__SHIM__*/', () => safe(shim))
  .replace('/*__APP__*/', () => safe(compiled));

const target = path.join(root, 'BlinkMoney-Phone.html');
fs.writeFileSync(target, out);
console.log(`Wrote ${path.relative(root, target)} (${(out.length / 1024).toFixed(0)} KB)`);
