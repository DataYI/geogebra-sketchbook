import { defineSketch } from '../types'

const sketch = defineSketch({
  id: 'basic-triangle',
  title: '三角形与对象列表',
  description: '创建三角形并在控制台输出所有对象名与类型',
  draw(api) {
    api.evalCommand('A = (0, 0)')
    api.evalCommand('B = (4, 0)')
    api.evalCommand('C = (2, 3)')
    api.evalCommand('Polygon[A, B, C]')

    const names = api.getAllObjectNames()
    for (const name of names) {
      console.log(`${name} -> ${api.getObjectType(name)}`)
    }
  },
})

export default sketch
