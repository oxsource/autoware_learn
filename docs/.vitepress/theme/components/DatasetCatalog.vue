<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { datasets, type DatasetItem } from '../../data/datasets'

const props = withDefaults(
  defineProps<{
    initialDataset?: string
  }>(),
  {
    initialDataset: 'istanbul'
  }
)

const isDataset = (value: string) => datasets.some((dataset) => dataset.id === value)
const activeId = ref(isDataset(props.initialDataset) ? props.initialDataset : datasets[0].id)
const copiedKey = ref('')

const active = computed<DatasetItem>(
  () => datasets.find((dataset) => dataset.id === activeId.value) ?? datasets[0]
)

watch(
  () => props.initialDataset,
  (value) => {
    if (isDataset(value)) activeId.value = value
  }
)

function select(id: string) {
  activeId.value = id
  copiedKey.value = ''
}

const copyText = async (text: string, key: string) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
    }
    copiedKey.value = key
    window.setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1600)
  } catch {
    copiedKey.value = ''
  }
}

const isS3 = (url: string) => url.startsWith('s3://')
</script>

<template>
  <div class="dc">
    <div class="dc-head">
      <div>
        <strong>官方合作数据集目录</strong>
        <span>点击数据集卡片查看传感器、内容、下载命令、topic 与回放注意事项</span>
      </div>
    </div>

    <div class="dc-cards" role="group" aria-label="选择数据集">
      <button
        v-for="dataset in datasets"
        :key="dataset.id"
        type="button"
        class="dc-card"
        :class="{ active: active.id === dataset.id }"
        :style="{ '--ds-color': dataset.color }"
        :aria-pressed="active.id === dataset.id"
        @click="select(dataset.id)"
      >
        <div class="dc-card-top">
          <span class="dc-tag">{{ dataset.tag }}</span>
          <span class="dc-provider">{{ dataset.provider }}</span>
        </div>
        <strong>{{ dataset.name }}</strong>
        <small>{{ dataset.en }}</small>
        <p>{{ dataset.sensors.length }} 项传感器 · {{ dataset.formats.join(' / ') }}</p>
        <span class="dc-size">{{ dataset.size }}</span>
      </button>
    </div>

    <div class="dc-detail" :style="{ '--ds-color': active.color }">
      <div class="dc-detail-head">
        <div>
          <span class="dc-detail-tag">{{ active.provider }} · {{ active.tag }}</span>
          <h3>{{ active.name }} <small>{{ active.en }}</small></h3>
        </div>
        <span class="dc-detail-format">{{ active.formats.join(' · ') }}</span>
      </div>

      <div class="dc-section">
        <h4>传感器与内容</h4>
        <div class="dc-sensors">
          <span v-for="sensor in active.sensors" :key="sensor">{{ sensor }}</span>
        </div>
        <ul class="dc-list">
          <li v-for="content in active.contents" :key="content">{{ content }}</li>
        </ul>
      </div>

      <div class="dc-columns">
        <div class="dc-section">
          <h4>下载入口</h4>
          <div class="dc-downloads">
            <template v-for="download in active.downloads" :key="download.label">
              <div class="dc-download">
                <a
                  v-if="!isS3(download.url)"
                  :href="download.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ download.label }} ↗
                </a>
                <strong v-else>{{ download.label }}</strong>
                <small v-if="isS3(download.url)">{{ download.url }}</small>
                <p v-if="download.note">{{ download.note }}</p>
              </div>
            </template>
          </div>
        </div>

        <div class="dc-section">
          <h4>下载 / 构建命令</h4>
          <div v-for="(command, index) in active.commands" :key="command.label" class="dc-command">
            <div class="dc-command-head">
              <span>{{ command.label }}</span>
              <button
                type="button"
                @click="copyText(command.code, `${active.id}-cmd-${index}`)"
              >
                {{ copiedKey === `${active.id}-cmd-${index}` ? '已复制' : '复制' }}
              </button>
            </div>
            <pre><code>{{ command.code }}</code></pre>
          </div>
        </div>
      </div>

      <div class="dc-section">
        <h4>Topic 与消息说明</h4>
        <div v-if="active.topics.length" class="dc-table-wrap">
          <table class="dc-topics">
            <thead>
              <tr>
                <th>Topic</th>
                <th>消息类型</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="topic in active.topics" :key="topic.name">
                <td><code>{{ topic.name }}</code></td>
                <td><code>{{ topic.type }}</code></td>
                <td>{{ topic.note }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="dc-empty">
          官方数据集页面未给出完整 topic 表；请下载后运行 <code>ros2 bag info &lt;bag&gt;</code> 核对实际话题与消息类型。
        </p>
        <div class="dc-messages">
          <div v-for="message in active.messages" :key="message.title" class="dc-message">
            <strong>{{ message.title }}</strong>
            <p>{{ message.detail }}</p>
          </div>
        </div>
      </div>

      <div class="dc-columns">
        <div class="dc-section">
          <h4>回放与使用</h4>
          <ul class="dc-list">
            <li v-for="note in active.replayNotes" :key="note">{{ note }}</li>
          </ul>
        </div>
        <div class="dc-section dc-caution">
          <h4>注意 / 风险</h4>
          <ul class="dc-list">
            <li v-for="caution in active.cautions" :key="caution">{{ caution }}</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="dc-table-wrap dc-compare-wrap">
      <table class="dc-compare">
        <caption>三数据集对比表</caption>
        <thead>
          <tr>
            <th>数据集</th>
            <th>传感器</th>
            <th>格式</th>
            <th>大小</th>
            <th>下载方式</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="dataset in datasets"
            :key="dataset.id"
            :class="{ active: active.id === dataset.id }"
            @click="select(dataset.id)"
          >
            <td><strong>{{ dataset.name }}</strong></td>
            <td>{{ dataset.sensors.join('；') }}</td>
            <td>{{ dataset.formats.join(' / ') }}</td>
            <td>{{ dataset.size }}</td>
            <td>
              {{
                dataset.id === 'istanbul'
                  ? 'Google Drive'
                  : dataset.id === 'bus-odd'
                    ? 'AWS CLI（S3）'
                    : 'S3 直链 zip'
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.dc {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.dc-head {
  margin-bottom: 10px;
}

.dc-head strong {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.dc-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.dc-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.dc-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  min-width: 0;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    transform 0.18s ease;
}

.dc-card:hover {
  border-color: var(--ds-color);
  transform: translateY(-1px);
}

.dc-card.active {
  border-color: var(--ds-color);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ds-color) 22%, transparent);
  background: color-mix(in srgb, var(--ds-color) 7%, var(--vp-c-bg));
}

.dc-card-top {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 2px;
}

.dc-tag {
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color) 14%, transparent);
  color: var(--ds-color);
  font-size: 10px;
  font-weight: 650;
}

.dc-provider {
  font-size: 10px;
  color: var(--vp-c-text-3);
}

.dc-card > strong {
  font-size: 13.5px;
  line-height: 1.35;
}

.dc-card > small {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

.dc-card > p {
  margin: 4px 0 2px;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.dc-size {
  margin-top: auto;
  font-size: 11px;
  font-weight: 600;
  color: var(--ds-color);
}

.dc-detail {
  margin-top: 12px;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--ds-color) 28%, var(--vp-c-divider));
  border-left: 4px solid var(--ds-color);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.dc-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.dc-detail-tag {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color) 13%, transparent);
  color: var(--ds-color);
  font-size: 11px;
  font-weight: 650;
}

.dc-detail h3 {
  margin: 6px 0 0;
  font-size: 18px;
  line-height: 1.4;
}

.dc-detail h3 small {
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.dc-detail-format {
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 11px;
}

.dc-section {
  margin-top: 10px;
}

.dc-section h4 {
  margin: 0 0 5px;
  font-size: 12px;
  color: var(--ds-color);
}

.dc-sensors {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 7px;
}

.dc-sensors span {
  padding: 3px 7px;
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.45;
}

.dc-list {
  margin: 0;
  padding-left: 17px;
}

.dc-list li {
  margin: 3px 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.dc-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.dc-columns .dc-section {
  min-width: 0;
  margin-top: 0;
  padding: 10px;
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.dc-downloads {
  display: grid;
  gap: 6px;
}

.dc-download {
  min-width: 0;
  padding: 8px 9px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  overflow-wrap: anywhere;
}

.dc-download a,
.dc-download strong {
  display: inline-block;
  font-size: 12.5px;
  font-weight: 650;
  color: var(--ds-color);
  text-decoration: none;
}

.dc-download a:hover {
  text-decoration: underline;
}

.dc-download small {
  display: block;
  margin-top: 2px;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  word-break: break-all;
}

.dc-download p {
  margin: 3px 0 0;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
  word-break: break-word;
}

.dc-command {
  margin-bottom: 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
}

.dc-command-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  font-size: 11px;
  color: var(--vp-c-text-2);
}

.dc-command-head button {
  flex: 0 0 auto;
  padding: 2px 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  cursor: pointer;
}

.dc-command-head button:hover {
  border-color: var(--ds-color);
  color: var(--ds-color);
}

.dc-command pre {
  margin: 0;
  padding: 8px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 11px;
  line-height: 1.55;
  overflow-x: auto;
}

.dc-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
}

.dc-topics {
  min-width: 680px;
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
}

.dc-topics th,
.dc-topics td {
  padding: 6px 8px;
  border-bottom: 1px solid var(--vp-c-divider);
  text-align: left;
  vertical-align: top;
  line-height: 1.55;
}

.dc-topics th {
  background: var(--vp-c-bg-soft);
  font-size: 11px;
  font-weight: 650;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.dc-topics td {
  color: var(--vp-c-text-2);
}

.dc-topics td code {
  font-size: 10.5px;
  word-break: break-all;
}

.dc-empty {
  margin: 0;
  padding: 8px 9px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.dc-messages {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  margin-top: 7px;
}

.dc-message {
  padding: 8px 9px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.dc-message strong {
  display: block;
  margin-bottom: 2px;
  font-size: 12px;
  color: var(--vp-c-text-1);
}

.dc-message p {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.dc-caution h4 {
  color: #b45309;
}

.dark .dc-caution h4 {
  color: #fbbf24;
}

.dc-compare-wrap {
  margin-top: 12px;
  background: var(--vp-c-bg);
}

.dc-compare {
  min-width: 760px;
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
}

.dc-compare caption {
  padding: 8px 10px;
  text-align: left;
  font-size: 12px;
  font-weight: 650;
  color: var(--vp-c-text-1);
}

.dc-compare th,
.dc-compare td {
  padding: 7px 9px;
  border-top: 1px solid var(--vp-c-divider);
  text-align: left;
  vertical-align: top;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.dc-compare th {
  background: var(--vp-c-bg-soft);
  font-size: 11px;
  white-space: nowrap;
}

.dc-compare tbody tr {
  cursor: pointer;
}

.dc-compare tbody tr:hover td,
.dc-compare tbody tr.active td {
  background: color-mix(in srgb, var(--vp-c-brand-1) 6%, transparent);
}

.dc-compare td strong {
  color: var(--vp-c-text-1);
}

@media (max-width: 860px) {
  .dc-cards {
    grid-template-columns: 1fr;
  }

  .dc-columns {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .dc {
    padding: 12px;
  }

  .dc-messages {
    grid-template-columns: 1fr;
  }
}
</style>
