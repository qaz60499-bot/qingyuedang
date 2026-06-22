# PROJECT_MAP

| Area | Path | Purpose |
| --- | --- | --- |
| App shell | `src/App.vue` | 首页、最近、设置、阅读器、编辑、搜索、导出面板入口 |
| Types and constants | `src/app/` | 文件格式、统一文档模型、默认设置、性能阈值 |
| File core | `src/file-core/` | 格式识别、文件指纹、大小展示、大小风险提示 |
| Parsers | `src/parsers/` | DOCX/XLSX/Markdown/HTML/CSV/JSON/TXT 本地解析适配器 |
| Editors | `src/editors/` | 源码/文字编辑后派生预览、JSON 校验 |
| Exporters | `src/exporters/` | DOCX/XLSX/CSV/MD/HTML/TXT/JSON Blob 导出 |
| Storage | `src/storage/` | IndexedDB 最近记录、草稿、设置和清理 |
| Security | `src/security/` | DOMPurify 清理、HTML sandbox srcdoc |
| Components | `src/components/` | 文件导入、JSON 树、分段控件、状态提示、导出面板 |
| Tests | `src/tests/` | 核心纯函数测试 |
| PWA/deploy | `vite.config.ts`, `public/_headers`, `public/_redirects` | PWA 缓存、Cloudflare Pages 静态部署、安全头 |
| Design system | `design-system/轻阅档/MASTER.md` | UI/UX 设计系统来源 |

## Main Entry Points

- `src/main.ts`: 注册 PWA Service Worker 并挂载 Vue 应用。
- `src/App.vue`: 当前第一版产品主流程。
- `src/parsers/index.ts`: 根据文件类型动态导入对应解析器，避免首屏一次加载全部格式库。

## Data Flow

1. 用户通过 `FileDropZone` 选择或拖放文件。
2. `file-core/detect.ts` 识别格式、计算指纹、生成元信息。
3. `parsers/index.ts` 调用格式适配器，输出 `ParsedDocument`。
4. `App.vue` 渲染阅读、卡片、表格、源码或 JSON 树。
5. 编辑变更经 `editors/documentEditing.ts` 或 `exporters/updateTableCell` 更新模型。
6. `storage/db.ts` 防抖保存 IndexedDB 草稿和最近记录。
7. `exporters/exportDocument.ts` 生成 Blob 并下载副本。

## Edit Targets

- 新增格式：添加 `src/parsers/parseXxx.ts`、扩展 `FileKind`、`SUPPORTED_FORMATS`、导出选项和 Reader 分支。
- 修改 UI：优先改 `src/App.vue` 与 `src/style.css`，通用小组件放 `src/components/`。
- 修改安全策略：改 `src/security/sanitize.ts` 与 `public/_headers`。
- 修改存储结构：改 `src/storage/db.ts` 并增加 Dexie 版本迁移。
