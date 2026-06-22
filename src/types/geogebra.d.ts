export {}

declare global {
  type GgbApi = {
    evalCommand: (command: string) => boolean
    getAllObjectNames: () => string[]
    getObjectType: (name: string) => string
    getPNGBase64: (scale?: number, transparent?: boolean, dpi?: number) => string
    getBase64: {
      (): string
      (includeThumbnail: boolean): string
      (callback: (base64: string) => void): void
      (includeThumbnail: boolean, callback: (base64: string) => void): void
    }
    exportSVG: (fileNameOrCallback: string | ((svg: string | null) => void)) => void
  }

  interface Window {
    GGBApplet?: new (
      parameters: Record<string, unknown>,
      useBrowserForJavaScript?: boolean,
    ) => { inject: (elementOrId: string | HTMLElement) => void }
  }
}
