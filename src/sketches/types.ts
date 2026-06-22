export type SketchDefinition = {
  id: string
  title: string
  description?: string
  draw: (api: GgbApi) => void | Promise<void>
}

export type RegisteredSketchDefinition = SketchDefinition & {
  category: string
}

export function defineSketch(definition: SketchDefinition): SketchDefinition {
  return definition
}
