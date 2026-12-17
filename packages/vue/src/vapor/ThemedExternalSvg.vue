<script setup vapor lang="ts">
import { computed, inject, useAttrs, watchPostEffect } from 'vue';
import { configKey, defaultConfig } from '../config.js';
import { runtimeChecks } from '../runtimeChecks.dev.js';
import type { ThemedExternalSvgProps } from '../props.js';

// Attributes are bound below, before `style`, so that the theme custom
// properties take precedence over any `style` attribute, as in @svg-use/react
defineOptions({ name: 'ThemedExternalSvg', inheritAttrs: false });

const props = defineProps<ThemedExternalSvgProps>();

// Vapor does not support the implicit `$attrs` in templates
const attrs = useAttrs();

const config = inject(configKey, defaultConfig);

const transformedUrl = computed(() =>
  config.rewritePath ? config.rewritePath(props.iconUrl) : props.iconUrl,
);

// Runs after mounting (and is a no-op during SSR), like an effect in React
watchPostEffect(() => {
  if (config.runtimeChecksEnabled) {
    runtimeChecks(transformedUrl.value);
  }
});
</script>

<template>
  <svg
    v-bind="attrs"
    :viewBox="viewBox"
    :style="{
      '--svg-use-color-primary': color,
      '--svg-use-color-secondary': colorSecondary,
      '--svg-use-color-tertiary': colorTertiary,
    }"
  >
    <use :href="`${transformedUrl}#${iconId}`" />
  </svg>
</template>
