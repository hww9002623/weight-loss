# 更新日志

## 2026-06-03 — 安全加固与可访问性修复

### 安全

- **XSS 防护升级**：`sanitizeHTML` 替换为 DOMPurify 白名单策略，解决 `javascript:` URI 绕过、黑名单不完整、运算符优先级 bug、`innerHTML` 解析风险等问题
- **安全头补全**：新增 CSP（Content-Security-Policy）、HSTS、Referrer-Policy、Permissions-Policy；移除已弃用的 X-XSS-Protection
- **API 路由加固**：
  - 内存速率限制（20 次/分钟/IP）
  - `chapterTitle`（200 字）和 `chapterContext`（50 条）长度限制
  - 用户输入用分隔符包裹，降低 prompt 注入风险
  - 隐藏上游服务错误细节，统一返回友好提示
  - 修复 `res.body!` 非空断言，改用安全判空

### 可访问性

- **焦点可见**：移除全局 `outline: none`，新增 `:focus-visible` 样式（`2px solid var(--accent1)`）
- **颜色对比度**：`--muted` 和 `--muted-light` 色值调整至 WCAG AA 标准（≥4.5:1）
  - 默认主题：`--muted` #7a736c → #6e6760，`--muted-light` #9a948e → #6e6862
  - Muscle 主题：`--muted` #7a6e60 → #655950，`--muted-light` #9a8e7e → #7a6e60
- **ARIA 属性**：
  - 侧边栏改为 `<nav>`，toggle 按钮添加 `aria-expanded`、`aria-controls`
  - 课程模块展开按钮添加 `aria-expanded`
  - 主题切换添加 `role="tablist"` / `role="tab"` / `aria-selected`
  - 进度条添加 `role="progressbar"` + `aria-valuenow/min/max`
  - 面包屑分隔符添加 `aria-hidden="true"`
  - 模块卡片添加 `aria-label`
  - 快照面板添加 `aria-hidden="true"`
  - AI 输入框添加 `aria-label`，错误提示添加 `role="alert"`
- **键盘操作**：Escape 键可关闭侧边栏
- **触摸目标**：所有交互元素最小尺寸调整至 44×44px
  - AI 发送按钮 28px → 44px
  - AI 关闭按钮 26px → 44px
  - 侧边栏开关 36/40px → 44px
  - 主题切换标签 21px → 44px

### 性能

- **移动端优化**：`backdrop-filter` 仅在 `@media (hover: hover)` 桌面设备启用，移动端使用纯色背景
- **移动端优化**：`@media (hover: none)` 隐藏全屏 noise 纹理层
- **流式响应优化**：AI 助手的 SSE 流式更新改用 `requestAnimationFrame` 节流，避免每秒 30-50 次全量重渲染

### 代码质量

- **AI 组件**：添加卸载时 `abort()` 清理、`mountedRef` 防止卸载后 setState
- **useNavigation**：
  - `sidebarSection` 类型从 `string` 改为联合类型
  - `openChapter` / `navigateToFlatChapter` 使用 ref 替代闭包，避免快速切换时标记完成丢失
  - 移除未使用的 `chapterProgress`、`allFlatChapters`、`showMobileNav` 返回值
- **清理**：删除未使用的 `MobileNav` 组件
- **依赖**：新增 `dompurify` + `@types/dompurify`

---

## 2026-06-03 — 主题切换动效修复

- 修复 CSS 变量在 snapshot 淡出期间翻转导致快照颜色错乱
- 修复 snapshotHTML 在切换完成后未清空
- 修复非 home 视图入场动画期间显示错误内容
- 修复首次访问未选择模块时 `activeModules` 为空导致崩溃
- 补全缺失的 `.snapshot-panel`、`.view-content-wrap.enter-waiting`、`.enter-animating` 等 CSS
- 移除约 200 行未使用的翻页动画 CSS
- 移除 14+ 装饰元素的 `will-change`，保留 6 个交互元素
- `useNavigation` 的 `setTimeout` 改用 `timeoutsRef` 统一清理
