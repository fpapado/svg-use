import { url as themedUrl } from './arrow.svg' with { type: 'svg-use' };
import { url as noThemeUrl } from './arrow.svg' with {
  type: 'svg-use',
  theme: 'none',
};
import plainUrl from './arrow.svg';

export const lazy = () => import('./arrow.svg', { with: { type: 'svg-use' } });

export { themedUrl, noThemeUrl, plainUrl };
