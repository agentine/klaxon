import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { SignaleConfig, LogType } from './types.js';

export interface FileConfig {
  displayBadge?: boolean;
  displayTimestamp?: boolean;
  displayLabel?: boolean;
  displayScope?: boolean;
  displayFilename?: boolean;
  displayDate?: boolean;
  underlineLabel?: boolean;
  underlineMessage?: boolean;
  underlinePrefix?: boolean;
  underlineSuffix?: boolean;
  uppercaseLabel?: boolean;
  secrets?: number[];
  types?: Record<string, Partial<LogType>>;
}

/**
 * Load signale config from package.json "signale" key or signale.config.js.
 * Returns undefined if no config found.
 */
export function loadFileConfig(cwd?: string): FileConfig | undefined {
  const dir = cwd ?? process.cwd();

  // Try package.json "signale" key
  try {
    const pkgPath = resolve(dir, 'package.json');
    const pkgRaw = readFileSync(pkgPath, 'utf8');
    const pkg = JSON.parse(pkgRaw) as Record<string, unknown>;
    if (pkg['signale'] && typeof pkg['signale'] === 'object') {
      return pkg['signale'] as FileConfig;
    }
  } catch {
    // No package.json or parse error — continue
  }

  return undefined;
}

/**
 * Merge file config into a SignaleConfig object.
 */
export function mergeConfig(base: SignaleConfig, file: FileConfig): SignaleConfig {
  return {
    ...base,
    ...Object.fromEntries(
      Object.entries(file).filter(([k]) =>
        k.startsWith('display') || k.startsWith('underline') || k === 'uppercaseLabel'
      )
    ),
  };
}
