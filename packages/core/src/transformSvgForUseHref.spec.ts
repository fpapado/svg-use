import { describe, expect, it } from 'vitest';
import { defaultGetSvgIdAttribute } from './getSvgIdAttribute.js';
import {
  defaultFallbackRootFill,
  getDefaultThemeSubstitutionFunction,
} from './theme/defaultTheme.js';
import {
  type TransformOptions,
  transformSvgForUseHref,
} from './transformSvgForUseHref.js';

const unthemedOptions: TransformOptions = {
  getSvgIdAttribute: defaultGetSvgIdAttribute,
  getThemeSubstitutions: null,
  fallbackRootFill: null,
};

describe('transformSvgForUseHref', () => {
  it('sets the root id and removes root width and height when viewBox is present', () => {
    const input =
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
      '<circle cx="12" cy="12" r="10"/>' +
      '</svg>';

    expect(transformSvgForUseHref(input, unthemedOptions)).toEqual({
      type: 'success',
      data: {
        id: 'use-href-target',
        viewBox: '0 0 24 24',
        content:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" id="use-href-target">' +
          '<circle cx="12" cy="12" r="10"/>' +
          '</svg>',
      },
    });
  });

  it('converts numeric root width and height into a viewBox when viewBox is absent', () => {
    const input =
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="16">' +
      '<rect width="32" height="16"/>' +
      '</svg>';

    expect(transformSvgForUseHref(input, unthemedOptions)).toEqual({
      type: 'success',
      data: {
        id: 'use-href-target',
        viewBox: '0 0 32 16',
        content:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 16" id="use-href-target">' +
          '<rect width="32" height="16"/>' +
          '</svg>',
      },
    });
  });

  describe('nested <svg> elements', () => {
    it('preserves nested <svg> dimensions and viewBox and extracts root data only', () => {
      const input =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<rect width="100" height="100" fill="#f00"/>' +
        '<svg x="10" y="10" width="20" height="20" viewBox="0 0 10 10">' +
        '<circle cx="5" cy="5" r="5" fill="#00f"/>' +
        '</svg>' +
        '</svg>';

      expect(transformSvgForUseHref(input, unthemedOptions)).toEqual({
        type: 'success',
        data: {
          id: 'use-href-target',
          viewBox: '0 0 100 100',
          content:
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" id="use-href-target">' +
            '<rect width="100" height="100" fill="#f00"/>' +
            '<svg x="10" y="10" width="20" height="20" viewBox="0 0 10 10">' +
            '<circle cx="5" cy="5" r="5" fill="#00f"/>' +
            '</svg>' +
            '</svg>',
        },
      });
    });

    it('succeeds when a nested <svg> has neither viewBox nor dimensions', () => {
      const input =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<svg x="10" y="10"><circle cx="5" cy="5" r="5" fill="#00f"/></svg>' +
        '</svg>';

      expect(transformSvgForUseHref(input, unthemedOptions)).toEqual({
        type: 'success',
        data: {
          id: 'use-href-target',
          viewBox: '0 0 100 100',
          content:
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" id="use-href-target">' +
            '<svg x="10" y="10"><circle cx="5" cy="5" r="5" fill="#00f"/></svg>' +
            '</svg>',
        },
      });
    });

    it('preserves existing id and numeric width/height on nested <svg> without converting to viewBox', () => {
      const input =
        '<svg xmlns="http://www.w3.org/2000/svg" id="outer-icon" width="100" height="100">' +
        '<svg id="inner-viewport" x="10" y="10" width="20" height="20">' +
        '<circle cx="10" cy="10" r="10"/>' +
        '</svg>' +
        '</svg>';

      expect(
        transformSvgForUseHref(input, {
          ...unthemedOptions,
          getSvgIdAttribute: ({ existingId }) =>
            existingId ?? 'use-href-target',
        }),
      ).toEqual({
        type: 'success',
        data: {
          id: 'outer-icon',
          viewBox: '0 0 100 100',
          content:
            '<svg xmlns="http://www.w3.org/2000/svg" id="outer-icon" viewBox="0 0 100 100">' +
            '<svg id="inner-viewport" x="10" y="10" width="20" height="20">' +
            '<circle cx="10" cy="10" r="10"/>' +
            '</svg>' +
            '</svg>',
        },
      });
    });

    it('fails when the root <svg> lacks a viewBox even if a nested <svg> has one', () => {
      const input =
        '<svg xmlns="http://www.w3.org/2000/svg">' +
        '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="5"/></svg>' +
        '</svg>';

      expect(transformSvgForUseHref(input, unthemedOptions)).toEqual({
        type: 'failure',
        error:
          'No viewBox attribute was found on the root svg element. A valid viewBox is required for the svg to render consistently before loading.',
      });
    });

    it('applies fallbackRootFill only to the root <svg> when theming an icon with nested <svg>', () => {
      const input =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<svg x="10" y="10" width="20" height="20">' +
        '<circle cx="10" cy="10" r="10"/>' +
        '</svg>' +
        '</svg>';

      expect(
        transformSvgForUseHref(input, {
          getSvgIdAttribute: defaultGetSvgIdAttribute,
          getThemeSubstitutions: getDefaultThemeSubstitutionFunction(),
          fallbackRootFill: defaultFallbackRootFill,
        }),
      ).toEqual({
        type: 'success',
        data: {
          id: 'use-href-target',
          viewBox: '0 0 100 100',
          content:
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" id="use-href-target" fill="var(--svg-use-color-primary, #000)">' +
            '<svg x="10" y="10" width="20" height="20">' +
            '<circle cx="10" cy="10" r="10"/>' +
            '</svg>' +
            '</svg>',
        },
      });
    });
  });
});
