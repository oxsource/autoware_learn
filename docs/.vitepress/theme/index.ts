import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'

import HomeLanding from './components/HomeLanding.vue'
import ArchLayers from './components/ArchLayers.vue'
import PageIndex from './components/PageIndex.vue'
import KnowledgeGraph from './components/KnowledgeGraph.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeLanding', HomeLanding)
    app.component('ArchLayers', ArchLayers)
    app.component('PageIndex', PageIndex)
    app.component('KnowledgeGraph', KnowledgeGraph)
  }
} satisfies Theme
