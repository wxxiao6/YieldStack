# YieldStack 部署方案

本文档记录 YieldStack 第一版的最低成本部署架构。价格和免费额度会变化，本文中的额度信息以 2026-05-30 查询到的官方页面为基准；正式上线前应再次核对服务商价格页。

## 1. 部署目标

1. 尽量降低固定月成本。
2. 复用当前技术栈，不引入额外迁移成本。
3. 保留登录、数据库持久化和用户级数据隔离能力。
4. 适合个人使用、小规模灰度和早期验证。
5. 后续可以平滑升级到付费生产配置。

## 2. 推荐架构

```text
用户浏览器
  -> Cloudflare DNS / HTTPS
  -> Vercel 部署 Next.js
  -> Supabase Auth + Supabase Postgres + RLS
```

首选组合：

1. 应用部署：Vercel Hobby。
2. 登录和数据库：Supabase Free。
3. DNS 和 HTTPS：Cloudflare Free。
4. 文件存储：第一版暂不启用，除非后续新增头像、附件或导入文件能力。

当前项目已经使用 Next.js App Router、Supabase Auth、Supabase Postgres 和 RLS，因此该方案迁移成本最低。第一版不建议为了省一点平台费用而购买传统服务器自建数据库，因为会增加备份、安全更新、证书、数据库维护和故障处理成本。

## 3. 成本基线

最低成本起步：

1. Vercel Hobby：0 美元/月，适合个人项目和非商业小规模应用。Hobby 账号有使用上限，超限后通常需要等待额度周期恢复，不能按量购买额外用量。
2. Supabase Free：0 美元/月，包含 Supabase Auth、Postgres、API、RLS 等能力。免费档包含 500 MB database size、50,000 monthly active users、1 GB file storage、5 GB egress，但项目 1 周不活跃会暂停，且不包含自动备份。
3. Cloudflare DNS：0 美元/月。
4. 域名：按域名注册商单独计费，通常是年费。

官方参考：

1. Vercel Pricing：https://vercel.com/pricing
2. Vercel Hobby Plan：https://vercel.com/docs/plans/hobby
3. Supabase Pricing：https://supabase.com/pricing
4. Supabase Billing Docs：https://supabase.com/docs/guides/platform/billing-on-supabase
5. Cloudflare Pages Limits：https://developers.cloudflare.com/pages/platform/limits/
6. Cloudflare Workers Pricing：https://developers.cloudflare.com/workers/platform/pricing/

## 4. 服务选择

### 4.1 Next.js 应用

使用 Vercel 部署。

原因：

1. 对 Next.js App Router 支持最好。
2. 自动构建、预览部署、HTTPS 和 CDN 成本最低。
3. 当前项目有 Server Components 和 Server Actions，部署到 Vercel 不需要改架构。
4. 小流量个人项目可以从免费档开始。

注意：

1. Vercel Hobby 适合 personal、non-commercial 场景；如果要公开商业化或团队协作，应升级 Pro。
2. 不要在 Vercel 函数里保存本地文件或依赖本地持久化状态。
3. 生产环境变量必须在 Vercel Project Settings 中配置，不提交到 Git。

### 4.2 登录和数据库

使用 Supabase Auth + Supabase Postgres。

原因：

1. 当前代码和 schema 已经按 Supabase 设计。
2. Supabase Auth 负责登录态和用户身份。
3. Supabase Postgres 负责资产数据持久化。
4. Row Level Security 负责用户级数据隔离。
5. 不需要单独维护数据库服务器。

注意：

1. 免费档达到 database size 限制后会进入只读风险，应在接近 500 MB 前处理。
2. 免费档项目可能因长期不活跃暂停，个人使用可以接受，正式生产不应依赖该特性。
3. 免费档没有自动备份，资产数据有真实价值后应优先升级 Supabase Pro 或建立定期导出备份。

### 4.3 DNS 和域名

使用 Cloudflare 管理 DNS。

原因：

1. DNS、HTTPS、基础安全能力免费。
2. 后续可继续使用 Cloudflare 的缓存、安全规则或 Workers。
3. 与 Vercel 自定义域名接入简单。

注意：

1. 域名注册费不属于部署平台月费。
2. 如果目标用户主要在中国大陆，访问稳定性和备案要求需要单独评估。

## 5. 环境变量

生产环境至少配置：

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

配置位置：

1. 本地开发：`.env.local`。
2. Vercel 生产：Project Settings -> Environment Variables。

当前项目不使用本地 mock 资产数据作为运行时 fallback。未配置 Supabase 环境变量时，登录页应提示配置数据库，登录后页面不得展示任何假资产数据。

## 6. 首次上线步骤

1. 创建 Supabase 项目。
2. 在 GitHub Actions 中配置 Supabase 部署变量和密钥。
3. 将 `supabase/migrations/*.sql` 和 `.github/workflows/deploy-database.yml` 提交到 `main` 分支。
4. 由 GitHub Actions 执行 `supabase db push`，完成数据库初始化。
5. 在 Supabase Dashboard 确认 migration 成功，并确认业务表已经创建。
6. 确认 Auth 邮箱登录策略、站点 URL 和回调域名。
7. 在 Vercel 导入 Git 仓库。
8. 在 Vercel 配置 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`。
9. 执行首次部署。
10. 注册测试账号，验证登录、添加资产、编辑资产、更新行情和退出登录。
11. 绑定自定义域名。
12. 在 Cloudflare 配置 DNS 记录，并确认 HTTPS 正常。

### 6.1 GitHub Actions 数据库发布

Supabase 数据库初始化和升级由 GitHub Actions 负责，不在 Vercel 构建阶段执行，也不通过运行时请求触发。

仓库文件：

```text
.github/workflows/deploy-database.yml
supabase/config.toml
supabase/migrations/*.sql
```

GitHub Actions Secrets：

```text
SUPABASE_ACCESS_TOKEN
SUPABASE_DB_PASSWORD
```

GitHub Actions Variable：

```text
SUPABASE_PROJECT_ID
```

每次修改数据库结构时：

1. 使用 `supabase migration new <name>` 新增 migration。
2. 本地检查 migration 内容。
3. 提交 migration 到 Git。
4. 合并到 `main` 后，由 GitHub Actions 执行 `supabase db push`。

Vercel 只负责部署 Next.js 应用，不负责初始化或升级数据库。

## 7. 备份策略

免费档最低要求：

1. 每次重要版本上线前，在 Supabase Dashboard 导出 schema 和关键数据。
2. 至少每周手动导出一次资产数据。
3. 保留最近 3 份可恢复备份。

更稳妥的生产策略：

1. 升级 Supabase Pro，使用平台自动备份。
2. 定期执行 `pg_dump` 并保存到可信存储。
3. 恢复流程至少演练一次，不能只保存备份文件而不知道如何恢复。

## 8. 监控和告警

第一版最低成本监控：

1. 使用 Vercel Deployment Logs 和 Runtime Logs 查看应用错误。
2. 使用 Supabase Dashboard 查看数据库大小、API 用量和 Auth 用户量。
3. 上线后定期检查 Supabase database size，接近 400 MB 时开始清理或规划升级。
4. 记录所有生产环境变量变更时间和变更人。

后续增强：

1. 接入应用错误监控。
2. 增加数据库备份成功告警。
3. 增加关键 Server Actions 失败率监控。

## 9. 升级路径

继续免费档的条件：

1. 个人使用或小范围内测。
2. 数据库远低于 500 MB。
3. 可以接受免费项目暂停后手动恢复。
4. 可以接受手动备份。

升级 Vercel Pro 的条件：

1. 应用用于商业或正式对外服务。
2. 需要团队协作、更多构建资源或更长日志保留。
3. Hobby 用量上限影响正常访问。

升级 Supabase Pro 的条件：

1. 资产数据已经有真实价值，不能接受无自动备份。
2. 数据库接近 500 MB。
3. 不能接受项目因不活跃暂停。
4. 需要更高数据库资源、日志保留或生产保障。

考虑云服务器的条件：

1. 需要中国大陆备案和更稳定的大陆访问链路。
2. 需要完全自控数据库和运行环境。
3. 可以承担服务器安全、数据库备份、系统升级和故障处理成本。

若选择云服务器，建议最小配置从 2 vCPU / 2 GB RAM 起步，使用 Docker 部署 Next.js 和 Postgres，并额外配置自动备份、HTTPS、日志和系统安全更新。该方案固定月费可能不高，但运维成本明显高于 Vercel + Supabase。

## 10. 不采用的方案

第一版不采用以下方案：

1. 自建 PostgreSQL 作为默认方案。
2. 自建认证系统替代 Supabase Auth。
3. 使用浏览器本地存储作为资产主数据源。
4. 为了部署而移除 RLS 或绕过服务端 session 校验。
5. 引入 Redis、消息队列、对象存储等当前业务不需要的服务。
