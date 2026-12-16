# Doubao AI Writing UX Demo · v5.0

**Context-preserving AI writing · Selection-scoped editing · Prompt engineering & evaluation**

一个围绕“AI 改写时，如何只修改用户授权的片段，而不误伤其他内容”展开的交互研究原型。项目从 v4.2 的单文件交互原型继续演进，增加了局部替换空白保护、自定义指令组装修复、Prompt A/B/C 对照实验、Prompt D 候选集成和独立留出集实验执行工具。

> **项目性质：研究与求职作品原型，不是生产级写作服务。** 本仓库公开的是原型代码、Prompt 设计和可公开复现的测试。原始模型响应、API 凭证、匿名映射、个人评分材料和评测标注不随仓库发布。

## 先看 Demo

- [v5.0 Demo（Prompt D + 严格 SSE 完整性校验）](./index-v5.0.html)：公开演示入口；对不完整、错误或截断的流式响应采取失败关闭策略。
- [Prompt D 冻结候选页](./index-d.html)：对应离线集成与留出实验使用的页面快照，保持原哈希，不作为本次 SSE 修复入口。
- [v4.2 交互基线（含 05A/05B 修复）](./index.html)：保留原型交互与历史实现，便于对照。

本地使用现代浏览器打开 HTML 文件即可体验。未填写 API Key 时使用本地模拟；不要在公开托管页面中输入生产密钥或真实敏感文本。

## 解决的问题

通用 AI 改写可能为了让表达更工整，删除用户原本希望保留的时间、人物、细节、条件或个人化表达。项目将改写范围从 Prompt 中的软性要求，转化为可见、可控的交互边界：

1. 用户明确选中允许改写的文本。
2. 完整上下文仅用于理解，不代表模型获得修改权限。
3. 客户端按原文选区偏移量保留前缀和后缀，只替换选中片段。
4. 候选进入“保留 / 还原”确认态，用户决定是否采纳。
5. 版本隔离、撤销和恢复降低反复试错成本。

## 核心能力

- 社交表达、职场催进度、通知浓缩等典型写作场景。
- 整段风格改写与选区局部改写两种交互入口。
- 划词 / 点词局部编辑、自定义修改要求。
- 非选区前后文锁定与 UTF-16 偏移拼接。
- 候选清洗、空白保护、无变化回退。
- 多版本隔离、待确认状态、撤销与恢复。
- 流式请求取消与过期响应防竞态。
- Prompt A/B/C/D 版本化设计与离线回归。

## 用户研究与可用性证据

原型早期研究包含 **10 名高校在校生、40 次配对任务**。同一参与者体验真实豆包纯对话基线与选区局部改写原型，任务顺序对半平衡。

| 指标 | 基线：真实豆包纯对话 | 原型：选区局部改写 |
|---|---:|---:|
| 草稿到满意完成率 | 55% | 75% |
| 平均任务耗时 | 82.25 秒 | 71.2 秒 |
| 最慢任务耗时 | 110 秒 | 99 秒 |
| 改坏用户未选内容 | 5 次 | 0 次 |

原型侧诊断指标：改写采纳 33/51（64.7%）、撤销 11/51（21.6%）、护栏触发 6/51（11.8%）。这些是小样本、特定任务下的方向性可用性证据，不代表统计显著，也不能外推为线上用户效果。护栏触发率是触发频率，不等于越界检测准确率。

## Prompt 实验与当前证据状态

### Prompt A/B/C

- 使用 50 个开发案例，每个 Prompt 版本各 50 条，共 150 条真实模型记录。
- 设计意图：B 相对 A 增加事实与范围约束；C 在 B 基础上增加上下文、条件关系和冲突优先级。
- 两位评审者对匿名输出进行独立评分；已有 19 条记录被标记为重点分歧复核。
- **本次公开包不发布原始响应、匿名映射或原始评分，也不宣称 A/B/C 的最终胜出版本。**最终聚合评分及裁决材料需完成脱敏和复核后另行发布。

### Prompt D

- Prompt D 是更严格的局部文本替换候选，重点约束改写范围、事实语义、专业术语和创意扩写边界。
- Prompt D System Prompt SHA-256：`e7011e03353272ca0bf4b12177af3d511ca0ccc94aee8e139a3e022186475cb8`。
- 离线集成阶段报告：79 条固定边界 / 拼接测试、50 条历史输出回放、8 条重点模拟；另有空白保护测试 20 条固定用例和 50 条历史回放。合计报告 207 项检查通过，0 项失败。测试使用模拟 DOM / SSE，不代表真实模型质量或真实浏览器验收。

### B/D 独立留出实验

- 使用 30 条独立合成留出案例，B 与 D 各 30 次，预注册总计 60 次调用。
- 执行截图显示 PowerShell 返回 `Completed: 60`；同一截图显示结果文件约 6.66 MB、API 错误文件 0 bytes。
- **由于完整原始 JSONL 尚未纳入本公开包，以上仅作为本地执行状态记录；本仓库不报告逐条成功率、模型质量分数、显著性检验或 B/D 胜负。**盲评与逐条结果审计完成后再发布脱敏统计。

原始需求与用户研究文档仍保留在 `docs/PRD.md`、`docs/user-research.md`、`docs/evaluation.md`、`docs/badcases.md` 和 `docs/iteration.md`。更完整的实验口径见 [`docs/experiment-status.md`](./docs/experiment-status.md) 和 [`docs/prompt-design.md`](./docs/prompt-design.md)。

## 目录

```text
doubao-writing-ux-demo/
├── README.md
├── index.html                         # v4.2 交互基线，含 05A/05B 修复
├── index-d.html                       # 冻结的 Prompt D 实验候选
├── index-v5.0.html                    # v5.0 Demo，严格 SSE 完整性校验
├── prompts/
│   ├── prompt-a.md
│   ├── prompt-b.md
│   ├── prompt-c.md
│   ├── prompt-d.md
│   ├── prompt-abc-hashes.json
│   └── prompt-d-hashes.json
├── docs/
│   ├── PRD.md                         # 原始产品需求文档，保留
│   ├── user-research.md               # 原始用户研究，保留
│   ├── evaluation.md                  # 原始可用性评估，保留
│   ├── badcases.md                    # 原始 Bad Case 文档，保留
│   ├── iteration.md                   # v1–v4.2 历史迭代，保留
│   ├── prompt-design.md               # Prompt A/B/C/D 设计
│   ├── experiment-status.md           # 实验状态与证据边界
│   ├── iteration-v5.0.md              # v5.0 迭代补充
│   └── release-security.md            # 发布安全与隐私
├── experiments/
│   └── public-results/README.md       # 公开结果口径与限制
├── tests/
│   └── regression/
│       ├── public-baseline-smoke.test.cjs
│       ├── public-prompt-d-smoke.test.cjs
│       └── public-sse-integrity.test.cjs
├── .gitignore
└── RELEASE_NOTES_v5.0.md
```

## 本地运行与测试

要求：Node.js 18+（仅运行测试时需要）。原型本身无需安装依赖。

```bash
# 打开 index-v5.0.html（推荐），或 index-d.html / index.html 进行对照

# 运行不访问网络的公开回归测试
node tests/regression/public-baseline-smoke.test.cjs
node tests/regression/public-prompt-d-smoke.test.cjs
node tests/regression/public-sse-integrity.test.cjs
```

测试使用本地 mock fetch / SSE，不会调用模型 API，也不会产生费用。

## 安全与使用限制

- 默认建议使用本地模拟模式。
- 当前原型是浏览器端直连兼容 OpenAI Chat Completions 协议的 API，没有服务端代理；用户输入的 API Key 会在浏览器请求中使用。不要把生产密钥放进公开 Demo，也不要输入真实个人、客户或公司敏感信息。
- 不要提交 `.env`、API Key、原始模型响应、真实请求日志、评审映射、原始评分 CSV、人工备注、私有标注和检查点文件。
- 客户端拼接保护可以确保未选区内容不被程序替换，但不能证明模型候选在语义上正确，也不能替代事实核查。
- 本项目尚未完成生产级安全、隐私、性能、可访问性和真实移动端兼容性评估。

## 版本与历史

v4.2 历史通过 Git 提交保留。v5.0 将后续修复、Prompt 工程和实验方法公开整理，不删除历史提交、不覆盖原始实验记录。发布前应在当前 v4.2 提交上建立 `v4.2` 标签，再通过独立发布提交 / 标签发布 v5.0。

## 项目定位

这是一个以用户研究驱动产品定义、以交互机制解决改写范围问题、以 Prompt 版本化和评测流程验证模型行为的 AI 产品原型。项目展示的是产品问题拆解、交互设计、Prompt 工程、实验设计、风险边界和证据管理，不宣称已达到生产级模型效果。
