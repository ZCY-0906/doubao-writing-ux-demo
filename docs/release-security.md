# 发布安全与隐私清单

## 不得提交到公开仓库

- API Key、访问令牌、`.env`、本地密钥配置、证书和私钥。
- `task06d6-results-v1.jsonl`、`task06d6-api-errors-v1.jsonl`、完整原始模型响应及请求日志。
- `task06d6-v1-checkpoints/`、`.pending`、`.start.json`、`.done.json` 等执行状态文件。
- `blind-mapping.json`、`blind-reviewed.csv`、`blind-evaluation*.csv`、带人工评分或备注的工作簿。
- 私有输入集、评审标注、预期行为、硬失败规则及个人研究原始材料。
- 任何可能包含候选人、参与者、客户、员工或公司内部信息的文本。

## 浏览器端 API Key 风险

当前原型是浏览器端直连 API 的研究 Demo，没有服务端密钥代理。Key 不写入仓库不代表浏览器端调用具备生产级密钥隔离。公开展示时优先使用本地 Mock；如确需实测，仅使用单独、低额度、可撤销的临时 Key，并避免输入敏感内容。

## Git 历史检查

`.gitignore` 只能防止后续误提交，不能清除历史提交中的秘密。发布前应对整个 Git 历史执行 secret scan。若发现曾经提交过有效 Key，应先在供应商侧撤销 / 轮换，再处理仓库历史；不要只删除当前文件。

## 发布流程

1. 在当前 v4.2 提交上建立 `v4.2` 标签，保留原提交和历史。
2. 从 `main` 创建 `release/v5.0` 分支。
3. 只应用经过核验的增量，不覆盖原始实验文件。
4. 运行本仓库公开 Smoke 测试。
5. 执行 Git 历史 secret scan 和差异审查。
6. 检查公开 README 的每项数字都有来源，且清楚说明样本与局限。
7. 合并后创建 `v5.0` 标签 / Release；不要 squash 或重写历史。
