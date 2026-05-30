# YieldStack AI Spec-Driven 开发规范

## 一、开发模式定位

YieldStack 采用 AI 时代的规范驱动开发模式。

核心原则是：先定义规范，再让 AI 执行。Spec 是产品、设计、架构、数据和测试的共同事实源，代码只是 spec 的一次实现结果。

这个模式要摒弃传统开发流程中的几个低效习惯：

1. 不先写零散需求再直接开工。
2. 不用口头约定替代可追踪规范。
3. 不让 AI 直接根据模糊描述写代码。
4. 不把 UI、数据、权限、测试分散在不同人的脑子里。
5. 不把代码作为唯一事实源，spec 必须持续更新。

## 二、当前启用的开发 Skill 规范

本项目开发默认遵循以下已安装 Skill：

1. `build-web-apps:frontend-app-builder`
   用于 UI 设计、前端体验、视觉还原和交互质量控制。

2. `build-web-apps:react-best-practices`
   用于 React、Next.js、App Router、Server Components、数据获取和性能优化。

3. `build-web-apps:supabase-postgres-best-practices`
   用于 Postgres schema、索引、RLS、查询性能和数据库安全。

## 三、Spec 资产结构

后续开发必须维护以下规范资产：

1. 文档索引  
   文件：`docs/README.md`  
   内容：文档目录、职责边界、核心入口和维护规则。

2. 产品 Spec  
   文件：`docs/product/PRODUCT_SPEC.md`  
   内容：产品定位、用户、功能范围、资产类型、动态资产规则、登录与数据归属。

3. UI Spec  
   文件：
   - `docs/assets/ui/YieldStack_UI设计稿_Skill新版_核心四屏.png`
   - `docs/assets/ui/YieldStack_UI设计稿_Skill新版_完整流程.png`

   内容：页面结构、视觉风格、信息层级、主要状态。

4. 架构 Spec  
   文件：`docs/architecture/NEXTJS_ARCHITECTURE.md`  
   内容：Next.js 架构、模块边界、数据流、数据库设计、权限模型。

5. 开发 Spec  
   文件：`docs/development/AI_SPEC_DRIVEN_DEVELOPMENT.md`  
   内容：AI 协作流程、准入规则、验收规则。

6. 运维 Spec  
   文件：`docs/operations/DEPLOYMENT.md`  
   内容：部署架构、环境变量、备份策略、监控和升级路径。

7. 任务 Spec  
   后续每个开发任务应新增独立 spec，例如：  
   `docs/specs/002-auth-user-profile.md`

## 四、AI 开发工作流

### 0. Intent Triage 阶段

当用户提出“修改”“调整”“优化”“改一下”等请求时，AI 必须先判断用户意图属于以下哪一类：

1. 改 Bug：修复已经存在且不符合预期的行为、报错、数据错误、样式破损或回归问题。
2. 修改现有需求：改变已经定义过的产品、交互、UI、数据、权限、计算或验收规则。
3. 新增需求：增加新的页面、流程、能力、字段、状态、规则或验收标准。

如果意图是“修改现有需求”或“新增需求”，AI 必须先检查相关文档并同步更新文档，再进入实现。相关文档包括但不限于：

1. `docs/product/PRODUCT_SPEC.md`
2. `docs/architecture/NEXTJS_ARCHITECTURE.md`
3. `docs/README.md`
4. `docs/specs/*.md`
5. UI 设计稿或对应设计说明

如果是 Bug 修复，可以直接定位并修复；但修复过程中发现需求、架构或验收标准需要变化时，必须转为文档同步流程。

### 1. Intent 阶段

目标是明确“为什么做”。

产出：

1. 目标用户
2. 业务目标
3. 用户路径
4. 成功标准
5. 不做什么

AI 在该阶段只能提问、整理、补齐边界，不直接写代码。

### 2. Spec 阶段

目标是把需求变成可执行规范。

每个任务 Spec 必须包含：

1. 背景
2. 目标
3. 用户故事
4. 页面或接口范围
5. 数据读写规则
6. 权限规则
7. 状态与异常
8. 验收标准
9. 测试场景

Spec 没有完成前，不进入实现。

### 3. Design Contract 阶段

目标是让 UI 设计可被实现。

每个 UI 任务必须明确：

1. 对应设计图
2. 页面路径
3. 组件层级
4. 视觉 token
5. 交互状态
6. 空状态
7. 加载状态
8. 错误状态

AI 不允许随意发明新的页面结构或视觉风格。

### 4. Implementation 阶段

目标是按 spec 小步实现。

实现规则：

1. 每次只实现一个明确任务切片。
2. 优先使用 Server Components。
3. 只有表单交互、筛选、图表、弹窗等需要浏览器状态时才使用 Client Components。
4. 所有资产数据读写必须经过服务端逻辑。
5. 不使用浏览器本地存储作为资产数据源。
6. 数据写入必须绑定当前登录用户。

### 5. Verification 阶段

目标是验证实现是否忠于 spec。

每个任务完成前必须检查：

1. 功能是否符合任务 Spec。
2. UI 是否符合 UI Spec。
3. 数据是否写入数据库。
4. 权限是否按用户隔离。
5. 关键计算是否正确。
6. 页面是否有加载、空、错误状态。
7. 是否通过自动化测试或手动验收。

### 6. Spec Update 阶段

目标是让文档和实现保持一致。

如果实现过程中发现 spec 需要调整，必须先更新 spec，再调整代码。不能让代码悄悄偏离规范。

## 五、Definition of Ready

一个任务进入开发前，必须满足：

1. 已明确用户目标。
2. 已明确页面或模块范围。
3. 已明确数据读写对象。
4. 已明确权限和用户归属规则。
5. 已明确验收标准。
6. 已明确测试方式。
7. 已指定是否影响数据库 schema。
8. 已指定是否影响 UI 设计稿。

## 六、Definition of Done

一个任务完成时，必须满足：

1. 功能符合 Spec。
2. UI 符合设计图。
3. 数据保存到数据库。
4. 用户只能访问自己的数据。
5. 没有把资产数据保存到本地作为主数据源。
6. 关键收益计算有测试覆盖。
7. 表单有校验和错误提示。
8. 主要页面有加载和空状态。
9. 文档已同步更新。

## 七、AI Prompt 规范

后续每次让 AI 开发时，推荐使用以下结构：

```text
请基于以下 spec 实现：

Spec 文件：
- docs/specs/xxx.md
- docs/architecture/NEXTJS_ARCHITECTURE.md

目标：
实现 xxx 功能。

范围：
只修改 xxx，不修改 xxx。

验收：
1. ...
2. ...
3. ...

约束：
1. 使用 Next.js App Router。
2. 默认 Server Components。
3. 数据写入数据库。
4. 不使用本地存储保存资产数据。
5. 遵循当前 UI 设计稿。
```

涉及首页动态资产时，必须同时检查 `docs/specs/005-dashboard.md` 和 `docs/specs/007-price-update.md`，确认每日动态收益口径来自价格历史，而不是把累计收益当作当日收益展示。

## 八、项目级硬性规则

1. Next.js 是唯一应用框架。
2. TypeScript 是唯一业务代码语言。
3. 数据库是资产数据最终事实源。
4. 登录用户是所有资产数据的归属边界。
5. 资产数据禁止以 localStorage / IndexedDB 作为主数据源。
6. 计算逻辑必须集中在 domain 层，避免散落在 UI 组件中。
7. UI 必须以最新 Skill 版设计稿为准。
8. 任何新页面必须先有 spec，再实现。
9. 资产分类必须按资产类型、投资主题、平台、银行或用户自定义主题等资产属性划分；“已更新 / 待更新”“已确认行情盈亏 / 未确认行情盈亏”只能作为数据完整度状态提示，不能作为资产分类或收益分类依据。
10. 运行时禁止使用本地 mock、内存种子数据或 demo 用户作为资产数据 fallback；Supabase 未配置时必须显式提示配置数据库。
