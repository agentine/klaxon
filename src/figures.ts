/**
 * Inline unicode figures/symbols — zero dependencies.
 * Falls back to ASCII on Windows cmd.exe when unicode is unsupported.
 */

const isUnicodeSupported =
  process.platform !== 'win32' || Boolean(process.env['WT_SESSION']);

interface FigureSet {
  tick: string;
  cross: string;
  star: string;
  square: string;
  squareSmall: string;
  circle: string;
  circleFilled: string;
  bullet: string;
  ellipsis: string;
  pointer: string;
  info: string;
  warning: string;
  heart: string;
  arrowRight: string;
  arrowLeft: string;
  arrowUp: string;
  arrowDown: string;
  radioOn: string;
  radioOff: string;
  play: string;
  pause: string;
}

const unicodeFigures: FigureSet = {
  tick: '✔',
  cross: '✖',
  star: '★',
  square: '▇',
  squareSmall: '◼',
  circle: '◯',
  circleFilled: '◉',
  bullet: '●',
  ellipsis: '…',
  pointer: '❯',
  info: 'ℹ',
  warning: '⚠',
  heart: '♥',
  arrowRight: '→',
  arrowLeft: '←',
  arrowUp: '↑',
  arrowDown: '↓',
  radioOn: '◉',
  radioOff: '◯',
  play: '▶',
  pause: '⏸',
};

const asciiFigures: FigureSet = {
  tick: '√',
  cross: '×',
  star: '*',
  square: '█',
  squareSmall: '■',
  circle: '( )',
  circleFilled: '(*)',
  bullet: '*',
  ellipsis: '...',
  pointer: '>',
  info: 'i',
  warning: '!',
  heart: '<3',
  arrowRight: '->',
  arrowLeft: '<-',
  arrowUp: '^',
  arrowDown: 'v',
  radioOn: '(*)',
  radioOff: '( )',
  play: '>',
  pause: '||',
};

export const figures: FigureSet = isUnicodeSupported ? unicodeFigures : asciiFigures;
