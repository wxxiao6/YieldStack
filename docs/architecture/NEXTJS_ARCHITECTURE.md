# YieldStack Next.js 架构设计

## 一、架构目标

YieldStack 使用 Next.js 构建完整 H5 移动端 APP。

架构目标：

1. 登录后使用。
2. 资产数据保存到数据库。
3. 数据按用户账号隔离。
4. 首页定位为“当日动态更新中心”，优先展示基金、黄金等动态资产的今日变化。
5. 银行存款收敛在到期提醒和统计页中。
6. 收益计算稳定、可测试、可解释。
7. 适合 AI 基于 spec 持续迭代。

## 二、技术栈

### 1. 应用框架

使用 Next.js App Router。

原则：

1. 默认使用 Server Components。
2. 表单、筛选、图表、弹窗、即时反馈使用 Client Components。
3. 页面级数据读取优先在服务端完成。
4. 数据变更通过 Server Actions 或服务端 API 完成。

### 2. 语言与样式

1. TypeScript
2. Tailwind CSS
3. 组件化设计系统
4. 可选 shadcn/ui 作为基础组件来源
5. 图标使用统一图标体系，优先保持设计稿中的实心金融图标风格

### 3. 登录与数据库

使用 Supabase Auth + Supabase Postgres。

原因：

1. 同时解决登录和数据库。
2. 支持 Row Level Security。
3. 适合用户级数据隔离。
4. 适合快速构建个人资产类产品。

运行时不允许在 Supabase 未配置时回退到本地 mock、内存数据或 demo 用户。未配置数据库环境变量时，登录页展示配置提示，登录后页面不得显示任何资产数据。

如果后续不使用 Supabase，也必须先更新架构 spec，并保留同等能力：

1. 用户认证
2. 服务端 session 校验
3. 数据库持久化
4. 用户级数据隔离
5. 权限策略

## 三、应用分层

建议目录结构：

```text
app/
  (auth)/
    login/
    register/
  (app)/
    page.tsx
    assets/
    assets/new/
    assets/[id]/
    assets/[id]/edit/
    dynamic-assets/
    price-update/
    stats/
    settings/

components/
  ui/
  layout/
  charts/
  asset/
  forms/

features/
  auth/
  dashboard/
  assets/
  funds/
  deposits/
  gold/
  stats/
  settings/

domain/
  assets/
  calculations/
  dates/
  money/

server/
  auth/
  db/
  actions/
  queries/

lib/
  format/
  validators/
  constants/

docs/
  README.md
  product/
  architecture/
  development/
  operations/
  specs/
  assets/
    ui/
```

分层规则：

1. `app` 只负责路由和页面组合。
2. `components` 只负责可复用 UI。
3. `features` 负责业务模块组织。
4. `domain` 负责纯业务规则和计算。
5. `server` 负责认证、数据库查询和数据变更。
6. `lib` 放通用工具。
7. `docs` 按产品、架构、开发、运维、任务 spec 和 UI 资产分类维护，统一入口见 `docs/README.md`。

## 四、核心路由

### 1. 登录前

`/login`

功能：

1. 输入账号和密码。
2. 登录成功后进入首页。
3. 登录失败展示错误；邮箱未确认和请求频率过高时展示对应提示。
4. 已登录用户访问时跳转首页。

`/register`

功能：

1. 创建账号。
2. 初始化用户 profile。
3. Supabase 已创建 session 时进入首页。
4. Supabase 要求邮箱确认时返回登录页，并提示用户先完成邮箱验证。

### 2. 登录后

`/`

首页收益检查台：

1. 资产收益驾驶舱（总资产、今日盈亏、行情更新进度）
2. 按主题展示行情资产（纳斯达克100、黄金、其他基金）
3. 唯一的更新今日行情入口
4. 稳息资产到期提醒
5. 跳转完整统计页入口

`/assets/themes/[themeKey]`

主题明细：

1. 同主题行情资产明细
2. 多平台、多基金代码合并查看
3. 每项资产展示基金代码、平台、份额、当前价格、日收益和更新状态
4. 进入 QDII 额度监控入口

`/assets`

资产列表：

1. 全部资产
2. 基金资产
3. 银行存款
4. 黄金资产
5. 按类型和平台筛选

`/assets/new`

添加资产入口：

1. 选择基金
2. 选择银行存款
3. 选择黄金

`/assets/new/fund`

添加基金。

`/assets/new/deposit`

添加存款。

`/assets/new/gold`

添加黄金。

`/assets/[id]`

资产详情。

`/assets/[id]/edit`

编辑资产基础信息。

`/price-update`

统一更新行情：

1. 基金净值更新
2. 黄金金价更新
3. 今日更新进度
4. 待更新资产优先展示

`/qdii-quota`

QDII 额度监控：

1. 按基金代码和平台展示额度关注项
2. 当前阶段可从基金资产派生待记录列表
3. 不参与首页收益台账分类

`/stats`

统计分析。

`/settings`

用户与数据管理。

## 五、数据模型

### 1. profiles

用户扩展信息。

字段：

1. `id`
2. `user_id`
3. `nickname`
4. `avatar_url`
5. `created_at`
6. `last_login_at`

### 2. platforms

平台或银行。

字段：

1. `id`
2. `user_id`
3. `name`
4. `type`
5. `created_at`

平台类型：

1. fund_platform
2. bank
3. gold_platform
4. other

### 3. assets

资产主表。

字段：

1. `id`
2. `user_id`
3. `type`
4. `name`
5. `platform_id`
6. `status`
7. `note`
8. `asset_info_updated_at`
9. `price_info_updated_at`
10. `created_at`
11. `updated_at`

资产类型：

1. fund
2. deposit
3. gold

### 4. fund_assets

基金资产扩展表。

字段：

1. `asset_id`
2. `fund_code`
3. `shares`
4. `cost_amount`
5. `current_nav`
6. `nav_date`

### 5. deposit_assets

银行存款扩展表。

字段：

1. `asset_id`
2. `deposit_type`
3. `principal`
4. `annual_rate`
5. `start_date`
6. `end_date`
7. `interest_mode`
8. `auto_rollover`

### 6. gold_assets

黄金资产扩展表。

字段：

1. `asset_id`
2. `gold_type`
3. `grams`
4. `buy_price`
5. `current_gold_price`
6. `price_date`

### 7. asset_price_updates

动态资产价格更新记录。

字段：

1. `id`
2. `user_id`
3. `asset_id`
4. `asset_type`
5. `price_value`
6. `price_date`
7. `source`
8. `created_at`

用途：

1. 记录基金净值更新。
2. 记录黄金价格更新。
3. 支撑价格更新时间。
4. 支撑首页动态收益台账的日收益计算。
5. 支撑后续趋势图。

### 8. asset_snapshots

资产快照。

V1.1 开始使用。

字段：

1. `id`
2. `user_id`
3. `snapshot_date`
4. `total_value`
5. `fund_value`
6. `deposit_value`
7. `gold_value`
8. `total_profit`
9. `created_at`

用途：

1. 总资产趋势
2. 收益趋势
3. 月度资产报告

## 六、权限模型

所有资产相关表必须包含 `user_id` 或能通过 `asset_id` 关联到 `user_id`。

权限规则：

1. 用户只能读取自己的数据。
2. 用户只能新增自己的数据。
3. 用户只能修改自己的数据。
4. 用户只能删除自己的数据。
5. 服务端操作必须校验当前 session。
6. 数据库层必须启用 Row Level Security。

关键原则：

资产数据隔离不能只依赖前端筛选，必须由服务端和数据库共同保证。

## 七、核心数据流

### 1. 登录数据流

```text
用户输入账号密码
-> 服务端认证
-> 获取 session
-> 读取 profile
-> 进入首页
-> 首页读取当前用户资产数据
```

### 2. 首页数据流

```text
服务端获取当前用户
-> 查询 assets 与扩展表
-> 查询 asset_price_updates 价格历史
-> 计算当前市值和收益
-> 按投资主题计算动态资产日收益
-> 查询动态资产价格更新时间
-> 查询存款到期提醒
-> 返回首页展示模型
```

### 3. 新增资产数据流

```text
用户填写表单
-> 表单校验
-> Server Action 校验 session
-> 写入 assets 主表
-> 写入对应扩展表
-> 基金写入 fund_code
-> 写入初始价格记录，适用于基金和黄金
-> 返回资产列表或详情
```

### 4. 更新价格数据流

```text
用户选择动态资产
-> 输入新净值或金价
-> Server Action 校验 session
-> 更新扩展表当前价格
-> 写入 asset_price_updates
-> 更新 assets.price_info_updated_at
-> 重新计算收益
```

### 5. 删除资产数据流

```text
用户确认删除
-> Server Action 校验 session
-> 校验资产归属
-> 删除扩展表数据
-> 删除资产主表
-> 返回资产列表
```

## 八、计算规则归属

计算逻辑必须放在 `domain/calculations`，不散落在页面组件中。

核心计算：

1. 基金当前市值
2. 基金收益
3. 基金收益率
4. 存款当前利息
5. 存款到期利息
6. 存款距离到期天数
7. 黄金当前市值
8. 黄金收益
9. 黄金收益率
10. 总资产
11. 总收益
12. 资产类型占比

## 九、UI 架构

当前 UI 基线：

1. `docs/assets/ui/YieldStack_UI设计稿_Skill新版_核心四屏.png`
2. `docs/assets/ui/YieldStack_UI设计稿_Skill新版_完整流程.png`

视觉原则：

1. 移动端优先。
2. iPhone App 风格展示。
3. 深绿色作为品牌主色。
4. 存款使用蓝色辅助色。
5. 黄金使用金色辅助色。
6. 卡片阴影克制。
7. 首页信息密度低于资产列表。
8. 动态资产优先，静态资产收敛。

组件族：

1. AppShell
2. BottomTabBar
3. AssetSummaryCard
4. AssetTypeCard
5. DynamicAssetCard
6. AssetListItem
7. AssetTypeTabs
8. AssetForm
9. PriceUpdateForm
10. StatsCard
11. DonutChart
12. PlatformBarChart
13. UserProfileCard

## 十、性能策略

遵循 Next.js 和 React 性能规范：

1. 服务端优先读取数据。
2. 避免页面级数据瀑布。
3. 独立查询并行执行。
4. 图表组件按需加载。
5. 表单组件保持客户端边界小。
6. 避免把大量数据传入 Client Components。
7. 长列表后续使用分页或虚拟列表。
8. 静态配置和格式化工具提升到模块级。

## 十一、安全策略

1. 登录态必须由服务端校验。
2. 所有 Server Actions 必须检查当前用户。
3. 所有数据库查询必须带用户边界。
4. 删除和清空数据必须二次确认。
5. 清空账号数据只影响当前用户。
6. 导出数据只导出当前用户数据。
7. 敏感操作记录到操作日志，V2.0。

## 十二、测试策略

### 1. 单元测试

重点测试：

1. 基金收益计算
2. 存款利息计算
3. 黄金收益计算
4. 资产汇总计算
5. 到期天数计算

### 2. 集成测试

重点测试：

1. 登录后读取资产
2. 新增基金写入数据库
3. 新增存款写入数据库
4. 新增黄金写入数据库
5. 更新价格写入记录
6. 删除资产只删除当前用户资产

### 3. E2E 测试

核心路径：

1. 注册 / 登录
2. 添加基金
3. 添加存款
4. 添加黄金
5. 更新价格
6. 查看首页
7. 查看统计
8. 导出数据
9. 退出登录

## 十三、开发顺序

建议按以下顺序实现：

1. 项目初始化
2. 设计 token 与基础 UI
3. 登录与用户信息
4. 数据库 schema 与权限策略
5. 资产主表与扩展表
6. 计算 domain 层
7. 首页
8. 资产列表
9. 添加资产
10. 更新价格
11. 资产详情与编辑删除
12. 统计页
13. 设置页
14. 数据导出
15. 测试与验收

## 十四、架构决策

1. 使用 Next.js App Router，而不是传统 SPA。
2. 使用服务端优先架构，而不是所有数据都在客户端请求。
3. 使用数据库作为资产数据事实源，而不是浏览器本地存储。
4. 使用用户级数据隔离，而不是单用户硬编码。
5. 使用 domain 层集中计算，而不是 UI 组件内临时计算。
6. 使用 spec 驱动 AI 开发，而不是需求口头传递后直接写代码。
7. 第一版部署优先使用 Vercel + Supabase + Cloudflare 的最低成本组合，详细方案见 `docs/operations/DEPLOYMENT.md`。
