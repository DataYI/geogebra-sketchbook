<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { SketchDefinition } from '../sketches/types'
import { waitFor } from './waitFor'

const props = defineProps<{
  sketch: SketchDefinition
  width?: number
  height?: number
  showToolBar?: boolean
  showAlgebraInput?: boolean
  showMenuBar?: boolean
  perspective?: string
}>()

const loading = ref(true)
const errorMessage = ref<string | null>(null)

const containerId = `ggb-${Math.random().toString(36).slice(2)}`

let disposed = false
let apiRef: GgbApi | null = null

type ExportPngOptions = {
  transparent?: boolean
}

function toErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  return String(err)
}

function downloadDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function toFileName(title: string): string {
  return title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .toLowerCase()
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }

  return new Blob([bytes], { type: mimeType })
}

function downloadTextFile(contents: string, fileName: string, mimeType: string): void {
  const blob = new Blob([contents], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

async function exportPng(options: ExportPngOptions = {}): Promise<void> {
  if (!apiRef) throw new Error('GeoGebra 尚未加载完成')

  const transparent = options.transparent ?? false

  // 透明导出时仅保留图形本身，适合叠加到 PPT 或课件背景上
  const base64 = apiRef.getPNGBase64(2, transparent, 300)
  if (!base64) throw new Error('导出图片失败')

  const dataUrl = `data:image/png;base64,${base64}`
  const fileName = transparent
    ? `${toFileName(props.sketch.title)}-transparent.png`
    : `${toFileName(props.sketch.title)}.png`

  downloadDataUrl(dataUrl, fileName)
}

async function exportSvg(): Promise<void> {
  if (!apiRef) throw new Error('GeoGebra 尚未加载完成')

  const svg = await new Promise<string | null>((resolve) => {
    apiRef?.exportSVG((content) => resolve(content))
  })

  if (!svg) throw new Error('当前视图不支持 SVG 导出')

  downloadTextFile(svg, `${toFileName(props.sketch.title)}.svg`, 'image/svg+xml;charset=utf-8')
}

async function exportGgb(): Promise<void> {
  if (!apiRef) throw new Error('GeoGebra 尚未加载完成')

  const base64 = await new Promise<string>((resolve) => {
    const result = apiRef?.getBase64(false, (content) => resolve(content))
    if (typeof result === 'string' && result !== '') resolve(result)
  })

  if (!base64) throw new Error('导出 GeoGebra 文件失败')

  const blob = base64ToBlob(base64, 'application/vnd.geogebra.file')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${toFileName(props.sketch.title)}.ggb`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

async function copyTransparentPng(): Promise<void> {
  if (!apiRef) throw new Error('GeoGebra 尚未加载完成')
  if (!navigator.clipboard?.write) throw new Error('当前浏览器不支持写入剪贴板')
  if (!window.ClipboardItem) throw new Error('当前浏览器不支持图片剪贴板')

  const base64 = apiRef.getPNGBase64(2, true, 300)
  if (!base64) throw new Error('生成透明 PNG 失败')

  const blob = base64ToBlob(base64, 'image/png')
  const item = new ClipboardItem({ 'image/png': blob })
  await navigator.clipboard.write([item])
}

onMounted(async () => {
  loading.value = true
  errorMessage.value = null
  apiRef = null

  try {
    const GGBApplet = await waitFor(() => window.GGBApplet)

    const applet = new GGBApplet(
      {
        appName: 'classic',
        width: props.width ?? 900,
        height: props.height ?? 600,
        showToolBar: props.showToolBar ?? false,
        showAlgebraInput: props.showAlgebraInput ?? false,
        showMenuBar: props.showMenuBar ?? false,
        perspective: props.perspective ?? 'AG',
        appletOnLoad: async (api: GgbApi) => {
          try {
            apiRef = api
            await props.sketch.draw(api)
          } catch (err) {
            if (!disposed) errorMessage.value = toErrorMessage(err)
          } finally {
            if (!disposed) loading.value = false
          }
        },
      },
      true,
    )

    applet.inject(containerId)
  } catch (err) {
    if (!disposed) errorMessage.value = toErrorMessage(err)
    if (!disposed) loading.value = false
  }
})

onBeforeUnmount(() => {
  disposed = true
  apiRef = null
})

defineExpose({
  exportPng,
  exportSvg,
  exportGgb,
  copyTransparentPng,
})
</script>

<template>
  <div class="wrap">
    <div v-if="loading" class="banner">加载 GeoGebra…</div>
    <div v-else-if="errorMessage" class="banner error">加载失败：{{ errorMessage }}</div>
    <div :id="containerId" class="ggb"></div>
  </div>
</template>

<style scoped>
.wrap {
  position: relative;
}

.banner {
  position: absolute;
  left: 12px;
  top: 12px;
  z-index: 2;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  font-size: 14px;
}

.banner.error {
  background: rgba(160, 0, 0, 0.75);
}

.ggb {
  width: 100%;
}
</style>
