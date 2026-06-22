import type { RegisteredSketchDefinition, SketchDefinition } from './types'

const modules = import.meta.glob('./**/*.sketch.ts', { eager: true }) as Record<
  string,
  { default: SketchDefinition }
>

function resolveCategory(modulePath: string): string {
  const relativePath = modulePath.replace(/^\.\//, '')
  const segments = relativePath.split('/')
  return segments.length > 1 ? segments.slice(0, -1).join(' / ') : '未分类'
}

function compareSketch(a: RegisteredSketchDefinition, b: RegisteredSketchDefinition): number {
  const categoryOrder = a.category.localeCompare(b.category, 'zh-Hans-CN')
  if (categoryOrder !== 0) return categoryOrder
  return a.title.localeCompare(b.title, 'zh-Hans-CN')
}

export const sketches: RegisteredSketchDefinition[] = Object.entries(modules)
  .map(([path, module]) => ({
    ...module.default,
    category: resolveCategory(path),
  }))
  .sort(compareSketch)

export const categories: string[] = Array.from(new Set(sketches.map((s) => s.category)))
