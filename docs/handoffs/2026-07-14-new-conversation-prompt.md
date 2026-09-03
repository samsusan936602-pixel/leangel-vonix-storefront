# 全新对话可直接粘贴的提示词

```text
[@product-design](plugin://product-design@openai-curated-remote)

请继续处理 D:\codex-project\web8 中的 LEANGEL VONIX storefront。先完整阅读：

1. docs/handoffs/2026-07-14-leangel-vonix-storefront-handoff.md
2. .superpowers/sdd/catalog-trust-product-discovery-review.md
3. 与本次任务直接相关的 docs/superpowers/specs/ 和 docs/superpowers/plans/ 文件

当前分支是 codex/adult-craft-store，基准 HEAD 为 94efa2ec9ec48eecd97930fb56f665feaf2482f1，工作树包含大量已验证但未提交的改动。不要覆盖、清理、重置或重新创建这些改动。

开始时只执行以下只读检查，并根据真实结果继续，不要假设工作树是干净的：

git status --short --branch
git diff --check
git diff -- src/data/real-catalog.json data/scraped/license-audit.json public/images

必须遵守以下边界：

- 不修改 src/data/real-catalog.json、data/scraped/license-audit.json 或 public/images。
- 保留 .playwright-cli/ 和 test-results/。
- 不执行 git add、暂存、commit、push、PR、部署、发布、git reset --hard、git checkout -- 或 git clean。
- 不调用支付、订单、邮件、库存、物流、部署或其他业务外部服务。
- 不把内部许可、证据、抓取状态或发布阻塞信息暴露给访客。
- 全部 100 个商品仍为 scraped-pending-license；不得宣称商业发布就绪。
- 正常审计应通过；publication audit 应在 100 项许可仍待处理时故意以退出码 1 失败。
- 未有明确且记录在案的路由变更时，构建必须保持 126/126 页面。
- 支付标识 Visa、Mastercard、American Express、PayPal、Apple Pay 仅作展示，不可点击，也不得暗示已接入支付处理能力。

当前已验证基线：

- 21 个测试文件，185/185 通过
- TypeScript 通过
- 构建 126/126 页面
- bundle audit 通过 39 个 JavaScript chunks
- 浏览器 QA 3/3 通过
- normal audit 退出码 0
- publication audit 按预期退出码 1，100 项许可待处理
- protected raw diff 为空
- 独立全范围复审 Critical 0 / Important 0 / Minor 0

工作方式：

- 使用适用的 superpowers 技能；若是实现或修复，采用聚焦的 RED/GREEN 测试。
- 若涉及界面或视觉，使用 product-design 工作流，先基于现有设计系统和截图进行对照，不要凭空重做设计。
- 先检查当前实现和相似组件，再做最小范围修改。
- 不重复已经完成的工作。
- 修改后按风险重跑聚焦测试；完成前执行完整相关门禁。
- 如需独立评审，使用 superpowers:requesting-code-review，审查完整脏工作树并将结果写回 .superpowers/sdd/catalog-trust-product-discovery-review.md。
- 最终报告准确的测试、类型检查、构建页数、浏览器 QA、审计结果、变更文件和截图，并再次说明剩余许可/法律/运营阻塞及未执行的 Git/部署操作。

本次新任务：

【在这里填写你的下一项具体需求】
```

