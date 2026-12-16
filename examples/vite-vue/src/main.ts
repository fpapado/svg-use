import './index.css';
import { createApp } from 'vue';
import { createSvgUse } from '@svg-use/vue';
import App from './App.vue';

createApp(App)
  .use(createSvgUse({ runtimeChecksEnabled: import.meta.env.DEV }))
  .mount('#app');
