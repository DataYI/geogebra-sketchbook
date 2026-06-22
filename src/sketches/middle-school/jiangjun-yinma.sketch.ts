import { defineSketch } from '../types'

const sketch = defineSketch({
  id: 'middle-school-jiangjun-yinma',
  title: '将军饮马问题',
  description: '用轴对称把折线最短问题转化为直线最短问题',
  draw(api) {
    // 河边用直线 l 表示，将军和马分别用 A、B 两点表示
    api.evalCommand('l: y = 0')
    api.evalCommand('A = (-4, 4)')
    api.evalCommand('B = (5, 3)')

    // 把 B 关于河边 l 作对称点 B1
    api.evalCommand('B1 = Mirror(B, l)')

    // 连接 A 与 B1，与河边的交点 P 就是最优饮马点
    api.evalCommand('s = Segment(A, B1)')
    api.evalCommand('P = Intersect(l, s)')

    // 连接实际路径 A-P-B，展示最短折线路径
    api.evalCommand('Segment(A, P)')
    api.evalCommand('Segment(P, B)')

    // 辅助构造：连接 P 与 B1，便于说明 AP + PB = AP + PB1
    api.evalCommand('Segment(P, B1)')

    // 显示关键长度，方便课堂演示“折线最短 = 直线最短”
    api.evalCommand('d1 = Distance(A, P)')
    api.evalCommand('d2 = Distance(P, B)')
    api.evalCommand('d = d1 + d2')

    // 添加说明文字，强调解题核心思路
    api.evalCommand('T = Text("作 B 关于 l 的对称点 B1，连接 A 与 B1，交 l 于 P，则 A-P-B 最短", (-7, -2))')
  },
})

export default sketch
