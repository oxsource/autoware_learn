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
import InstallDecision from './components/InstallDecision.vue'
import InstallFlow from './components/InstallFlow.vue'
import DataLayoutTree from './components/DataLayoutTree.vue'
import SimCompare from './components/SimCompare.vue'
import SimWorkflow from './components/SimWorkflow.vue'
import ScenarioCards from './components/ScenarioCards.vue'
import TutorialPipeline from './components/TutorialPipeline.vue'
import MapCreationFlow from './components/MapCreationFlow.vue'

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
    app.component('InstallDecision', InstallDecision)
    app.component('InstallFlow', InstallFlow)
    app.component('DataLayoutTree', DataLayoutTree)
    app.component('SimCompare', SimCompare)
    app.component('SimWorkflow', SimWorkflow)
    app.component('ScenarioCards', ScenarioCards)
    app.component('TutorialPipeline', TutorialPipeline)
    app.component('MapCreationFlow', MapCreationFlow)
  }
} satisfies Theme
