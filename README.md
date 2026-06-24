# 轻阅档

轻阅档是一款纯前端、无服务器的手机端多格式文件阅读与轻编辑工具。核心体验是“打开就能看，需要时再改”：文件在浏览器本地解析、搜索、编辑、保存草稿和导出副本，不上传服务器。

## 技术边界

- Vue 3 + Vite + TypeScript + PWA
- 静态部署到 Cloudflare Pages，不使用 Cloudflare Workers、数据库或后端 API
- 解析库通过 npm 打包，不使用运行时 CDN
- IndexedDB 保存最近记录、草稿、收藏、阅读位置和设置；不把用户文件上传到网络
- Service Worker 只缓存应用静态资源，不默认缓存导入文件
- 安装为受支持的 PWA 后，可从系统文件管理器选择“用轻阅档打开”

## 支持格式

| 格式 | 阅读 | 轻编辑 | 导出 |
| --- | --- | --- | --- |
| DOCX | 连续阅读、标题/段落/基础表格 | 基础文字 | DOCX、HTML、TXT |
| XLSX | 工作表、表格/卡片、筛选、排序、空列隐藏 | 单元格 | XLSX、CSV、筛选结果 |
| PDF | 浏览器内置连续阅读、缩放、页码、搜索 | 不支持 | 原文件在新窗口打开 |
| Markdown | 渲染预览/源码 | 源码 | MD、HTML、TXT |
| HTML | 清理后 sandbox 预览/源码/文本 | 源码 | HTML、清理 HTML、TXT |
| CSV | 表格/卡片、筛选、排序、空列隐藏 | 单元格 | CSV、XLSX、筛选结果 |
| JSON | 折叠树/源码 | 源码并校验 | JSON、TXT |
| Lottie | 动画预览、树、源码 | JSON 源码 | JSON、TXT |
| TXT | 纯净阅读 | 全文 | TXT |

PPTX、EPUB、普通 ZIP 等格式留作后续版本。DOCX 与 Markdown 阅读视图支持自动目录跳转。

## 本地开发

```bash
npm install
npm run dev
```

## 验证

```bash
npm ci
npm run check
npm run test
npm run build
```

`npm run build` 会先执行 `vue-tsc -b`，再生成生产静态资源。

## Cloudflare Pages

- Framework preset: Vite / Vue
- Build command: `npm run build`
- Output directory: `dist`
- 不需要环境变量、Workers、D1、KV 或 R2

仓库包含 `public/_headers` 与 `public/_redirects`，用于安全响应头、静态资源缓存和 SPA 回退。

## 隐私与安全机制

- 文件选择必须由用户主动触发
- 文件内容只进入浏览器内存、IndexedDB 草稿或导出 Blob
- HTML 使用 DOMPurify 清理，并放入 `iframe sandbox` 预览
- 导入 HTML、Markdown、DOCX 等内容中的脚本、表单、iframe、object/embed 和外部资源默认被阻止；`data:` 与 `blob:` 本地图片可显示
- 不提供远程图片开关，也不会为了外部图片放宽页面或 iframe 的 CSP
- 最近记录只保存文件元信息和草稿状态
- 设置页可清除最近记录和全部草稿，并显示浏览器本机存储的近似占用与持久化状态

## 已知限制

- DOCX 导出会重新生成基础文字文档，不承诺复杂排版完全保留
- XLSX 复杂公式、宏、图表和数据透视表不做完整重算或编辑
- PDF 使用浏览器内置阅读器，页码、搜索和缩放体验取决于浏览器；PDF 原文件不会写入草稿
- 系统“用轻阅档打开”依赖浏览器对 PWA File Handling API 的支持
- XLSX/CSV 解析最多载入前 5000 行、80 列，并显示原表行列数与截断提示
- 表格阅读使用每页 100 行的分页模式；筛选结果导出不受当前页限制
- ExcelJS 工作簿加载本身无法库级中断；取消解析后会忽略结果，不覆盖当前文档
- 重新打开最近记录需要有本机草稿；出于隐私，不保存原始文件二进制
- 旧版 `.xls` 暂不支持，请先另存为 `.xlsx`
