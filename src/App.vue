<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import GgbApplet from './ggb/GgbApplet.vue'
import { categories, sketches } from './sketches/registry'

type GgbAppletExposed = {
  exportPng: (options?: { transparent?: boolean }) => Promise<void>
  exportSvg: () => Promise<void>
  exportGgb: () => Promise<void>
  copyTransparentPng: () => Promise<void>
}

type PerspectiveOption = {
  label: string
  value: string
}

type UiPreset = {
  id: string
  label: string
  showToolBar: boolean
  showMenuBar: boolean
  showAlgebraInput: boolean
  perspective: string
}

const baseWidth = 900
const baseHeight = 600
const minScale = 0.6
const maxScale = 1.8
const scaleStep = 0.2
const perspectiveOptions: PerspectiveOption[] = [
  { label: '图形计算', value: 'AG' },
  { label: '几何', value: '2' },
  { label: '表格', value: '3' },
  { label: 'CAS', value: '4' },
  { label: '3D', value: '5' },
  { label: '概率', value: '6' },
]
const uiPresets: UiPreset[] = [
  {
    id: 'lesson',
    label: '课件模式',
    showToolBar: false,
    showMenuBar: false,
    showAlgebraInput: false,
    perspective: 'AG',
  },
  {
    id: 'geometry',
    label: '作图模式',
    showToolBar: true,
    showMenuBar: false,
    showAlgebraInput: false,
    perspective: '2',
  },
  {
    id: 'input',
    label: '命令输入',
    showToolBar: false,
    showMenuBar: false,
    showAlgebraInput: true,
    perspective: 'AG',
  },
  {
    id: 'full',
    label: '完整界面',
    showToolBar: true,
    showMenuBar: true,
    showAlgebraInput: true,
    perspective: 'AG',
  },
]

const allCategories = computed(() => ['全部', ...categories])
const selectedCategory = ref<string>(allCategories.value[0] ?? '全部')
const query = ref<string>('')
const sidebarVisible = ref(true)
const showToolBar = ref(false)
const showMenuBar = ref(false)
const showAlgebraInput = ref(false)
const perspective = ref('AG')
const viewerScale = ref(1)
const appletVersion = ref(0)
const appletRef = ref<GgbAppletExposed | null>(null)
const toolbarMessage = ref('')

const filteredSketches = computed(() => {
  const q = query.value.trim()
  return sketches.filter((s) => {
    const categoryOk = selectedCategory.value === '全部' || s.category === selectedCategory.value
    const queryOk = q === '' || s.title.includes(q)
    return categoryOk && queryOk
  })
})

const selectedSketchId = ref<string>(filteredSketches.value[0]?.id ?? '')

const selectedSketch = computed(() => {
  return sketches.find((s) => s.id === selectedSketchId.value) ?? filteredSketches.value[0] ?? null
})

watch(
  () => [selectedCategory.value, query.value, filteredSketches.value.length],
  () => {
    const currentStillVisible = filteredSketches.value.some((s) => s.id === selectedSketchId.value)
    if (currentStillVisible) return
    selectedSketchId.value = filteredSketches.value[0]?.id ?? ''
  },
)

const stageWidth = computed(() => Math.round(baseWidth * viewerScale.value))
const nativeUiEnabled = computed(() => {
  return showToolBar.value || showMenuBar.value || showAlgebraInput.value
})
const stageBaseHeight = computed(() => (nativeUiEnabled.value ? 720 : baseHeight))
const stageHeight = computed(() => Math.round(stageBaseHeight.value * viewerScale.value))
const scaleText = computed(() => `${Math.round(viewerScale.value * 100)}%`)
const appletKey = computed(() => `${selectedSketch.value?.id ?? 'empty'}-${appletVersion.value}`)
const currentPerspectiveLabel = computed(() => {
  return perspectiveOptions.find((item) => item.value === perspective.value)?.label ?? '图形计算'
})
const activePresetId = computed(() => {
  const matchedPreset = uiPresets.find((preset) => {
    return (
      preset.showToolBar === showToolBar.value &&
      preset.showMenuBar === showMenuBar.value &&
      preset.showAlgebraInput === showAlgebraInput.value &&
      preset.perspective === perspective.value
    )
  })

  return matchedPreset?.id ?? ''
})

function clampScale(scale: number): number {
  return Math.min(maxScale, Math.max(minScale, Number(scale.toFixed(2))))
}

function zoomIn(): void {
  viewerScale.value = clampScale(viewerScale.value + scaleStep)
}

function zoomOut(): void {
  viewerScale.value = clampScale(viewerScale.value - scaleStep)
}

function resetZoom(): void {
  viewerScale.value = 1
}

function reloadSketch(): void {
  appletVersion.value += 1
  toolbarMessage.value = '已重新加载当前图形'
}

function toggleNativeUi(): void {
  const next = !nativeUiEnabled.value
  showToolBar.value = next
  showMenuBar.value = next
  showAlgebraInput.value = next
  toolbarMessage.value = next ? '已开启完整原生界面' : '已切回简洁展示模式'
}

function applyPreset(preset: UiPreset): void {
  showToolBar.value = preset.showToolBar
  showMenuBar.value = preset.showMenuBar
  showAlgebraInput.value = preset.showAlgebraInput
  perspective.value = preset.perspective
  toolbarMessage.value = `已切换到${preset.label}`
}

async function exportCurrentPng(): Promise<void> {
  if (!appletRef.value) {
    toolbarMessage.value = 'GeoGebra 尚未准备好'
    return
  }

  try {
    await appletRef.value.exportPng()
    toolbarMessage.value = '已导出 PNG 图片'
  } catch (error) {
    toolbarMessage.value = error instanceof Error ? error.message : String(error)
  }
}

async function exportTransparentPng(): Promise<void> {
  if (!appletRef.value) {
    toolbarMessage.value = 'GeoGebra 尚未准备好'
    return
  }

  try {
    await appletRef.value.exportPng({ transparent: true })
    toolbarMessage.value = '已导出透明背景 PNG'
  } catch (error) {
    toolbarMessage.value = error instanceof Error ? error.message : String(error)
  }
}

async function exportCurrentSvg(): Promise<void> {
  if (!appletRef.value) {
    toolbarMessage.value = 'GeoGebra 尚未准备好'
    return
  }

  try {
    await appletRef.value.exportSvg()
    toolbarMessage.value = '已导出 SVG'
  } catch (error) {
    toolbarMessage.value = error instanceof Error ? error.message : String(error)
  }
}

async function exportCurrentGgb(): Promise<void> {
  if (!appletRef.value) {
    toolbarMessage.value = 'GeoGebra 尚未准备好'
    return
  }

  try {
    await appletRef.value.exportGgb()
    toolbarMessage.value = '已导出 GeoGebra 文件'
  } catch (error) {
    toolbarMessage.value = error instanceof Error ? error.message : String(error)
  }
}

async function copyCurrentTransparentPng(): Promise<void> {
  if (!appletRef.value) {
    toolbarMessage.value = 'GeoGebra 尚未准备好'
    return
  }

  try {
    await appletRef.value.copyTransparentPng()
    toolbarMessage.value = '已复制透明 PNG 到剪贴板'
  } catch (error) {
    toolbarMessage.value = error instanceof Error ? error.message : String(error)
  }
}

watch(
  () => [showToolBar.value, showMenuBar.value, showAlgebraInput.value, perspective.value],
  (current, previous) => {
    if (!previous) return

    appletVersion.value += 1

    const [toolBar, menuBar, algebraInput, currentPerspective] = current
    const parts: string[] = []

    if (toolBar) parts.push('工具栏')
    if (menuBar) parts.push('菜单栏')
    if (algebraInput) parts.push('输入栏')

    const perspectiveLabel =
      perspectiveOptions.find((item) => item.value === currentPerspective)?.label ?? '图形计算'

    toolbarMessage.value =
      parts.length > 0
        ? `已切换原生界面：${parts.join(' / ')}，视图模式：${perspectiveLabel}`
        : `已关闭原生界面，仅保留 ${perspectiveLabel} 视图`
  },
)
</script>

<template>
  <div class="app" :class="{ collapsed: !sidebarVisible }">
    <aside v-if="sidebarVisible" class="sidebar">
      <div class="brand">GeoGebra Sketchbook</div>

      <label class="field">
        <div class="label">分类</div>
        <select v-model="selectedCategory" class="control">
          <option v-for="c in allCategories" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>

      <label class="field">
        <div class="label">搜索</div>
        <input v-model.trim="query" class="control" placeholder="输入标题关键字" />
      </label>

      <div class="list">
        <button
          v-for="sketch in filteredSketches"
          :key="sketch.id"
          class="item"
          :class="{ active: sketch.id === selectedSketchId }"
          type="button"
          @click="selectedSketchId = sketch.id"
        >
          <div class="item-title">{{ sketch.title }}</div>
          <div class="item-meta">{{ sketch.category }}</div>
        </button>
      </div>
    </aside>

    <main class="main">
      <header class="header" v-if="selectedSketch">
        <div>
          <div class="title">{{ selectedSketch.title }}</div>
          <div v-if="selectedSketch.description" class="desc">{{ selectedSketch.description }}</div>
        </div>

        <div class="toolbar">
          <details class="toolbar-menu">
            <summary class="tool-button">视图</summary>
            <div class="menu-panel">
              <button class="menu-item" type="button" @click="sidebarVisible = !sidebarVisible">
                {{ sidebarVisible ? '隐藏侧边栏' : '显示侧边栏' }}
              </button>
              <button class="menu-item" type="button" @click="toggleNativeUi">
                {{ nativeUiEnabled ? '关闭原生界面' : '开启原生界面' }}
              </button>
              <button class="menu-item" type="button" @click="reloadSketch">重载图形</button>
            </div>
          </details>

          <details class="toolbar-menu">
            <summary class="tool-button tool-button--ghost">缩放 {{ scaleText }}</summary>
            <div class="menu-panel">
              <button class="menu-item" type="button" @click="zoomOut">缩小</button>
              <button class="menu-item" type="button" @click="resetZoom">恢复 100%</button>
              <button class="menu-item" type="button" @click="zoomIn">放大</button>
            </div>
          </details>

          <details class="toolbar-menu">
            <summary class="tool-button tool-button--primary">导出</summary>
            <div class="menu-panel menu-panel--export">
              <button class="menu-item" type="button" @click="exportCurrentPng">导出 PNG</button>
              <button class="menu-item" type="button" @click="exportTransparentPng">
                导出透明 PNG
              </button>
              <button class="menu-item" type="button" @click="exportCurrentSvg">导出 SVG</button>
              <button class="menu-item" type="button" @click="exportCurrentGgb">导出 GGB</button>
              <button class="menu-item" type="button" @click="copyCurrentTransparentPng">
                复制透明 PNG
              </button>
            </div>
          </details>
        </div>
      </header>

      <details class="native-panel" :open="nativeUiEnabled">
        <summary class="native-summary">
          <span>原生设置</span>
          <span class="native-summary-meta">
            {{ activePresetId ? '预设已命中' : '自定义' }} / {{ currentPerspectiveLabel }}
          </span>
        </summary>

        <div class="native-content">
          <div class="preset-group">
            <button
              v-for="preset in uiPresets"
              :key="preset.id"
              class="preset-button"
              :class="{ active: activePresetId === preset.id }"
              type="button"
              @click="applyPreset(preset)"
            >
              {{ preset.label }}
            </button>
          </div>
          <label class="native-item">
            <input v-model="showToolBar" type="checkbox" />
            <span>工具栏</span>
          </label>
          <label class="native-item">
            <input v-model="showMenuBar" type="checkbox" />
            <span>菜单栏</span>
          </label>
          <label class="native-item">
            <input v-model="showAlgebraInput" type="checkbox" />
            <span>代数输入栏</span>
          </label>
          <label class="native-select">
            <span>视图模式</span>
            <select v-model="perspective" class="control">
              <option v-for="item in perspectiveOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </label>
        </div>
      </details>

      <div v-if="toolbarMessage" class="toolbar-message">{{ toolbarMessage }}</div>

      <div v-if="selectedSketch" class="stage">
        <div class="stage-shell" :style="{ width: `${stageWidth}px`, height: `${stageHeight}px` }">
          <div
            class="stage-zoom"
            :style="{
              width: `${baseWidth}px`,
              height: `${stageBaseHeight}px`,
              transform: `scale(${viewerScale})`,
            }"
          >
            <GgbApplet
              :key="appletKey"
              ref="appletRef"
              :sketch="selectedSketch"
              :width="baseWidth"
              :height="stageBaseHeight"
              :show-tool-bar="showToolBar"
              :show-menu-bar="showMenuBar"
              :show-algebra-input="showAlgebraInput"
              :perspective="perspective"
            />
          </div>
        </div>
      </div>
      <div v-else class="empty">未发现任何 *.sketch.ts 图形脚本</div>
    </main>
  </div>
</template>

<style scoped>
.app {
  height: 100%;
  display: grid;
  grid-template-columns: 320px 1fr;
}

.app.collapsed {
  grid-template-columns: 1fr;
}

.sidebar {
  border-right: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(8px);
  padding: 16px;
  overflow: auto;
}

.brand {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 16px;
}

.field {
  display: block;
  margin-bottom: 12px;
}

.label {
  font-size: 12px;
  opacity: 0.7;
  margin-bottom: 6px;
}

.control {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: rgba(255, 255, 255, 0.9);
  color: inherit;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.item {
  text-align: left;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
}

.item.active {
  border-color: rgba(59, 130, 246, 0.5);
  background: rgba(59, 130, 246, 0.08);
}

.item-title {
  font-weight: 650;
}

.item-meta {
  font-size: 12px;
  opacity: 0.65;
}

.main {
  padding: 16px;
  overflow: auto;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.title {
  font-size: 18px;
  font-weight: 750;
}

.desc {
  margin-top: 4px;
  opacity: 0.75;
  font-size: 13px;
}

.stage {
  display: flex;
  justify-content: flex-start;
  overflow: auto;
}

.stage-shell {
  flex: none;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.stage-zoom {
  transform-origin: left top;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.toolbar-menu {
  position: relative;
}

.toolbar-menu[open] .tool-button {
  border-color: rgba(37, 99, 235, 0.28);
  background: rgba(37, 99, 235, 0.08);
}

.tool-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 10px;
  background: #fff;
  color: inherit;
  cursor: pointer;
  list-style: none;
}

.tool-button::-webkit-details-marker {
  display: none;
}

.tool-button--ghost {
  background: rgba(59, 130, 246, 0.08);
}

.tool-button--primary {
  border-color: rgba(37, 99, 235, 0.28);
  background: #2563eb;
  color: #fff;
}

.menu-panel {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 10;
  min-width: 170px;
  padding: 8px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
}

.menu-panel--export {
  min-width: 190px;
}

.menu-item {
  width: 100%;
  padding: 9px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.menu-item:hover {
  background: rgba(37, 99, 235, 0.08);
}

.toolbar-message {
  margin-bottom: 12px;
  font-size: 13px;
  color: #475569;
}

.native-panel {
  margin-bottom: 12px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.82);
}

.native-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  cursor: pointer;
  list-style: none;
  font-weight: 650;
}

.native-summary::-webkit-details-marker {
  display: none;
}

.native-summary-meta {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.native-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 0 14px 14px;
}

.preset-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preset-button {
  padding: 8px 12px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 999px;
  background: #fff;
  color: inherit;
  cursor: pointer;
}

.preset-button.active {
  border-color: rgba(37, 99, 235, 0.28);
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
}

.native-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.native-select {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.native-select .control {
  min-width: 140px;
}

.empty {
  opacity: 0.7;
  font-size: 14px;
  padding: 12px;
}

@media (max-width: 1100px) {
  .app {
    grid-template-columns: 1fr;
  }

  .header {
    flex-direction: column;
  }

  .toolbar {
    justify-content: flex-start;
  }

  .menu-panel {
    left: 0;
    right: auto;
  }

  .native-content {
    align-items: flex-start;
    flex-direction: column;
  }

  .preset-group {
    width: 100%;
  }

  .native-select {
    width: 100%;
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
