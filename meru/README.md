# Meru 界面

Meru 为 [Gitea v28.4.0](https://github.com/go-gitea/gitea/tree/v28.4.0) 提供参考 GitLab 的导航、页面布局和控件样式。身份验证、仓库、代码评审、权限、工作流和所有数据都由 Gitea 管理。界面沿用 Gitea 的路由、表单和权限条件，用户看到的入口取决于实例设置和访问权限。

## 本机预览

打开[本机首页](http://127.0.0.1:3000/)或[离线图集](../.run/meru-preview.html)。图集支持左右方向键翻页，点击截图可查看原图。访客首页显示公开仓库，登录后显示个人工作台。按 `/` 聚焦顶部搜索，左上角按钮可收起侧栏。窄屏下点击按钮打开导航抽屉，按 Esc 关闭。

登录后，左侧导航下方显示[个人设置](http://127.0.0.1:3000/user/settings)。进入仓库后，具有管理权限的用户还会看到[仓库设置](http://127.0.0.1:3000/studio/waypoint/settings)。站点管理员可从同一区域进入[站点管理](http://127.0.0.1:3000/-/admin)。头像菜单保留个人设置和管理面板入口。

| 页面 | 操作 |
| --- | --- |
| [仓库](http://127.0.0.1:3000/studio/atlas) | 在文件表格内筛选当前目录，按 Esc 清空。跨目录查找使用“转到文件” |
| [PR 详情](http://127.0.0.1:3000/studio/atlas/pulls/8) | 查看分支、提交、讨论、增删统计与检查结果 |
| [文件评审](http://127.0.0.1:3000/studio/atlas/pulls/8/files) | 用工具栏箭头切换文件。登录后可标记已查看、添加行内评论和打开评审面板 |
| [工作流](http://127.0.0.1:3000/studio/atlas/actions) | 筛选工作流、操作者、状态和分支，点击状态图标查看对应运行。本页成功数随筛选结果更新 |
| [流水线](http://127.0.0.1:3000/studio/atlas/actions/runs/6) | 查看三个阶段的四个任务，点击任务打开日志。切换到依赖图可查看准确的依赖关系、矩阵分组和缩放控件 |
| [任务日志](http://127.0.0.1:3000/studio/atlas/actions/runs/6/jobs/7) | 展开单元测试查看实际运行输出 |
| [组织](http://127.0.0.1:3000/maplab) | 浏览组织及项目。团队、成员、组织管理按权限显示 |
| [账户设置](http://127.0.0.1:3000/user/settings) 与 [管理面板](http://127.0.0.1:3000/-/admin) | 登录后从侧栏访问对应设置。站点管理需管理员权限 |

本机实例只监听回环地址，已关闭开放注册和 SSH。管理员 `studio` 是示例 PR 的作者，`lin` 是另一名评审者。密码分别保存在 `.run/studio.password` 和 `.run/lin.password`。配置、SQLite 数据库、示例仓库和凭据位于 Git 忽略的 `.run/`，不要对外公开这个目录。

## 图片预览

在仓库中打开图片即可预览。可用本机私有仓库 [image-lab](http://127.0.0.1:3000/studio/image-lab) 中的 `山谷 dusk.PSD` 测试图层，或用 `Pages.asd` 切换页面。顶部可切换渲染后端、全屏或返回原始视图。底部支持缩放、平移和取色，渲染统计按需展开。图层可见性、不透明度和位置只影响本次预览，不写入仓库。

Meru 通过 Gitea 提供的同源原始文件或 LFS 地址读取数据，在浏览器中使用 NanoRP 0.1.0-rc.5 渲染。超过 32 MiB 的文件需点击「打开预览」才启动 NanoRP。显式选择源码视图时保留 Gitea 原有显示。预览页与 Meru 静态资源须同源，并能加载模块、Worker 和 WebAssembly。

- 分层文档支持 ASD、PSD 和 PSB。具体可见图层和效果以引擎解析结果为准。
- 其他扩展名包括 PNG、JPG、JPEG、GIF、APNG、WebP、BMP、ICO、AVIF、HEIF、HEIC、JXL、TIFF、TIF、BTF、TGA、QOI、HDR、EXR、PBM、PGM、PPM、PAM、PNM、SVG、SVGZ、ORA、KRA、KRZ、XCF、CLIP、AFPHOTO、AFDESIGN、AFPUB 和 AF。Affinity 文件依赖内嵌缩略图。

`meru/public/assets/nanorp/dist` 保留发行包及其许可文件。更换版本时需核对清单、扩展名和查看器接口。对外分发前请按[引擎第三方说明](public/assets/nanorp/dist/THIRD_PARTY_NOTICES.md)核对 HEIF 组件的源码交付、依赖许可和 HEVC 授权。

## 常驻 Runner

本机的 [Gitea Runner](https://docs.gitea.com/runner/) 5.4.1 注册在 `studio` 账户下，名称为 `meru-docker`。[仓库的运行器页](http://127.0.0.1:3000/studio/waypoint/settings/actions/runners)可查看心跳和任务状态。启用 Actions 的 `studio` 仓库在工作流中使用 `runs-on: meru-local` 即可调度任务。其他用户和组织的仓库需要单独配置 Runner。

[macOS 用户级 LaunchAgent](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html) 在当前用户登录时加载，进程退出后自动重启。它等待本机 Gitea 可访问，在 Docker Desktop 套接字缺失时请求启动 Docker，然后运行 Runner。注销后服务停止。Gitea Web 进程单独启动，机器重启后需按下文启动本地实例。

任务使用 `meru-local:node22` 镜像，并发上限为 2，每个任务限时 20 分钟。容器运行时不使用特权模式，不挂载宿主机 Docker 套接字，也不接受工作流声明的宿主机目录挂载。容器仍能通过网络访问本机服务，适用于本地可信仓库。镜像内的 Git 将本机 Gitea 地址映射到 `host.docker.internal:3000`，供内置检出步骤和 Git 命令访问。自行指定其他镜像时需另行处理容器联网。

### 服务管理

配置位于 `~/Library/LaunchAgents/local.meru.gitea-runner.plist`。运行目录为仓库根目录下的 `.run/ci/`，其中 `.runner` 含有注册凭据。服务依赖当前绝对路径，移动仓库时需同步更新 LaunchAgent。下列命令用于查看服务和日志。

```sh
launchctl print "gui/$(id -u)/local.meru.gitea-runner"
tail -n 30 .run/ci/service.log
```

需要维护时，确认运行器空闲后执行 `launchctl bootout "gui/$(id -u)/local.meru.gitea-runner"`。停用期间可用以下命令从源码刷新本机配置和任务镜像，然后重新加载服务。已注册的实例无需再次注册。

```sh
docker build --tag meru-local:node22 meru/runner
cp meru/runner/config.yaml meru/runner/start.sh .run/ci/
launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/local.meru.gitea-runner.plist"
```

### 示例流程

[Waypoint](http://127.0.0.1:3000/studio/waypoint) 是本机演示仓库。[工作流](http://127.0.0.1:3000/studio/waypoint/src/branch/main/.gitea/workflows/verify.yml) 对主分支推送和面向主分支的 PR 执行语法检查，再并行运行距离换算测试和源码打包。主分支要求三个检查通过、至少一名评审者批准，并禁止管理员绕过合并条件。

[合并请求与行内讨论](http://127.0.0.1:3000/studio/waypoint/pulls/1)包含一公里边界用例的完整评审记录。可对照[失败日志](http://127.0.0.1:3000/studio/waypoint/actions/runs/8/jobs/20)、[修复后的检查](http://127.0.0.1:3000/studio/waypoint/actions/runs/9)、[主分支构建](http://127.0.0.1:3000/studio/waypoint/actions/runs/10)和[流程截图](../.run/meru-flow.html)。

## 构建与启动

在源码仓库根目录执行命令。本机已有同版本官方 Gitea 程序、前端依赖与实例配置。服务停止后可按下列命令启动。

```sh
HOME="$PWD/.run/home" ./gitea -C "$PWD/.run/site" -c "$PWD/.run/app.ini" web
```

本机的 `.run/site` 通过符号链接读取 `meru/` 中的模板、主题脚本和图标，并加载由源码构建的前端资源。修改 Vue 组件后，在仓库根目录重新构建并刷新页面。

```sh
export PATH="$PWD/.run/toolchain/node_modules/.bin:$PATH"
./meru/prepare-preview.sh
```

新环境需要先按 Gitea 项目要求安装 Node.js、pnpm 和依赖（`pnpm install --frozen-lockfile`）。预览脚本运行 Vite 并准备自定义目录，不创建数据库、账户、配置或示例仓库。部署到其他同版本实例时，先核对已有自定义目录中的同名文件，保留原配置与数据路径。使用从这份源码构建且嵌入前端资源的 Gitea 时，可将 `-C` 指向 `meru/`。搭配上游官方程序时应使用脚本准备的 `.run/site`，否则不会加载阶段视图。若希望访客首页列出公开仓库，可把 `[server]` 中的 `LANDING_PAGE` 设为 `/explore/repos`。

## 实现

| 位置 | 作用 |
| --- | --- |
| `meru/templates/base`、`custom` | 全局导航、搜索、侧栏共用操作与资源加载 |
| `meru/templates/explore`、`user`、`org`、`admin` | 探索、登录、工作台、通知、个人主页、组织与各级设置 |
| `meru/templates/repo` | 仓库侧栏、文件列表、工单、合并请求、差异工具栏和工作流列表 |
| `meru/templates/status`、`swagger` | 独立错误页面和 API 文档的外层样式 |
| `meru/public/assets/css/meru.css` | 全站浅色与深色变量、响应式布局、表单、列表、对话框、代码与任务日志 |
| `meru/public/assets/js/meru.js` | 搜索与侧栏快捷键、目录筛选、评审文件定位、运行状态汇总 |
| `meru/public/assets/js/meru-preview.js`、`meru/public/assets/nanorp/embed.html`、`embed.css` | 文件预览、图层面板和响应式布局 |
| `web_src/js/components/WorkflowGraph.vue` | 通过 Meru 主题标记启用阶段视图，根据原生依赖图层级分组，沿用任务状态和日志链接 |

顶部栏和侧栏都相对视口固定，正文为顶部栏预留高度，并限制文档边界的纵向回弹。评审工具栏根据实际高度为代码定位预留空间。阶段视图用于快速查看同一依赖层级的任务，同列任务的实际调度由 Gitea 和 Runner 决定。

## 检查

以下浏览器测试使用本机示例数据和已安装的 Chrome。工作流、评审、合并面板刷新和滚动测试也可在命令前加 `WEBKIT=1`。页面检查覆盖访客和管理员路径、四种窗口宽度及两种配色。评审检查使用两个账户核对按钮权限，不提交评审。滚动检查模拟 119 像素的页面位移，并执行快速双向滚动。物理触控板回弹仍需在目标设备上确认。

```sh
node meru/tests/pages.cjs
node meru/tests/navigation.cjs
node meru/tests/images.cjs
node meru/tests/workflows.cjs
node meru/tests/review.cjs
node meru/tests/lifecycle.cjs
node meru/tests/merge-refresh.cjs
node meru/tests/scroll.cjs
make test-frontend PLAYWRIGHT_BROWSERS=chromium
```

`lifecycle.cjs` 使用 Waypoint 的历史运行验证评审入口、中文检查状态和失败日志。`merge-refresh.cjs` 利用开发模式首次加载时的刷新，在 Atlas 合并表单输入草稿后再放行响应，核对草稿是否保留，最后取消表单。两个脚本均不创建提交或执行合并。

升级 Gitea 时应对照同名上游模板，核对权限判断、表单字段、组件初始化属性及导航链接，并检查工作流图的数据结构和布局计算。
