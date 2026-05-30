# Spec：数据库 Schema 与 RLS

## 1. 背景

资产数据是 YieldStack 的核心事实源，必须保存到数据库，并通过 Row Level Security 保证用户级隔离。

## 2. 目标

建立 profiles、platforms、assets、资产明细表、价格更新表、QDII 额度记录表和预留快照表，所有资产相关表按 `user_id` 或资产归属隔离。基金资产需要保存基金代码，以支撑多平台、多基金代码的同主题收益台账和 QDII 额度监控。

运行时数据库方案选用 Supabase Auth + Supabase Postgres。应用不允许在 Supabase 未配置时回退到本地 mock、内存数据或 demo 用户。

## 3. 用户故事

1. 作为用户，我希望所有资产只归我自己可见。
2. 作为开发者，我希望数据库结构能明确区分资产主表、类型明细和价格更新时间。
3. 作为用户，我希望每天记录不同平台、不同基金代码的 QDII 购买额度，避免把平台限额和基金持仓混在一起。

## 4. 范围

本次包含：

1. `profiles`
2. `platforms`
3. `assets`
4. `fund_assets`
5. `deposit_assets`
6. `gold_assets`
7. `asset_price_updates`
8. `qdii_quota_records`
9. `asset_snapshots` 预留
10. RLS policies 和关键索引

本次不包含：

1. 自动定时快照任务。
2. 外部行情源接入。

## 5. 页面与入口

涉及页面：

1. 路径：所有登录后页面。
2. 入口：Server Actions 与服务端查询。
3. 返回：当前用户资产数据。

## 6. 数据模型

涉及数据表：

1. `profiles`
2. `platforms`
3. `assets`
4. `fund_assets`
5. `deposit_assets`
6. `gold_assets`
7. `asset_price_updates`
8. `qdii_quota_records`
9. `asset_snapshots`

关键字段补充：

1. `fund_assets.fund_code` 允许为空，用于兼容历史数据。
2. 新增基金时必须写入 `fund_code`。
3. `asset_price_updates` 是首页日收益计算的价格历史来源。
4. `qdii_quota_records` 记录基金代码、平台、额度日期、额度金额和额度状态。
5. QDII 额度以 `user_id + fund_code + platform_name + quota_date` 唯一，前端保存后必须从数据库回显，不得用派生假额度替代。

读数据：

1. 通过当前 session 用户读取本账号资产。

写数据：

1. 新增、编辑、删除资产必须绑定当前 `user_id`。

## 7. 权限规则

1. 必须登录。
2. 只能读取当前用户数据。
3. 只能修改当前用户数据。
4. 服务端必须校验 session。
5. RLS policy 必须使用 `auth.uid()`。
6. `SECURITY DEFINER` 触发器函数不得向 `public`、`anon` 或 `authenticated` 角色开放 RPC 执行权限。
7. RLS policy 使用 `(select auth.uid())`，避免在每行重复计算当前用户。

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

1. 用户数据按账号隔离。
2. 用户账号与数据归属提示。
3. 资产更新后页面即时体现。

## 10. 验收标准

1. schema 通过 `supabase/migrations/*.sql` 保存，并由 GitHub Actions 执行 `supabase db push`。
2. 所有资产表启用 RLS。
3. 常用查询字段有索引。
4. 未配置 Supabase 环境变量时，应用不能展示本地 mock 资产数据。
5. 运行时代码不能从 `server/db/mock-store` 读取或写入资产。
6. QDII 额度页保存今日额度后，刷新页面仍能看到同一基金代码和平台下的额度状态与金额。

## 11. 测试场景

单元测试：

1. 无。

集成测试：

1. 当前用户新增资产后只能自己查询。
2. 删除资产只影响当前用户。
3. 新增基金后可读取基金代码。
4. 动态资产价格更新历史只返回当前用户数据。
5. QDII 额度记录只返回当前用户数据。

E2E 测试：

1. 两个账号资产互不可见。

## 12. AI 实现约束

1. 使用 Next.js App Router。
2. 默认 Server Components。
3. 数据变更使用服务端逻辑。
4. 不使用本地存储保存资产数据。
5. 必须遵循 `docs/architecture/NEXTJS_ARCHITECTURE.md`。
6. 完成后同步更新相关 spec。
