# Sketch Isles · 一笔群岛

Draw a coastline. Watch a town grow along the shore. Then climb into a red floatplane and fly the line you drew.

画下一条海岸线，等海边长出小镇。按下空格，驾驶水上飞机沿着自己的笔迹飞一圈。

**[Fly now · 在线试飞](https://vesper-gt.github.io/sketch-isles/)**　·　[Offline HTML · 离线下载](https://github.com/Vesper-GT/sketch-isles/raw/refs/heads/main/一笔群岛.html)　·　[Release notes](CHANGELOG.md)　·　[MIT](LICENSE)

[![A floatplane banks through a golden ring above the harbor](media/flight.jpg)](https://vesper-gt.github.io/sketch-isles/)

## First flight

Press **Space** to launch from the sample map. Let autopilot follow the coast, then press **N** for the northern lights. Take over with **WASD**, return to autopilot with **R**, or press **Q** to edit the map. Try **T** to make an island from your initials. Click the envelope on the map to save a playable postcard.

| Draw the coast · 海图 | Fly at night · 极光 |
| --- | --- |
| ![Heart-shaped map](media/coast.jpg) | ![Night flight over the lighthouse](media/aurora.jpg) |

The interface is in Chinese. Open the offline HTML in a WebGL 2 browser. No install or network connection is needed after download.

## Build and test

Use Node.js 20 or later. No package installation is needed for these two commands.

```sh
node build.js
node --test test/offline.test.js
```

Start in [land.js](src/land.js) for terrain generation and [flying.js](src/flying.js) for the altitude profile. To report a problem, [open an issue](https://github.com/Vesper-GT/sketch-isles/issues/new) with your browser, device, steps and expected result. Please remove private messages before sharing a postcard.

## 快速开始

用鼠标在海上画一座岛，按空格，从地图飞入岛上的三维世界。打开「一笔群岛.html」即可，离线可玩。推荐使用支持 WebGL 2、启用硬件加速的桌面版 Edge 或 Chrome。

## 试两次，看看有什么不同

1. 先按空格试飞。第一圈交给自动驾驶。按 C 切到机头视角，飞到灯塔附近时按 N 看极光。
2. 按 Q 回到海图。点「新画布」画一道弯，或按 T 输入名字。用橡皮从岛中央切出一条海峡。松手后观察海岸、道路和房子的变化，重新起飞。左上角虚线显示这一次的航线。

## 操作

| 功能 | 操作 |
| --- | --- |
| 画岛、擦海峡、文字造岛 | B、E、T。文字支持 1 至 3 个汉字或 6 个英文字母 |
| 调整画笔 | 左侧三个实心圆。笔越粗，陆地越宽 |
| 撤销或重做 | Ctrl + Z、Ctrl + Y |
| 起飞、翻滚 | 空格 |
| 转弯、爬升、下降 | A D、W S。方向键和拖动屏幕也可以接管驾驶 |
| 加速、恢复巡航 | 按住 Shift、按 R |
| 机头和追尾视角 | C |
| 昼夜、声音、全屏、照片 | N、M、F、P |
| 回到地图 | Q、Esc 或「画地图」 |

自由驾驶带有地面保护与边界自动回转。自动巡航会平滑急弯，跳过部分装饰短笔，跨海连接分离的笔画。短点和小岛会生成环绕航线。每次穿过金环，都会触发一枚音符。全收集后金环会刷新。

## 把岛带走

点海图右上角的信封，输入留言，保存一份独立的 HTML。明信片记录了地形笔迹、字形和昼夜状态，打开后仍能编辑、拍照和驾驶。保存操作只会在本机下载文件。普通编辑不会自动存档，关闭页面前请记得保存。P 键下载一张不含界面元素的 PNG。

## 源码

- src/land.js 记录笔迹和擦除，计算到海岸线的有符号距离，结合多尺度噪声构建地形和浅海深度纹理。
- src/letter.js 将本机字体栅格化，使用 Zhang–Suen 细化提取笔画中心线，再沿连通分支搜索飞行路径。明信片直接保存每行像素区间，避免接收方缺少字体导致地图改变。
- src/coast.js 依据高度、坡度和间距放置小镇、植被和灯塔，使用实例化绘制。src/world.js 和 src/dusk.js 负责海面、云、天空、极光和夜间灯光。
- src/plane.js 生成红色双浮筒飞机、桨盘、副翼和涂装。src/flying.js 按弧长采样和地形高度规划路线，独立控制转弯、侧倾、追尾镜头和巡航接回。金环检测使用飞行线段与圆盘所在平面的交点。
- src/sound.js 用 Web Audio 合成乐器、气流、螺旋桨和穿环提示。src/hud.js、src/app.js 负责航图、操作与导出。

在本目录运行 `node build.js` 生成单文件。使用 Node.js 20 或更新版本，运行 `node --test test/offline.test.js` 核对单文件、地形生成与笔迹回放。构建与离线检查无需安装其他软件包。

## 可选的浏览器测试

以下工具另需 Playwright 和 Edge。先在本地安装 Playwright 并创建 `output/playwright` 目录。

| 命令 | 用途 |
| --- | --- |
| `node test/qa.js` | 离线模拟绘图、切换驾驶、快照、两次明信片导出与重开 |
| `node test/routes.js` | 验证 14 张手绘、文字和示例地图的航线与穿环结果 |
| `node test/letter.js` | 生成文字岛并导出「龙」字明信片 |
| `node test/film.js` | 使用浏览器逐帧渲染首航片。需要 WebCodecs 支持 H.264、AAC 编码 |
| `node test/film.js --check` | 解码首航片，检查音轨、时长和尾帧，输出抽帧预览 |

演示片用心形示例笔迹驱动同一个地形和飞行程序。片头标题、画笔提示和片尾转场单独合成，音乐按离线时间线渲染。实际交互帧率取决于浏览器和显卡。

## 许可

项目源码按 [MIT 许可证](LICENSE) 发布。随项目分发的 Three.js r160 保留[原作者的 MIT 许可证](vendor/LICENSE)。下载版与导出的明信片均包含两份许可声明。
