# 轻阅档

轻阅档是一款纯前端、无服务器的手机端多格式文件阅读与轻编辑工具。核心体验是“打开就能看，需要时再改”：文件在浏览器本地解析、搜索、编辑、保存草稿和导出副本，不上传服务器。

## 技术边界

- Vue 3 + Vite + TypeScript + PWA
- 静态部署到 Cloudflare Pages，不使用 Cloudflare Workers、数据库或后端 API
- 解析库通过 npm 打包，不使用运行时 CDN
- IndexedDB 保存最近记录、草稿和设置；不把用户文件上传到网络
- Service Worker 只缓存应用静态资源，不默认缓存导入文件

## 支持格式

| 格式 | 阅读 | 轻编辑 | 导出 |
| --- | --- | --- | --- |
| DOCX | 连续阅读、标题/段落/基础表格 | 基础文字 | DOCX、HTML、TXT |
| XLSX | 工作表、表格/卡片、列排序 | 单元格 | XLSX、CSV |
| Markdown | 渲染预览/源码 | 源码 | MD、HTML、TXT |
| HTML | 清理后 sandbox 预览/源码/文本 | 源码 | HTML、清理 HTML、TXT |
| CSV | 表格/卡片 | 单元格 | CSV、XLSX |
| JSON | 折叠树/源码 | 源码并校验 | JSON、TXT |
| TXT | 纯净阅读 | 全文 | TXT |

PDF、PPTX、EPUB、ZIP 等格式留作后续版本。

## 本地开发

```bash
npm install
npm run dev
```

## 验证

```bash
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
- 导入 HTML 的脚本、表单、iframe、object/embed 和外部资源默认被阻止
- 最近记录只保存文件元信息和草稿状态
- 设置页可清除最近记录和全部草稿

## 已知限制

- DOCX 导出会重新生成基础文字文档，不承诺复杂排版完全保留
- XLSX 复杂公式、宏、图表和数据透视表不做完整重算或编辑
- 大表格首屏最多渲染 250 行，解析层限制行列以保护手机性能
- 重新打开最近记录需要有本机草稿；出于隐私，不保存原始文件二进制
- 旧版 `.xls` 暂不支持，请先另存为 `.xlsx`
