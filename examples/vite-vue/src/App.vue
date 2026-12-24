<script setup lang="ts">
import { createThemedExternalSvg, ThemedExternalSvg } from '@svg-use/vue';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  Settings,
  SettingsWithFillOptions,
} from 'shared-vue-library';
import {
  Component as ArrowSvg,
  id,
  url,
  viewBox,
} from './assets/arrow.svg' with { type: 'svg-use' };
// `theme: 'none'` skips the theme substitutions
import { Component as UnthemedArrowSvg } from './assets/arrow.svg' with {
  type: 'svg-use',
  theme: 'none',
};

const LocalArrowSvg = createThemedExternalSvg({ id, url, viewBox });
</script>

<template>
  <p>Named Component export</p>
  <ArrowSvg color="green" />
  <p>ThemedExternalSvg</p>
  <ThemedExternalSvg
    color="blue"
    :icon-id="id"
    :icon-url="url"
    :view-box="viewBox"
  />
  <p>createThemedExternalSvg</p>
  <LocalArrowSvg color="purple" />
  <p>Unthemed</p>
  <UnthemedArrowSvg color="purple" />
  <p>External icon demos</p>
  <AlertCircle color="orange" role="img" aria-label="Warning" />
  <AlertTriangle />
  <Archive />
  <ArrowRight />
  <p>Icon without fill</p>
  <Settings color="slateblue" />
  <p>Icon without fill but with forced fill</p>
  <SettingsWithFillOptions color="slateblue" />
</template>
