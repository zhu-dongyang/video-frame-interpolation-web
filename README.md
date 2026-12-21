# 在线视频智能补帧工具 · 前端

React + Vite 前端，负责视频上传、信息展示、目标帧率选择、进度轮询、结果预览与下载。补帧由后端完成，本项目的所有 API 请求指向后端服务。

## 配套仓库

本项目独立成一个 GitHub 仓库，本 README 即仓库首页。需与后端仓库配合使用：

- **后端**：`https://github.com/YOUR_NAME/video-frame-interpolation-server`

> 上传前把 `YOUR_NAME` 替换为你的 GitHub 用户名或组织名。后端负责上传、补帧计算、进度与下载，前端所有 `/api` 请求指向它。

## 技术栈

- React 18 + Vite 6
- 纯 CSS（深色蓝紫科技感主题，移动端适配），无 UI 组件库
- 上传进度用 XMLHttpRequest，其余请求用 fetch
- 部署目标：Vercel

## 目录结构

```text
video-frame-interpolation-web/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── UploadPanel.jsx        # 点击/拖拽上传，上传进度
│   │   ├── VideoInfo.jsx          # 视频信息展示
│   │   ├── FrameRateSelector.jsx  # 目标帧率选择
│   │   ├── ProgressPanel.jsx      # 任务进度、状态、帧数
│   │   └── ResultPanel.jsx        # 结果预览与下载
│   ├── services/api.js            # 所有后端 API 封装
│   ├── App.jsx                    # 主流程与 1 秒轮询
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── package.json
└── vite.config.js
```

## 本地运行

```bash
npm install
npm run dev
```

默认 `http://localhost:5173`。Vite 已配置 `/api` 代理到 `http://localhost:3001`，因此开发环境无需设置环境变量、也不受跨域影响。需先启动后端。

生产构建：

```bash
npm run build     # 输出到 dist/
npm run preview   # 本地预览构建产物
```

## 环境变量

见 `.env.example`。

| 变量 | 说明 |
| --- | --- |
| `VITE_API_BASE_URL` | 后端 API 根地址。本地留空（走 Vite 代理）；部署到 Vercel 时填后端域名，如 `https://你的后端域名` |

前端 API 地址在 `src/services/api.js` 中统一读取该变量，末尾斜杠会自动去除。改动后端地址只需改这一处环境变量。

## API 依赖

后端需提供以下接口（详见后端 README）：

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/api/video/upload` | 上传视频，返回 videoId 与视频信息 |
| POST | `/api/video/interpolate` | 创建补帧任务 |
| GET | `/api/video/progress/:taskId` | 轮询进度（每秒 1 次） |
| GET | `/api/video/result/:taskId` | 获取结果下载地址 |
| GET | `/api/video/download/:taskId` | 下载结果视频 |
| DELETE | `/api/video/:videoId` | 删除视频及相关文件 |

上传分两阶段反馈：进度到 100% 表示数据已发完，此时切换为"正在解析视频…"（服务端 ffprobe 校验）； xhr 设 5 分钟总超时，网络中断或半开连接会明确提示，不会永久卡在 100%。

进度面板会显示本次补帧实际使用的运算后端标签：`GPU 加速`（绿色，`backend=cuda`）或 `CPU 模式`（`backend=cpu`）。该字段由后端 `/api/video/progress` 返回，取到后即固定显示，方便确认 GPU 是否真正生效。

## 局域网 / IP 访问

前端已监听所有网卡（`host: '0.0.0.0'`），并通过 `allowedHosts: true` 放行 IP 来源的 Host 校验——Vite 6 默认会拦截，缺少这项手机访问会看到 "Blocked request"。

1. 查本机局域网 IP（Windows 用 `ipconfig`），确保手机与电脑在同一网络、防火墙放行 5173 端口。
2. 手机浏览器访问 `http://<本机IP>:5173`，例如 `http://172.20.10.3:5173`。
3. 页面内 API 请求走相对路径 `/api`，经 Vite 代理转发到后端，浏览器侧始终同源。

若手机热点开启客户端隔离，设备间无法互访，需改用同一路由器网络。

## 部署（Vercel）

- 导入本仓库，框架预设选 Vite；
- 构建命令 `npm run build`，输出目录 `dist`；
- 环境变量设置 `VITE_API_BASE_URL=https://你的后端域名`；
- 后端已允许任意来源跨域访问，无需额外配置。
