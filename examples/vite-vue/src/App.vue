<script setup lang="ts">
import { createThemedExternalSvg, ThemedExternalSvg } from '@svg-use/vue';
import {
  Component as ArrowSvg,
  id,
  url,
  viewBox,
} from './assets/arrow.svg?svgUse';
import { Component as UnthemedArrowSvg } from './assets/arrow.svg?svgUse&noTheme';
import { Component as AlertCircle } from './assets/icons/alert-circle.svg?svgUse';
import { Component as AlertTriangle } from './assets/icons/alert-triangle.svg?svgUse';
import { Component as Archive } from './assets/icons/archive.svg?svgUse';
import { Component as ArrowRight } from './assets/icons/arrow-right.svg?svgUse';
import { Component as Settings } from './assets/icons/settings.svg?svgUse';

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
  <p>Icon without fill (the plugin applies a fallback fill by default)</p>
  <Settings color="slateblue" />
</template>
