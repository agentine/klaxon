/**
 * Inline ANSI color support — zero dependencies.
 * Respects NO_COLOR, FORCE_COLOR, and CI environment variables.
 */

const ESC = '\x1b[';

function isColorSupported(): boolean {
  if (typeof process === 'undefined') return false;
  const env = process.env;
  if (env['NO_COLOR'] !== undefined) return false;
  if (env['FORCE_COLOR'] !== undefined && env['FORCE_COLOR'] !== '0') return true;
  if (!process.stdout || !('isTTY' in process.stdout)) return false;
  if (process.stdout.isTTY) return true;
  if (env['CI'] !== undefined) return true;
  return false;
}

let _enabled: boolean | undefined;

export function colorsEnabled(): boolean {
  if (_enabled === undefined) _enabled = isColorSupported();
  return _enabled;
}

export function setColorsEnabled(value: boolean): void {
  _enabled = value;
}

function wrap(open: string, close: string): (s: string) => string {
  return (s: string) => colorsEnabled() ? `${ESC}${open}m${s}${ESC}${close}m` : s;
}

// Modifiers
export const bold = wrap('1', '22');
export const dim = wrap('2', '22');
export const italic = wrap('3', '23');
export const underline = wrap('4', '24');
export const inverse = wrap('7', '27');
export const strikethrough = wrap('9', '29');

// Foreground colors
export const black = wrap('30', '39');
export const red = wrap('31', '39');
export const green = wrap('32', '39');
export const yellow = wrap('33', '39');
export const blue = wrap('34', '39');
export const magenta = wrap('35', '39');
export const cyan = wrap('36', '39');
export const white = wrap('37', '39');
export const grey = wrap('90', '39');
export const gray = grey;

// Bright foreground colors
export const redBright = wrap('91', '39');
export const greenBright = wrap('92', '39');
export const yellowBright = wrap('93', '39');
export const blueBright = wrap('94', '39');
export const magentaBright = wrap('95', '39');
export const cyanBright = wrap('96', '39');
export const whiteBright = wrap('97', '39');

// Background colors
export const bgRed = wrap('41', '49');
export const bgGreen = wrap('42', '49');
export const bgYellow = wrap('43', '49');
export const bgBlue = wrap('44', '49');
export const bgMagenta = wrap('45', '49');
export const bgCyan = wrap('46', '49');

/**
 * Map color name strings to color functions.
 */
const COLOR_MAP: Record<string, (s: string) => string> = {
  black, red, green, yellow, blue, magenta, cyan, white, grey, gray,
  redBright, greenBright, yellowBright, blueBright, magentaBright, cyanBright, whiteBright,
};

/**
 * Apply a named color to a string.
 */
export function applyColor(colorName: string, text: string): string {
  const fn = COLOR_MAP[colorName];
  return fn ? fn(text) : text;
}
