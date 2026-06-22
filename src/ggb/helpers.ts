export function runCommands(api: GgbApi, commands: string[]): void {
  for (const command of commands) {
    api.evalCommand(command)
  }
}

export function getAllObjects(api: GgbApi): Array<{ name: string; type: string }> {
  const names = api.getAllObjectNames()
  return names.map((name) => ({ name, type: api.getObjectType(name) }))
}

