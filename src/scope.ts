import { applyColor } from './colors.js';
import { bold } from './colors.js';

/**
 * Format scope labels into a prefix string like `[scope1] [scope2]`.
 */
export function formatScope(scopes: string[]): string {
  if (scopes.length === 0) return '';
  return scopes.map(s => applyColor('grey', `[${bold(s)}]`)).join(' ');
}
