# Spec：部署架构与成本控制

## 1. 背景

YieldStack 第一版需要以最低固定成本上线，同时保留登录、数据库持久化和用户级数据隔离能力。当前项目已经采用 Next.js App Router、Supabase Auth、Supabase Postgres 和 RLS，因此部署方案应优先复用现有架构，而不是引入自建服务器和额外运维负担。

## 2. 目标

1. 明确 YieldStack 第一版最低成本部署架构。
2. 明确应用、数据库、登录、DNS 和备份策略。
3. 明确免费档适用边界和升级触发条件。
4. 为后续正式上线提供可执行检查清单。

## 3. 用户故事

1. 作为产品维护者，我希望用最低月成本部署 YieldStack，先验证个人资产管理流程。
2. 作为开发者，我希望部署方案与当前代码架构一致，不为了部署重写认证和数据库层。
3. 作为用户，我希望我的资产数据即使在低成本部署下也能按账号隔离并持久保存。

## 4. 范围

本次包含：

1. 新增部署文档 `docs/operations/DEPLOYMENT.md`。
2. 明确 Vercel + Supabase + Cloudflare 的首选部署架构。
3. 明确环境变量、首次上线步骤、备份策略、监控口径和升级路径。
4. 在架构文档中引用部署文档。
5. 使用版本化 Supabase migrations 和 GitHub Actions 初始化、升级生产数据库。

本次不包含：

1. 修改业务代码。
2. 新增 Docker、云服务器或自建数据库实现。
3. 变更 UI 设计稿。

## 5. 页面与入口

涉及页面：

1. 路径：无新增页面。
2. 入口：仓库文档 `docs/operations/DEPLOYMENT.md`。
3. 返回：部署架构、服务选型和上线检查清单。

## 6. 数据模型

涉及数据表：

1. 无新增数据表。

读数据：

1. 部署后继续通过 Supabase Auth + Supabase Postgres 读取当前用户资产数据。

写数据：

1. 部署后继续通过现有 Server Actions 写入当前用户资产数据。

## 7. 权限规则

1. 部署方案必须保留 Supabase Auth。
2. 部署方案必须保留 Supabase RLS。
3. 生产环境不得使用本地 mock、内存数据或 demo 用户作为资产数据 fallback。
4. 生产环境变量不得提交到 Git。
5. GitHub Actions 只能通过 `supabase db push` 应用已提交的 migration，不得在 Vercel 构建阶段修改生产数据库。

## 8. 交互状态

需要覆盖：

1. 未配置 Supabase 环境变量时，登录页提示配置数据库。
2. Supabase 项目暂停或不可用时，应用应以错误状态呈现，不展示假资产数据。
3. 登录失效时，应用应要求重新登录。

## 9. UI 参考

设计稿：

1. 不涉及 UI 变更。

需要匹配的设计点：

1. 无。

## 10. 验收标准

1. `docs/operations/DEPLOYMENT.md` 存在并包含推荐架构。
2. 部署文档明确应用使用 Vercel，登录和数据库使用 Supabase，DNS 使用 Cloudflare。
3. 部署文档明确 Supabase 免费档限制、备份风险和升级触发条件。
4. 部署文档明确生产环境变量。
5. 部署文档明确首次上线步骤。
6. `docs/architecture/NEXTJS_ARCHITECTURE.md` 引用部署文档。
7. 首次 schema 保存为 `supabase/migrations/*.sql`，并纳入 Git 版本控制。
8. `.github/workflows/deploy-database.yml` 在 `main` 分支 migration 变化时执行 `supabase db push`。
9. Supabase CLI 配置位于 `supabase/config.toml`，不出现嵌套的 `supabase/supabase` 目录。

## 11. 测试场景

单元测试：

1. 无。

集成测试：

1. 无。

E2E 测试：

1. 文档完成后不触发 E2E 测试；真正部署时按 `docs/operations/DEPLOYMENT.md` 的上线步骤手动验收。

## 12. AI 实现约束

1. 本任务只更新文档。
2. 必须遵循 `docs/development/AI_SPEC_DRIVEN_DEVELOPMENT.md`。
3. 部署方案不得削弱登录、数据库持久化和用户级隔离。
4. 完成后同步更新相关 spec。
