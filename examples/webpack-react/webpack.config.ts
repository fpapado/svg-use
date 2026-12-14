import type { Configuration } from 'webpack';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import HTMLWebpackPlugin from 'html-webpack-plugin';
import * as path from 'node:path';
import type { LoaderOptions as SvgUseOptions } from '@svg-use/webpack';
import { Config } from '@swc/core';

const swcOptions: Config = {
  jsc: {
    transform: {
      react: {
        runtime: 'automatic',
      },
    },
    experimental: {
      // swc removes import attributes by default, but webpack needs them to
      // match the `with` rules below
      keepImportAttributes: true,
    },
  },
};

const svgUseOptions = {
  // Customise to your heart's content
  svgAssetFilename: 'svgAssets/[name]-[contenthash].[ext]',
} satisfies SvgUseOptions;

const config: Configuration = {
  mode: 'development',
  devtool: 'source-map',
  context: __dirname,
  entry: path.resolve(__dirname, 'src/index.tsx'),
  output: {
    clean: true,
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
  },

  plugins: [new HTMLWebpackPlugin(), new MiniCssExtractPlugin()],
  module: {
    rules: [
      {
        // Match imports with svg-use import attributes, such as
        // `import { Component } from './arrow.svg' with { type: 'svg-use' }`.
        // Equivalent to the `?svgUse` rule below. Requires webpack 5.92.0+.
        test: /\.svg$/i,
        with: { type: 'svg-use' },
        oneOf: [
          {
            // `with { type: 'svg-use', theme: 'none' }`
            with: { theme: 'none' },
            type: 'javascript/auto',
            use: [
              {
                loader: '@svg-use/webpack',
                options: { ...svgUseOptions, getThemeSubstitutions: null },
              },
            ],
          },
          {
            type: 'javascript/auto',
            use: [{ loader: '@svg-use/webpack', options: svgUseOptions }],
          },
        ],
      },
      {
        // Match assets such as `arrow.svg?svgUse`, making them compatible with
        // `svg > use[href]`. Emit a transformed SVG asset, and return a JS
        // module with all the relevant information.
        test: /\.svg$/i,
        resourceQuery: /svgUse/i,
        oneOf: [
          {
            // Assets without a theme, such as country flags. Referenced as
            // `icon.svg?svgUse&noTheme`
            //
            // Note: Instead of this rule, you could decide to load these SVGs
            // as 'asset/resource', in order to use their URL string in img[src]
            test: /\.svg$/i,
            resourceQuery: /noTheme/i,
            type: 'javascript/auto',
            use: [
              {
                loader: '@svg-use/webpack',
                options: {
                  getThemeSubstitutions: null, // no theme for these ones
                  // Customise to your heart's content
                  svgAssetFilename: 'svgAssets/[name]-[contenthash].[ext]',
                },
              },
            ],
          },
          {
            type: 'javascript/auto',
            use: [
              {
                loader: '@svg-use/webpack',
                options: {
                  // Customise to your heart's content
                  svgAssetFilename: 'svgAssets/[name]-[contenthash].[ext]',
                } satisfies SvgUseOptions,
              },
            ],
          },
        ],
      },
      {
        test: /\.[jt]sx?$/,
        exclude: /(node_modules)/,
        use: [{ loader: 'swc-loader', options: swcOptions }],
      },
      {
        test: /\.css$/i,
        use: [MiniCssExtractPlugin.loader, 'css-loader'],
      },
    ],
  },
};

export default config;
