# Design System

## Color Palette

### Primary Colors (绿色系 - 健康、自然)
- **Primary**: #2d6a4f (深绿 - 主要按钮、标题)
- **Primary Light**: #40916c (中绿 - hover状态)
- **Primary Dark**: #1b4332 (暗绿 - 强调文字)
- **Accent**: #52b788 (亮绿 - 进度条、高亮)
- **Accent Light**: #74c69d (浅绿 - 次要元素)
- **Accent Subtle**: #d8f3dc (极浅绿 - 背景、卡片)

### Neutral Colors (中性色)
- **Background**: #fafbfa (页面背景)
- **Surface**: #ffffff (卡片、面板)
- **Text**: #1a1a2e (主要文字)
- **Text Secondary**: #374151 (次要文字)
- **Text Muted**: #5c6370 (辅助文字)
- **Border**: #dce3df (边框)

### Semantic Colors (语义色)
- **Success**: #52b788 (成功状态)
- **Warning**: #f4a261 (警告、BMR强调)
- **Error**: #e76f51 (错误状态)
- **Info**: #48cae4 (信息提示)

## Typography

### Font Stack
```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans SC", sans-serif;
```

### Type Scale
- **H1**: 2xl-4xl (32-64px) - 页面标题
- **H2**: xl-2xl (24-32px) - 区域标题
- **H3**: lg-xl (20-24px) - 卡片标题
- **Body**: base (16px) - 正文
- **Small**: sm (14px) - 辅助文字
- **Caption**: xs (12px) - 标签、徽章

## Spacing Scale
- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px
- **2xl**: 48px
- **3xl**: 64px

## Border Radius
- **sm**: 8px (小元素)
- **md**: 12px (卡片、输入框)
- **lg**: 16px (大卡片)
- **xl**: 20px (特色卡片)
- **full**: 9999px (按钮、徽章)

## Shadows
- **sm**: 0 1px 2px rgba(0,0,0,0.05)
- **md**: 0 4px 6px -1px rgba(0,0,0,0.1)
- **lg**: 0 10px 15px -3px rgba(0,0,0,0.1)
- **xl**: 0 20px 25px -5px rgba(0,0,0,0.1)

## Components

### Cards
- 白色背景
- 12-16px 圆角
- 微妙阴影
- hover 时轻微上浮

### Buttons
- Primary: 渐变绿色背景
- 圆角 12px
- 内边距 12-24px
- hover 时上浮 2px

### Inputs
- 2px 边框
- 12px 圆角
- focus 时绿色边框 + 光晕

### Badges
- 圆角 20px
- 浅色背景 + 深色文字
- 12px 字体

## Motion
- **Duration**: 200-300ms
- **Easing**: cubic-bezier(0.4, 0, 0.2, 1)
- **Reduced motion**: 使用 prefers-reduced-motion 媒体查询

## Layout
- **Max width**: 1280px (主内容区)
- **Content width**: 768px (文章内容)
- **Sidebar**: 288px (侧边栏)
- **Mobile breakpoint**: 1024px
