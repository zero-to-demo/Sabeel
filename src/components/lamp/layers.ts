/**
 * Noor's layers, exported one by one from the Figma Lamp component (node 22:650).
 * Each layer sits where Figma puts it in the 160×200 lamp frame: [left, top, width, height].
 * Width and height are the SVG's own size, so nothing is stretched.
 */
import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import base0 from '../../assets/lamp/base0.svg';
import baseGold from '../../assets/lamp/baseGold.svg';
import baseLit from '../../assets/lamp/baseLit.svg';
import bodyFrame0 from '../../assets/lamp/bodyFrame0.svg';
import bodyFrameGold from '../../assets/lamp/bodyFrameGold.svg';
import bodyFrameLit from '../../assets/lamp/bodyFrameLit.svg';
import cap0 from '../../assets/lamp/cap0.svg';
import capGold from '../../assets/lamp/capGold.svg';
import capLit from '../../assets/lamp/capLit.svg';
import faceBlush from '../../assets/lamp/faceBlush.svg';
import faceCalm from '../../assets/lamp/faceCalm.svg';
import faceGlowing from '../../assets/lamp/faceGlowing.svg';
import faceHappy from '../../assets/lamp/faceHappy.svg';
import faceRadiant from '../../assets/lamp/faceRadiant.svg';
import faceSleep from '../../assets/lamp/faceSleep.svg';
import faceWaking from '../../assets/lamp/faceWaking.svg';
import finial0 from '../../assets/lamp/finial0.svg';
import finialLit from '../../assets/lamp/finialLit.svg';
import glass0 from '../../assets/lamp/glass0.svg';
import glass20 from '../../assets/lamp/glass20.svg';
import glass40 from '../../assets/lamp/glass40.svg';
import glass60 from '../../assets/lamp/glass60.svg';
import glass80 from '../../assets/lamp/glass80.svg';
import glass100 from '../../assets/lamp/glass100.svg';
import glow20 from '../../assets/lamp/glow20.svg';
import glow40 from '../../assets/lamp/glow40.svg';
import glow60 from '../../assets/lamp/glow60.svg';
import glow80 from '../../assets/lamp/glow80.svg';
import glow100 from '../../assets/lamp/glow100.svg';
import glow20Gold from '../../assets/lamp/glow20Gold.svg';
import glow40Gold from '../../assets/lamp/glow40Gold.svg';
import glow60Gold from '../../assets/lamp/glow60Gold.svg';
import glow80Gold from '../../assets/lamp/glow80Gold.svg';
import glow100Gold from '../../assets/lamp/glow100Gold.svg';
import goldStar from '../../assets/lamp/goldStar.svg';
import hanger0 from '../../assets/lamp/hanger0.svg';
import hangerGold from '../../assets/lamp/hangerGold.svg';
import hangerLit from '../../assets/lamp/hangerLit.svg';
import highlight0 from '../../assets/lamp/highlight0.svg';
import highlightLit from '../../assets/lamp/highlightLit.svg';
import rimBottom0 from '../../assets/lamp/rimBottom0.svg';
import rimBottomGold from '../../assets/lamp/rimBottomGold.svg';
import rimBottomLit from '../../assets/lamp/rimBottomLit.svg';
import rimTop0 from '../../assets/lamp/rimTop0.svg';
import rimTopGold from '../../assets/lamp/rimTopGold.svg';
import rimTopLit from '../../assets/lamp/rimTopLit.svg';
import ring0 from '../../assets/lamp/ring0.svg';
import ringGold from '../../assets/lamp/ringGold.svg';
import ringLit from '../../assets/lamp/ringLit.svg';
import shine20 from '../../assets/lamp/shine20.svg';
import shine40 from '../../assets/lamp/shine40.svg';
import shine60 from '../../assets/lamp/shine60.svg';
import shine80 from '../../assets/lamp/shine80.svg';
import shine100 from '../../assets/lamp/shine100.svg';
import sparkles100 from '../../assets/lamp/sparkles100.svg';
import sparklesGold from '../../assets/lamp/sparklesGold.svg';
import type { LampBrightness } from '../../types/prayer';

export type Box = [left: number, top: number, width: number, height: number];
export interface Layer {
  name: string;
  Art: FC<SvgProps>;
  box: Box;
  face?: boolean;
}

export const LAMP_W = 160;
export const LAMP_H = 200;

const B = {
  glow: [0, 2, 160, 196],
  sparkles: [18, 44, 127, 102],
  hanger: [78.5, -0.5, 3, 11],
  ring: [74, 7, 12, 12],
  finial: [75.6, 18.5, 8.398, 12],
  goldStar: [71, 14, 18, 18],
  cap: [50, 30, 60, 23],
  bodyFrame: [45, 57, 70, 88],
  glass: [51, 62, 58, 78],
  highlight: [56.17, 65.25, 13.584, 20.5],
  rimTop: [43, 50, 74, 12],
  rimBottom: [45, 139, 70, 12],
  base: [60, 151, 40, 10],
  blush: [55, 103.8, 50, 6.4],
} satisfies Record<string, Box>;

const FACES: Record<LampBrightness, Layer> = {
  0: { name: 'face/sleep', Art: faceSleep, box: [60.5, 70.9, 47.6, 42.35], face: true },
  20: { name: 'face/waking', Art: faceWaking, box: [61.5, 96.5, 37, 15.75], face: true },
  40: { name: 'face/calm', Art: faceCalm, box: [64.1, 93.6, 31.8, 18.7], face: true },
  60: { name: 'face/happy', Art: faceHappy, box: [63.9, 92.4, 32.2, 20.5], face: true },
  80: { name: 'face/glowing', Art: faceGlowing, box: [63.7, 92.2, 32.6, 19.3], face: true },
  100: { name: 'face/radiant', Art: faceRadiant, box: [60.4, 94.4, 39.2, 18.85], face: true },
};

const GLASS = { 0: glass0, 20: glass20, 40: glass40, 60: glass60, 80: glass80, 100: glass100 };
const SHINE = { 20: shine20, 40: shine40, 60: shine60, 80: shine80, 100: shine100 };
const GLOW = { 20: glow20, 40: glow40, 60: glow60, 80: glow80, 100: glow100 };
const GLOW_GOLD = { 20: glow20Gold, 40: glow40Gold, 60: glow60Gold, 80: glow80Gold, 100: glow100Gold };

/** The layers for one variant of the Figma component, bottom to top (same order as Figma). */
export function lampLayers(brightness: LampBrightness, gold: boolean, showFace: boolean): Layer[] {
  const lit = brightness > 0;
  const frame = gold && lit ? 'gold' : lit ? 'lit' : 'off';
  const pick = <T,>(off: T, litArt: T, goldArt: T) => (frame === 'gold' ? goldArt : frame === 'lit' ? litArt : off);
  const layers: Layer[] = [];

  if (lit) {
    const b = brightness as Exclude<LampBrightness, 0>;
    layers.push({ name: 'glow', Art: gold ? GLOW_GOLD[b] : GLOW[b], box: B.glow });
  }
  if (gold) layers.push({ name: 'sparkles', Art: sparklesGold, box: B.sparkles });
  else if (brightness === 100) layers.push({ name: 'sparkles', Art: sparkles100, box: B.sparkles });

  layers.push({ name: 'hanger', Art: pick(hanger0, hangerLit, hangerGold), box: B.hanger });
  layers.push({ name: 'ring', Art: pick(ring0, ringLit, ringGold), box: B.ring });
  if (gold) layers.push({ name: 'gold-star', Art: goldStar, box: B.goldStar });
  else layers.push({ name: 'finial', Art: lit ? finialLit : finial0, box: B.finial });
  layers.push({ name: 'cap', Art: pick(cap0, capLit, capGold), box: B.cap });
  layers.push({ name: 'body-frame', Art: pick(bodyFrame0, bodyFrameLit, bodyFrameGold), box: B.bodyFrame });
  layers.push({ name: 'glass', Art: GLASS[brightness], box: B.glass });
  if (lit) layers.push({ name: 'glass-shine', Art: SHINE[brightness as Exclude<LampBrightness, 0>], box: B.glass });
  layers.push({ name: 'highlight', Art: lit ? highlightLit : highlight0, box: B.highlight });
  if (showFace) {
    layers.push(FACES[brightness]);
    if (brightness >= 60) layers.push({ name: 'face/blush', Art: faceBlush, box: B.blush, face: true });
  }
  layers.push({ name: 'rim-top', Art: pick(rimTop0, rimTopLit, rimTopGold), box: B.rimTop });
  layers.push({ name: 'rim-bottom', Art: pick(rimBottom0, rimBottomLit, rimBottomGold), box: B.rimBottom });
  layers.push({ name: 'base', Art: pick(base0, baseLit, baseGold), box: B.base });
  return layers;
}
