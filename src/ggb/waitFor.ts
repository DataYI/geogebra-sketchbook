type WaitForOptions = {
  timeoutMs?: number
  intervalMs?: number
}

export async function waitFor<T>(
  getter: () => T | null | undefined,
  options: WaitForOptions = {},
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 10_000
  const intervalMs = options.intervalMs ?? 50

  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    const value = getter()
    if (value != null) return value
    await new Promise((resolve) => setTimeout(resolve, intervalMs))
  }

  throw new Error('等待 GeoGebra 脚本加载超时（deployggb.js）')
}

