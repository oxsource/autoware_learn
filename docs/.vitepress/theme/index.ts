import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'

import HomeLanding from './components/HomeLanding.vue'
import ArchLayers from './components/ArchLayers.vue'
import RepoLayers from './components/RepoLayers.vue'
import GeneratorSelector from './components/GeneratorSelector.vue'
import ComponentFlow from './components/ComponentFlow.vue'
import InterfaceMatrix from './components/InterfaceMatrix.vue'
import LaunchArchitecture from './components/LaunchArchitecture.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeLanding', HomeLanding)
    app.component('ArchLayers', ArchLayers)
    app.component('RepoLayers', RepoLayers)
    app.component('GeneratorSelector', GeneratorSelector)
    app.component('ComponentFlow', ComponentFlow)
    app.component('InterfaceMatrix', InterfaceMatrix)
    app.component('LaunchArchitecture', LaunchArchitecture)
  }
} satisfies Theme
