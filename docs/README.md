# YieldStack 文档索引

`docs/` 是 YieldStack 项目的统一文档入口。除仓库级协作规则 `AGENTS.md` 外，产品、架构、开发、运维、任务 spec 和设计资产都归档在本目录中。

## 1. 目录结构

```text
docs/
  README.md
  product/
    PRODUCT_SPEC.md
  architecture/
    NEXTJS_ARCHITECTURE.md
  development/
    AI_SPEC_DRIVEN_DEVELOPMENT.md
  operations/
    DEPLOYMENT.md
  specs/
    000-template.md
    001-*.md
  assets/
    ui/
      README.md
      *.png
      *.svg
```

## 2. 文档职责

| 目录 | 用途 | 更新时机 |
| --- | --- | --- |
| `product/` | 产品定位、功能范围、业务规则和数据口径 | 产品需求发生变化时 |
| `architecture/` | 技术选型、应用分层、路由、数据模型和架构约束 | 技术方案或模块边界发生变化时 |
| `development/` | AI 协作流程、spec 驱动开发和验收规则 | 开发流程或协作规范发生变化时 |
| `operations/` | 部署、环境变量、备份和运维说明 | 上线方案或运行环境发生变化时 |
| `specs/` | 可追踪的任务 spec 与模板 | 新增需求或修改现有需求前 |
| `assets/ui/` | UI 设计稿、草图及其说明 | UI 结构或视觉方案发生变化时 |

## 3. 核心文档

1. 仓库级协作规则：[`../AGENTS.md`](../AGENTS.md)
2. 产品方案：[`product/PRODUCT_SPEC.md`](product/PRODUCT_SPEC.md)
3. Next.js 架构：[`architecture/NEXTJS_ARCHITECTURE.md`](architecture/NEXTJS_ARCHITECTURE.md)
4. AI Spec-Driven 开发规范：[`development/AI_SPEC_DRIVEN_DEVELOPMENT.md`](development/AI_SPEC_DRIVEN_DEVELOPMENT.md)
5. 部署方案：[`operations/DEPLOYMENT.md`](operations/DEPLOYMENT.md)
6. 任务 spec：[`specs/`](specs/)
7. UI 资产：[`assets/ui/`](assets/ui/)

## 4. 维护规则

1. 仓库根目录只保留项目入口文件、工程配置和 `AGENTS.md`，不新增业务文档或设计稿。
2. 新需求和需求调整必须先创建或更新 `specs/` 下的任务 spec，再进入实现。
3. 文档链接优先使用相对路径，代码注释或仓库规则中引用文档时使用从仓库根目录开始的路径。
4. UI 资产统一放入 `assets/ui/`；PNG 用于快速预览，SVG 用于保留可缩放源文件。
5. 新增任务 spec 使用三位数字编号和小写连字符命名，例如 `012-import-assets.md`。
6. 移动文档或资产时，必须同步更新仓库内全部引用。
