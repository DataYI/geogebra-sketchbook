# GeoGebra Sketchbook

GitHub 仓库名建议使用：`geogebra-sketchbook`

这是一个基于 `Vite + Vue3 + TypeScript` 的 GeoGebra 绘图项目。

项目已经把以下基础能力封装好了：

- GeoGebra 脚本加载
- Applet 初始化
- 绘图区挂载
- 图形脚本自动扫描
- 按文件夹自动分类
- 左侧分类筛选和图形切换

你每次新增绘图时，通常只需要新增一个 `*.sketch.ts` 文件，并用 `defineSketch()` 包一层，在里面写核心的 GeoGebra JS 命令。

## 1. 启动项目

在项目根目录执行：

```bash
npm install
npm run dev
```

打开浏览器访问：

```text
http://127.0.0.1:5173/
```

## 2. 新增绘图的标准操作

### 第一步：选择分类目录

所有绘图脚本都放在：

```text
src/sketches/
```

分类由文件夹自动决定，例如：

```text
src/sketches/basic/triangle.sketch.ts
src/sketches/function/parabola.sketch.ts
src/sketches/geometry/circle/tangent.sketch.ts
```

它们在页面中的分类会分别显示为：

```text
basic
function
geometry / circle
```

如果你想新建一个分类，直接新建文件夹即可，不需要改其它代码。

### 第二步：新增一个绘图脚本文件

文件名必须以 `.sketch.ts` 结尾，例如：

```text
src/sketches/basic/my-first.sketch.ts
```

### 第三步：按固定格式导出脚本

最小示例：

```ts
import { defineSketch } from '../types'

const sketch = defineSketch({
  id: 'my-first',
  title: '我的第一个图形',
  description: '演示两点连线',
  draw(api) {
    // 这里只写核心绘图命令
    api.evalCommand('A=(0,0)')
    api.evalCommand('B=(4,0)')
    api.evalCommand('Segment[A,B]')
  },
})

export default sketch
```

`defineSketch()` 的作用是：

- 让脚本结构更统一
- 自动获得类型提示
- 少写一层 `: SketchDefinition`

## 3. 每个字段怎么写

### `id`

- 必填
- 当前图形的唯一标识
- 建议使用英文和中划线，便于区分

示例：

```ts
id: 'triangle-midline'
```

### `title`

- 必填
- 页面左侧列表显示的标题
- 建议写中文，方便查找

示例：

```ts
title: '三角形中位线'
```

### `description`

- 可选
- 页面右侧标题下面显示的说明文字

示例：

```ts
description: '绘制三角形及其中位线'
```

### `draw(api)`

- 必填
- 真正绘图的核心逻辑写在这里
- `api` 就是 GeoGebra 提供的 JS API

常见写法：

```ts
draw(api) {
  api.evalCommand('A=(0,0)')
  api.evalCommand('B=(6,0)')
  api.evalCommand('C=(2,4)')
  api.evalCommand('Polygon[A,B,C]')
}
```

## 4. 推荐的新增流程

每次新增一个图形，建议按下面顺序做：

1. 先确定这个图形应该放在哪个分类目录
2. 新建一个 `*.sketch.ts` 文件
3. 填写 `id`、`title`、`description`
4. 在 `draw(api)` 中写 GeoGebra 命令
5. 保存文件
6. 回到浏览器查看左侧是否自动出现新图形
7. 点击图形，检查绘制结果是否正确

## 5. 一个更贴近实际的示例

```ts
import { defineSketch } from '../types'

const sketch = defineSketch({
  id: 'triangle-with-centroid',
  title: '三角形重心',
  description: '绘制三角形、三条中线和重心',
  draw(api) {
    // 先定义三个顶点
    api.evalCommand('A=(0,0)')
    api.evalCommand('B=(6,0)')
    api.evalCommand('C=(2,4)')

    // 再画三角形
    api.evalCommand('Polygon[A,B,C]')

    // 定义边中点
    api.evalCommand('D=Midpoint[B,C]')
    api.evalCommand('E=Midpoint[A,C]')
    api.evalCommand('F=Midpoint[A,B]')

    // 画三条中线
    api.evalCommand('Segment[A,D]')
    api.evalCommand('Segment[B,E]')
    api.evalCommand('Segment[C,F]')

    // 求重心
    api.evalCommand('G=Intersect[Segment[A,D], Segment[B,E]]')
  },
})

export default sketch
```

## 6. 路径规则说明

如果你的脚本文件在一层目录下：

```ts
import { defineSketch } from '../types'
```

如果你的脚本文件在两层目录下，例如：

```text
src/sketches/geometry/circle/tangent.sketch.ts
```

则需要改成：

```ts
import { defineSketch } from '../../types'
```

也就是说，`defineSketch` 的相对路径要和你当前脚本所在目录层级保持一致。

## 7. 自动分类规则

系统会根据脚本所在目录自动生成分类名：

- `src/sketches/basic/demo.sketch.ts` => `basic`
- `src/sketches/function/line/demo.sketch.ts` => `function / line`

所以你不需要再手写：

```ts
category: '...'
```

这个字段已经被移除了。

## 8. 常见问题

### 新增文件后页面没有出现

请检查：

- 文件名是否以 `.sketch.ts` 结尾
- 是否 `export default sketch`
- `id` 是否为空
- 文件是否放在 `src/sketches` 目录下

### 图形切换后有报错

请优先检查：

- `evalCommand(...)` 的 GeoGebra 指令是否写对
- 对象名称是否重复
- 引用的点或线是否先定义后使用

### 我只想写绘图逻辑，不想重复写模板

当前已经只保留了最小模板，并额外提供了 `defineSketch()`。

你只需要关注：

- `id`
- `title`
- `description`
- `draw(api)`

其中真正的绘图代码只在 `draw(api)` 里。

## 9. 你最常用的操作模板

以后新增图形时，你可以直接复制下面这段：

```ts
import { defineSketch } from '../types'

const sketch = defineSketch({
  id: 'replace-me',
  title: '替换成你的标题',
  description: '替换成你的说明',
  draw(api) {
    // 在这里写你的 GeoGebra 核心命令
    api.evalCommand('A=(0,0)')
    api.evalCommand('B=(4,0)')
    api.evalCommand('Segment[A,B]')
  },
})

export default sketch
```
