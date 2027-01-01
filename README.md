# GBY-Bar Chart · 立体柱状图

粘贴一列数字，比较各项数据。

**[下载 GBY-Bar Chart v0.1.12（ZIP）](https://github.com/22646998/GBY-Bar-Chart/releases/download/v0.1.12/GBY-Bar-Chart-0.1.12.zip)**　·　适用于 macOS 上的 Sketch

![GBY-Bar Chart v0.1.12 · 立体柱状图面板与示例](preview.png)

**支持二次编辑。** 柱形和数值标签可以在 Sketch 中单独调整。选中整组可在面板修改数据、柱宽和配色，再原位更新。

## 安装

1. 下载上方的 ZIP 文件并解压。
2. 双击 `GBY-Bar Chart.sketchplugin`，在 Sketch 中确认安装。
3. 打开 Sketch 的「插件」菜单，选择「GBY-Bar Chart」中的「柱状图侧栏」。

选择「插件 → GBY-Bar Chart → 关闭面板」可关闭这个插件的面板。双箭头可收起面板，其他插件和设计稿保持打开。

## 版本更新

从 v0.1.12 起，Sketch 会根据[版本信息](appcast.json)检查更新，并在有新版时提示安装。使用早期版本的用户，请先手动安装一次本页的 ZIP。

## 使用

1. 在数据区逐行输入名称和数值，也可以将表格数据粘贴到数值框。
2. 调整柱宽、配色和坐标轴，查看侧栏中的预览。
3. 生成后可编辑文字。再次选中整组即可调整数据并更新图表。

## 从源码构建

插件源码可二次编辑。修改后可自行重新打包。

[main.js](main.js) 负责与 Sketch 通信，[panel.html](panel.html) 是插件界面，[manifest.json](manifest.json) 定义菜单和命令。

下载完整仓库后，在仓库目录下运行以下命令。构建脚本只使用 Python 3 标准库。

```sh
python3 build.py
```

生成的安装包位于 `dist/GBY-Bar-Chart-0.1.12.zip`。

构建时还会生成 dist/appcast.json。发布新版时，先将 ZIP 上传到对应的 GitHub Release，再用构建生成的 JSON 更新仓库根目录的 appcast.json。如果在自己的仓库发布，请同时修改 manifest.json 中的 homepage 和 appcast 地址。
