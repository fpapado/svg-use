import { Component } from './arrow.svg' with { type: 'svg-use' };
import { url } from './arrow.svg?svgUse&noTheme';

export { Component, url };
export const load = () => import('./arrow.svg', { with: { type: 'svg-use' } });
