<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type InterfaceTypeId = 'ad_api' | 'component' | 'local'
type MethodId = 'function-call' | 'notification' | 'reliable-stream' | 'realtime-stream'

interface InterfaceType {
  id: InterfaceTypeId
  name: string
  en: string
  badge: string
  color: string
  audience: string
  stability: string
  naming: string
  summary: string
}

interface CommMethod {
  id: MethodId
  name: string
  zh: string
  short: string
  ros: string
  optional: string
  behavior: string
  color: string
}

interface MatrixCell {
  tag: string
  example: string
  detail: string
}

const types: InterfaceType[] = [
  {
    id: 'ad_api',
    name: 'AD API',
    en: 'Autoware AD API',
    badge: '外部应用 ↔ Autoware',
    color: '#3f2ee3',
    audience: 'FMS、HMI、远程操作、仿真器或用户应用等 Autoware 外部系统',
    stability: '长期稳定',
    naming: '以 /api 开头，如 /api/routing/route、/api/autoware/state',
    summary:
      '面向外部应用的操作接口：统一操作车辆、读取状态、设置路线等，并隐藏版本与实现差异。AD API 实现本身也是一个组件。'
  },
  {
    id: 'component',
    name: '组件接口',
    en: 'Component Interface',
    badge: 'Autoware 组件之间',
    color: '#0891b2',
    audience: 'Autoware 内部组件，例如感知 → 规划 → 控制，或替换同一位置的组件实现',
    stability: '中期稳定',
    naming: '/<component>/<interface>，如 /planning/route、/control/command/control_cmd',
    summary:
      '连接 Autoware 组件的规范：定义固定名称、消息类型与 QoS，让组件协作并允许替换实现；规范本身是代码，不包含实现。'
  },
  {
    id: 'local',
    name: '局部接口',
    en: 'Local Interface',
    badge: '组件内部实现',
    color: '#d97706',
    audience: '单个组件内部的模块与实现细节，不构成跨组件承诺',
    stability: '随实现调整',
    naming: '无跨组件命名约定；属于组件私有实现',
    summary:
      '组件内部模块之间的接口，不对外暴露。可以采用 ROS 2 Service/Topic，也可以使用进程内调用或库接口，由组件实现自行决定。'
  }
]

const methods: CommMethod[] = [
  {
    id: 'function-call',
    name: 'Function Call',
    zh: '功能调用',
    short: '请求-响应',
    ros: 'Service',
    optional: 'HTTP',
    behavior:
      '请求-响应通信，用于需要立即结果的同步处理；接口应说明响应时间、前置/后置条件、执行顺序与并发执行限制。Function Call 接口使用统一 ResponseStatus（字段名 status）。',
    color: '#3f2ee3'
  },
  {
    id: 'notification',
    name: 'Notification',
    zh: '通知',
    short: '变化通知',
    ros: 'Topic（reliable, transient_local）',
    optional: 'MQTT（QoS=2, retain）',
    behavior:
      '事件驱动、数据变化时通知，典型为回调；transient_local 让晚加入的订阅者也能收到最后一条状态消息。',
    color: '#0891b2'
  },
  {
    id: 'reliable-stream',
    name: 'Reliable Stream',
    zh: '可靠流',
    short: '连续数据 · 不丢包',
    ros: 'Topic（reliable, volatile）',
    optional: 'MQTT（QoS=2）',
    behavior:
      '连续变化的数据流，要求所有数据到达、不丢失；适合目标对象列表、规划因子等需要完整性的流数据。',
    color: '#0d9488'
  },
  {
    id: 'realtime-stream',
    name: 'Realtime Stream',
    zh: '实时流',
    short: '连续数据 · 低延迟',
    ros: 'Topic（best_effort, volatile）',
    optional: 'MQTT（QoS=0）',
    behavior:
      '连续变化的数据流，期望以低延迟收到最新数据；可容忍丢弃旧消息，适合高频位姿或传感器数据等实时流。',
    color: '#d97706'
  }
]

const localCell = (method: string): MatrixCell => ({
  tag: '组件内部实现',
  example: '由实现自选',
  detail: `局部接口不构成跨组件约定，可在组件内部采用 ${method} 对应的机制（ROS 2 Service/Topic、进程内调用或共享库等）。其命名与 QoS 不对其他组件作出承诺。`
})

const cells: Record<string, MatrixCell> = {
  'ad_api:function-call': {
    tag: '外部功能调用',
    example: '/api/routing/set_route 等',
    detail:
      'AD API 用 Service 暴露对外功能调用（例如设置路线、切换运行模式等），设计同时允许 HTTP 作为可选实现。Function Call 响应使用统一 ResponseStatus。'
  },
  'ad_api:notification': {
    tag: '外部状态通知',
    example: '/api/routing/state、/api/operation_mode/state',
    detail:
      '用于外部应用订阅状态变化或事件通知；ROS 2 上使用 reliable + transient_local Topic，非 ROS 应用可用 MQTT QoS=2 + retain 等等价方式。'
  },
  'ad_api:reliable-stream': {
    tag: '外部连续数据流',
    example: '规划因子 / 车辆指标等流式接口',
    detail:
      '用于需要完整接收的连续数据；ROS 2 上使用 reliable + volatile Topic，可选 MQTT QoS=2。具体哪些 AD API 采用该方式以规范定义为准。'
  },
  'ad_api:realtime-stream': {
    tag: '外部低延迟流',
    example: '是否提供由具体 API 决定',
    detail:
      '设计允许低延迟、可容忍丢旧数据的连续输出（best_effort + volatile，可选 MQTT QoS=0）；并非每个 AD API 都提供 Realtime Stream，需查阅具体接口规范。'
  },
  'component:function-call': {
    tag: '组件间请求响应',
    example: '/localization/initialize、/planning/set_lanelet_route',
    detail:
      '组件接口用 Service 提供同步功能调用；例如初始化位姿、设置路线、请求切换控制模式。接口规范定义响应时间与前后置条件等限制。'
  },
  'component:notification': {
    tag: '组件间状态通知',
    example: '/system/operation_mode/state、/map/map_projector_info',
    detail:
      '用于变化时通知或需要“最后状态可被迟到订阅者看到”的数据；使用 reliable + transient_local Topic，例如运行模式状态、地图投影信息。'
  },
  'component:reliable-stream': {
    tag: '组件间可靠流',
    example: '/perception/object_recognition/objects、/planning/trajectory',
    detail:
      '用于连续且需要完整到达的数据；使用 reliable + volatile Topic，例如感知目标列表、规划轨迹。当前 interface_manifest.json 中所有组件接口 Topic 都使用 reliable。'
  },
  'component:realtime-stream': {
    tag: '组件间实时流',
    example: '高频连续数据的 QoS 选项',
    detail:
      '设计为 best_effort + volatile Topic，以低延迟接收最新数据；注意当前 interface_manifest.json 中所有组件接口 Topic 都使用 reliable，是否使用 Realtime Stream 以具体规范为准。'
  },
  'local:function-call': localCell('Function Call'),
  'local:notification': localCell('Notification'),
  'local:reliable-stream': localCell('Reliable Stream'),
  'local:realtime-stream': localCell('Realtime Stream')
}

const props = withDefaults(
  defineProps<{
    initialType?: InterfaceTypeId
    initialMethod?: MethodId
  }>(),
  {
    initialType: 'component',
    initialMethod: 'function-call'
  }
)

const typeIds = types.map((item) => item.id)
const methodIds = methods.map((item) => item.id)
const isTypeId = (value: string): value is InterfaceTypeId => typeIds.includes(value as InterfaceTypeId)
const isMethodId = (value: string): value is MethodId => methodIds.includes(value as MethodId)

const selectedTypeId = ref<InterfaceTypeId>(
  isTypeId(props.initialType) ? props.initialType : 'component'
)
const selectedMethodId = ref<MethodId>(
  isMethodId(props.initialMethod) ? props.initialMethod : 'function-call'
)

watch(
  () => props.initialType,
  (value) => {
    if (isTypeId(value)) selectedTypeId.value = value
  }
)

watch(
  () => props.initialMethod,
  (value) => {
    if (isMethodId(value)) selectedMethodId.value = value
  }
)

const activeType = computed(
  () => types.find((item) => item.id === selectedTypeId.value) ?? types[1]
)
const activeMethod = computed(
  () => methods.find((item) => item.id === selectedMethodId.value) ?? methods[0]
)
const getCell = (typeId: InterfaceTypeId, methodId: MethodId): MatrixCell =>
  cells[`${typeId}:${methodId}`] ?? cells['component:function-call']

const activeCell = computed(() => getCell(selectedTypeId.value, selectedMethodId.value))

const selectCell = (typeId: InterfaceTypeId, methodId: MethodId) => {
  selectedTypeId.value = typeId
  selectedMethodId.value = methodId
}
</script>

<template>
  <div class="im-wrap">
    <div class="im-matrix" role="group" aria-label="三类接口与四种通信方式矩阵">
      <div class="im-row im-row--head">
        <div class="im-corner">
          <span>接口类别</span>
          <small>↓ 行 · 通信方式 → 列</small>
        </div>
        <div class="im-col-heads" role="presentation">
          <div
            v-for="method in methods"
            :key="method.id"
            class="im-col-head"
            :style="{ '--im-method-color': method.color }"
          >
            <strong>{{ method.name }}</strong>
            <span>{{ method.zh }} · {{ method.short }}</span>
            <code>{{ method.ros }}</code>
          </div>
        </div>
      </div>

      <div v-for="type in types" :key="type.id" class="im-row">
        <div class="im-row-head" :style="{ '--im-type-color': type.color }">
          <span class="im-type-badge">{{ type.badge }}</span>
          <strong>{{ type.name }}</strong>
          <span class="im-type-en">{{ type.en }}</span>
          <p>{{ type.summary }}</p>
          <code>{{ type.naming }}</code>
        </div>
        <div class="im-cells" role="presentation">
          <button
            v-for="method in methods"
            :key="method.id"
            type="button"
            class="im-cell"
            :class="{ 'is-active': selectedTypeId === type.id && selectedMethodId === method.id }"
            :style="{ '--im-type-color': type.color, '--im-method-color': method.color }"
            :aria-pressed="selectedTypeId === type.id && selectedMethodId === method.id"
            @click="selectCell(type.id, method.id)"
          >
            <span class="im-cell-method">{{ method.name }}</span>
            <span class="im-cell-tag">{{ getCell(type.id, method.id).tag }}</span>
            <strong>{{ getCell(type.id, method.id).example }}</strong>
            <span class="im-cell-ros">{{ method.ros }}</span>
          </button>
        </div>
      </div>
    </div>

    <p class="im-note">
      三种接口类别都可以采用四种通信方式；区别在于面向对象与稳定周期，而不是某种通信方式只属于某类接口。
    </p>

    <div
      class="im-detail"
      :style="{ '--im-type-color': activeType.color, '--im-method-color': activeMethod.color }"
      aria-live="polite"
    >
      <div class="im-detail-head">
        <span class="im-detail-badge">{{ activeType.name }} × {{ activeMethod.name }}</span>
        <h3>{{ activeType.name }} · {{ activeMethod.zh }}</h3>
      </div>
      <p class="im-detail-summary">{{ activeCell.detail }}</p>

      <div class="im-detail-grid">
        <div class="im-detail-box">
          <span>接口边界</span>
          <p><strong>面向：</strong>{{ activeType.audience }}</p>
          <p><strong>稳定周期：</strong>{{ activeType.stability }}</p>
        </div>
        <div class="im-detail-box">
          <span>通信方式</span>
          <p><strong>ROS 2 映射：</strong><code>{{ activeMethod.ros }}</code></p>
          <p><strong>可选实现：</strong>{{ activeMethod.optional }}</p>
        </div>
        <div class="im-detail-box im-detail-box--wide">
          <span>行为与约束</span>
          <p>{{ activeMethod.behavior }}</p>
        </div>
        <div class="im-detail-box">
          <span>命名与示例</span>
          <p><code>{{ activeType.naming }}</code></p>
          <p><strong>当前组合：</strong>{{ activeCell.example }}</p>
        </div>
      </div>
    </div>

    <div class="im-naming">
      <div class="im-naming-head">
        <span>命名约定</span>
        <strong>当前实现与设计约定要分开看</strong>
      </div>
      <div class="im-naming-grid">
        <div class="im-naming-card">
          <span class="im-naming-label">当前实际使用</span>
          <strong>组件接口 <code>/&lt;component&gt;/&lt;interface&gt;</code>；AD API 以 <code>/api</code> 开头</strong>
          <ul>
            <li>组件接口：<code>/planning/route</code>、<code>/control/command/control_cmd</code></li>
            <li>AD API：<code>/api/autoware/state</code>、<code>/api/routing/route</code></li>
            <li><code>interface_manifest.json</code> 中的组件接口都不带 <code>api</code> 命名空间</li>
          </ul>
        </div>
        <div class="im-naming-card">
          <span class="im-naming-label">设计文档约定</span>
          <strong><code>/&lt;component&gt;/api/&lt;interface&gt;</code>；AD API 省略组件名，以 <code>/api</code> 开头</strong>
          <p>
            目前只有 AD API 遵循该约定；尚无组件接口采用 <code>/&lt;component&gt;/api/</code> 形式。
            <code>api</code> 命名空间只应留给 AD API 与组件接口。
          </p>
          <ul>
            <li>符合约定：<code>/api/autoware/state</code>、<code>/planning/api/route/set</code>、<code>/vehicle/api/status</code></li>
            <li>不符合约定：<code>/ad_api/autoware/state</code>、<code>/autoware/engage</code>、<code>/planning/route/set/api</code></li>
          </ul>
        </div>
      </div>
      <p class="im-naming-note">
        规范本身是代码：<code>autoware_adapi_specs</code> 定义 AD API 的名称、类型与 QoS；
        <code>autoware_component_interface_specs</code> 定义组件接口；AD API 实现本身也是一个组件。
      </p>
    </div>
  </div>
</template>

<style scoped>
.im-wrap {
  margin: 18px 0 16px;
}

.im-matrix {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.im-row {
  display: grid;
  grid-template-columns: minmax(0, 200px) minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}

.im-row--head {
  align-items: end;
}

.im-corner {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 2px 4px;
}

.im-corner span {
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 700;
}

.im-corner small {
  color: var(--vp-c-text-3);
  font-size: 10px;
}

.im-col-heads,
.im-cells {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  min-width: 0;
}

.im-col-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 7px 8px;
  border-top: 3px solid var(--im-method-color);
  border-radius: 8px 8px 4px 4px;
  background: var(--vp-c-bg-soft);
}

.im-col-head strong {
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 750;
  line-height: 1.35;
}

.im-col-head span {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  line-height: 1.4;
}

.im-col-head code {
  margin-top: 2px;
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 9px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.im-row-head {
  min-width: 0;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-left: 4px solid var(--im-type-color);
  border-radius: 11px;
  background: var(--vp-c-bg-soft);
}

.im-type-badge {
  display: block;
  color: var(--im-type-color);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.4;
}

.im-row-head strong {
  display: block;
  margin-top: 2px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 750;
  line-height: 1.35;
}

.im-type-en {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  line-height: 1.4;
}

.im-row-head p {
  margin: 6px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
}

.im-row-head code {
  display: block;
  margin-top: 6px;
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.im-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  width: 100%;
  min-width: 0;
  padding: 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    box-shadow 0.2s;
}

.im-cell:hover {
  border-color: var(--im-type-color);
}

.im-cell:focus-visible {
  outline: 2px solid var(--im-type-color);
  outline-offset: 2px;
}

.im-cell.is-active {
  border-color: var(--im-type-color);
  background: color-mix(in srgb, var(--im-type-color) 10%, var(--vp-c-bg));
  box-shadow: 0 10px 22px -20px var(--im-type-color);
}

.im-cell-method {
  display: none;
  color: var(--im-method-color);
  font-size: 9px;
  font-weight: 700;
  line-height: 1.35;
}

.im-cell-tag {
  color: var(--im-type-color);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.4;
}

.im-cell strong {
  color: var(--vp-c-text-1);
  font-size: 10.5px;
  font-weight: 650;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.im-cell-ros {
  margin-top: auto;
  color: var(--vp-c-text-3);
  font-size: 9px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.im-note {
  margin: 9px 0 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.6;
}

.im-detail {
  margin-top: 12px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--im-type-color);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}

.im-detail-head {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.im-detail-badge {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--im-type-color) 14%, transparent);
  color: var(--im-type-color);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.im-detail h3 {
  margin: 0;
  padding: 0;
  border: 0;
  color: var(--vp-c-text-1);
  font-size: 17px;
  font-weight: 750;
  line-height: 1.35;
}

.im-detail-summary {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.7;
}

.im-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 11px;
}

.im-detail-box {
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.im-detail-box--wide {
  grid-column: 1 / -1;
}

.im-detail-box span {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.im-detail-box p {
  margin: 5px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
}

.im-detail-box p + p {
  margin-top: 3px;
}

.im-detail-box strong {
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.im-detail-box code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 10.5px;
  overflow-wrap: anywhere;
}

.im-naming {
  margin-top: 14px;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background:
    linear-gradient(120deg, rgba(63, 46, 227, 0.06), transparent 58%),
    var(--vp-c-bg-soft);
}

.im-naming-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
}

.im-naming-head span {
  display: inline-flex;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.im-naming-head strong {
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 700;
}

.im-naming-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 11px;
}

.im-naming-card {
  min-width: 0;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.im-naming-label {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 10px;
  font-weight: 650;
  line-height: 1.5;
}

.im-naming-card strong {
  display: block;
  margin-top: 6px;
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  line-height: 1.55;
}

.im-naming-card ul {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 7px 0 0;
  padding: 0;
  list-style: none;
}

.im-naming-card li,
.im-naming-card p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.6;
}

.im-naming-card p {
  margin-top: 6px;
}

.im-naming-card code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 10px;
  overflow-wrap: anywhere;
}

.im-naming-note {
  margin: 10px 0 0;
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.6;
}

@media (max-width: 820px) {
  .im-row {
    grid-template-columns: 1fr;
  }

  .im-row--head {
    display: none;
  }

  .im-cells {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .im-cell-method {
    display: block;
  }

  .im-detail-grid,
  .im-naming-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .im-cells {
    grid-template-columns: 1fr;
  }

  .im-detail,
  .im-naming {
    padding: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .im-cell {
    transition: none;
  }
}
</style>
