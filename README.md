# Aurora Noël · 致冬夜里最重要的你

## 豆包工作部署

> 请原样部署 GitHub 上的 Apper-design/aurora-noel，以根目录 index.html 为入口，保留 fonts 和 hands，给我访问链接。

这是已经构建好的静态网页。无需改写页面或安装框架。请将以下文件原样部署到同一 HTTPS 站点，保持相对路径和文件名大小写。

- index.html
- fonts/ 整个目录
- hands/ 整个目录，包括模型及 WebAssembly 文件

若使用子路径，访问地址应以斜杠结尾，或配置正确的 base。不要用 HTML 回退页替代丢失的静态资源。手势依赖摄像头许可，建议用电脑浏览器直接打开网页。手机使用触控。

## 制作与验收

轻触雪花进入。按 1 至 5 切换雪松、星海、相册、心愿、时光。按 E 修改姓名、日期、照片、寄语和主题，H 切换纯净画面。点击音符可暂停或继续，在定制面板中可选择有权使用的本地音频替换配乐。导出的网页保留当前音乐及播放开关状态。

预览码只同步文字、日期与配色。要分享完整相册，请在部署后的页面导出专属网页，再独立部署导出文件。导出会重新内嵌字体，手势模型改为联网加载。导出文件包含个人素材，公开链接可被转发，确认照片与音乐的分享权限后再发布。请勿将个人礼物提交到公共仓库。

## 背景音乐授权

轻触雪花后播放默认配乐 [Cozy Lofi Christmas](https://pixabay.com/music/christmas-cozy-lofi-christmas-646710/)，由 Eduard Perelyhin 创作，作为互动网页的一部分使用。录音适用 [Pixabay 内容许可](https://pixabay.com/service/terms/)，不属于本项目的 MIT 许可范围。请勿将录音单独分发或出售。

## 本地开发

在项目根目录运行 python3 -m http.server 8000 --bind 127.0.0.1，打开 http://127.0.0.1:8000/ 。更改 src、照片或 defaults.json 后运行 python3 build.py 重新生成入口。部署时只需上面三项。

构建会从仓库现有的 index.html 读取并校验内嵌配乐。请保留该文件。若已删除，可从 Git 恢复，或使用原版音频运行 python3 build.py /path/to/cozy.mp3。

项目代码见 LICENSE。字体见 fonts/OFL.txt，手势组件见 hands/LICENSE.txt，二维码组件见 src/QR-LICENSE.txt。第三方素材遵循各自授权。

## 烟花姓名

“豆糕”保留原画。改名后按需载入[演示悠然小楷](https://github.com/maoken-fonts/slidefont)（SIL OFL 1.1），字体授权见 fonts/Slideyouran-OFL.txt，并通过流场光丝算法实时生成烟花字效。导出时把当前姓名的字形保存为透明图片，收礼页可直接重绘同一名字的烟花。再次编辑导出文件中的姓名需要联网加载字库。其他正文、手写信和封面保持原字体。
