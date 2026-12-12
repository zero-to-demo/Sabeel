/** Figma icon set (frame 7:2). Each icon is one colour, tinted with the `color` prop. */
import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import arrowRight from '../assets/icons/arrowRight.svg';
import ask from '../assets/icons/ask.svg';
import bell from '../assets/icons/bell.svg';
import book from '../assets/icons/book.svg';
import bookmark from '../assets/icons/bookmark.svg';
import calendar from '../assets/icons/calendar.svg';
import check from '../assets/icons/check.svg';
import checkCircle from '../assets/icons/checkCircle.svg';
import chevronDown from '../assets/icons/chevronDown.svg';
import chevronLeft from '../assets/icons/chevronLeft.svg';
import chevronRight from '../assets/icons/chevronRight.svg';
import clock from '../assets/icons/clock.svg';
import compass from '../assets/icons/compass.svg';
import contrast from '../assets/icons/contrast.svg';
import copy from '../assets/icons/copy.svg';
import eyeOff from '../assets/icons/eyeOff.svg';
import globe from '../assets/icons/globe.svg';
import handHeart from '../assets/icons/handHeart.svg';
import heart from '../assets/icons/heart.svg';
import info from '../assets/icons/info.svg';
import languages from '../assets/icons/languages.svg';
import lantern from '../assets/icons/lantern.svg';
import lifebuoy from '../assets/icons/lifebuoy.svg';
import lock from '../assets/icons/lock.svg';
import map from '../assets/icons/map.svg';
import mapPin from '../assets/icons/mapPin.svg';
import mic from '../assets/icons/mic.svg';
import minus from '../assets/icons/minus.svg';
import moon from '../assets/icons/moon.svg';
import moonStar from '../assets/icons/moonStar.svg';
import plus from '../assets/icons/plus.svg';
import refresh from '../assets/icons/refresh.svg';
import scholar from '../assets/icons/scholar.svg';
import search from '../assets/icons/search.svg';
import searchX from '../assets/icons/searchX.svg';
import send from '../assets/icons/send.svg';
import settings from '../assets/icons/settings.svg';
import share from '../assets/icons/share.svg';
import shield from '../assets/icons/shield.svg';
import smile from '../assets/icons/smile.svg';
import sparkle from '../assets/icons/sparkle.svg';
import sun from '../assets/icons/sun.svg';
import sunDim from '../assets/icons/sunDim.svg';
import sunrise from '../assets/icons/sunrise.svg';
import sunset from '../assets/icons/sunset.svg';
import today from '../assets/icons/today.svg';
import trash from '../assets/icons/trash.svg';
import undo from '../assets/icons/undo.svg';
import volume from '../assets/icons/volume.svg';
import xIcon from '../assets/icons/x.svg';

export const ICONS = {
  arrowRight,
  ask,
  bell,
  book,
  bookmark,
  calendar,
  check,
  checkCircle,
  chevronDown,
  chevronLeft,
  chevronRight,
  clock,
  compass,
  contrast,
  copy,
  eyeOff,
  globe,
  handHeart,
  heart,
  info,
  languages,
  lantern,
  lifebuoy,
  lock,
  map,
  mapPin,
  mic,
  minus,
  moon,
  moonStar,
  plus,
  refresh,
  scholar,
  search,
  searchX,
  send,
  settings,
  share,
  shield,
  smile,
  sparkle,
  sun,
  sunDim,
  sunrise,
  sunset,
  today,
  trash,
  undo,
  volume,
  x: xIcon,
} satisfies Record<string, FC<SvgProps>>;

export type IconName = keyof typeof ICONS;
