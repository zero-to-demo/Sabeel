/**
 * Metro transformer for the Figma SVG assets.
 * - SVGs import as React components (react-native-svg-transformer, SVGO off so the
 *   exported art stays exactly as Figma made it).
 * - Icons in src/assets/icons are drawn in one colour, which becomes `currentColor`
 *   so <Icon color=...> can tint them.
 * - SVGR drops <filter> (blurs), so SVGs that use one render through SvgXml instead,
 *   which supports feGaussianBlur and friends.
 */
const { transform } = require('@svgr/core');
// Expo's own Babel transformer (nested under expo/node_modules, so ask Expo for its path).
const upstream = require(require('expo/metro-config').getDefaultConfig(__dirname).transformer.babelTransformerPath);
const ICON_DIR = /(^|[\\/])src[\\/]assets[\\/]icons[\\/]/;

module.exports.transform = async ({ src, filename, ...rest }) => {
  if (!filename.endsWith('.svg')) return upstream.transform({ src, filename, ...rest });
  let svg = src.replace(/\sstyle="[^"]*"/, '');
  if (ICON_DIR.test(filename)) {
    svg = svg.replace(/(stroke|fill)="(#[0-9A-Fa-f]{3,8}|white|black)"/g, '$1="currentColor"');
  }
  if (svg.includes('<filter')) {
    const code =
      "import * as React from 'react';\nimport { SvgXml } from 'react-native-svg';\n" +
      `const xml = ${JSON.stringify(svg)};\n` +
      'export default function SvgComponent(props) { return React.createElement(SvgXml, { xml, ...props }); }\n';
    return upstream.transform({ src: code, filename, ...rest });
  }
  const code = await transform(svg, { native: true, svgo: false, plugins: ['@svgr/plugin-jsx'] }, { filePath: filename });
  return upstream.transform({ src: code, filename, ...rest });
};

// Metro caches transformed files; include this file in the key so edits here take effect.
const crypto = require('crypto');
const fs = require('fs');
const own = crypto.createHash('md5').update(fs.readFileSync(__filename)).digest('hex');
module.exports.getCacheKey = () => `${upstream.getCacheKey ? upstream.getCacheKey() : ''}-${own}`;
