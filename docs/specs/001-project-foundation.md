# Spec：项目基线与工程骨架

## 1. 背景

YieldStack 需要从产品方案和架构文档进入可持续开发状态。项目基线用于统一 Next.js、TypeScript、Tailwind、测试、目录结构和 AI Spec-Driven 开发方式。

## 2. 目标

完成后，项目可以启动、构建、测试，并具备后续功能开发所需的目录和基础配置。

## 3. 用户故事

1. 作为开发者，我希望项目有清晰目录边界，方便 AI 按 spec 逐步实现。
2. 作为开发者，我希望每次功能开发都有测试和构建入口，避免实现偏离。

## 4. 范围

本次包含：

1. Next.js App Router 项目基线。
2. TypeScript、Tailwind CSS、ESLint、Vitest 配置。
3. `app`、`components`、`domain`、`server`、`lib`、`docs/specs` 目录。

本次不包含：

1. 自动抓取基金净值或金价。
2. 原生 App 打包。

## 5. 页面与入口

涉及页面：

1. 路径：全局应用骨架。
2. 入口：`app/layout.tsx`、`app/(app)/layout.tsx`、`app/(auth)`。
3. 返回：登录后回到首页。

## 6. 数据模型

涉及数据表：

1. 暂不直接写业务表。

读数据：

1. 后续页面从服务端读取。

写数据：

1. 后续通过 Server Actions 写入。

## 7. 权限规则

1. 登录后页面必须经过 session 校验。
2. 未登录只能访问 `/login` 与 `/register`。
3. 服务端必须保留用户身份边界。

## 8. 交互状态

需要覆盖：

1. 初始状态
2. 加载状态
3. 空状态
4. 成功状态
5. 错误状态
6. 权限失效状态

## 9. UI 参考

设计稿：

1. `docs/assets/ui/YieldStack_UI设计稿_Skill新版_核心四屏.png`
2. `docs/assets/ui/YieldStack_UI设计稿_Skill新版_完整流程.png`

需要匹配的设计点：

1. 移动端 H5 容器。
2. 底部四栏导航。
3. 绿色主视觉和金融资产卡片风格。

## 10. 验收标准

1. `pnpm dev` 可启动。
2. `pnpm typecheck` 可执行。
3. `pnpm test` 可执行。

## 11. 测试场景

单元测试：

1. 工程测试入口正常运行。

集成测试：

1. 应用布局能渲染登录页和首页。

E2E 测试：

1. 用户可打开移动端首页骨架。

## 12. AI 实现约束

1. 使用 Next.js App Router。
2. 默认 Server Components。
3. 数据变更使用服务端逻辑。
4. 不使用本地存储保存资产数据。
5. 必须遵循 `docs/architecture/NEXTJS_ARCHITECTURE.md`。
6. 完成后同步更新相关 spec。
