# LEANGEL VONIX Storefront 工作交接

交接日期：2026-07-14  
工作区：`D:\codex-project\web8`  
分支：`codex/adult-craft-store`  
当前 HEAD：`94efa2ec9ec48eecd97930fb56f665feaf2482f1`

## 1. 当前结论

当前脏工作树内的目录可信度、商品展示、价格覆盖、购物车、订单请求式结账、商品详情、同类商品发现、正式英文文案和页脚支付标识工作均已实现并验证。

这是一份经过验证的本地前端实现，但**不能宣称商业发布就绪**。全部 100 个商品仍为 `scraped-pending-license`，许可、法律和运营批准尚未完成。发布审计必须继续保持失败关闭状态，直到真实权限记录齐备。

独立全范围复审结论：

- Critical：0
- Important：0
- Minor：0

完整复审报告：`.superpowers/sdd/catalog-trust-product-discovery-review.md`

## 2. 已完成的主要工作

### 2.1 目录、许可与发布边界

- 保留 100 个真实抓取商品及其原始证据，不修改原始来源文件。
- 使用内部许可台账和审计脚本维护发布阻塞。
- 生成面向访客的 `src/data/public-catalog.json`，剥离内部来源、许可和证据字段。
- 15 个经商家批准的原零价变体通过类型化覆盖统一显示为 `$9.90 USD`。
- 正常审计可用于日常质量检查；发布审计在 100 项许可仍待处理时必须以非零退出。

### 2.2 商品、变体、购物车与结账

- 商品价格、SKU、可用性和变体身份均重新从有效目录解析，避免调用方或本地持久化数据篡改。
- 商品详情采用 Workshop Ledger 版式，保留真实商品图、来源支持的描述和事实。
- 购物车和快速添加保留规范商品身份与变体 SKU。
- 结账仅生成短期、非持久化的 `Order request ready` 状态。
- 购物车不会因订单请求而清空。
- Customer Care 负责后续确认可用性、付款安排和交付。
- 不声称订单已接受、支付已授权、邮件已发送、库存已预留、商品已发货或履约完成。

### 2.3 商品发现与媒体查看器

- 同类商品发现是确定性的，只使用相同分类，排除当前商品并保持稳定顺序。
- 不包含销量、热门、评分、个性化或推荐算法等未经证实的说法。
- 商品大图查看器复用规范商品图，支持对话框语义、焦点进入与恢复、Tab 焦点循环、Escape/背景/关闭按钮退出、滚动锁和减弱动效。

### 2.4 正式访客文案

- 移除了“仅供浏览”“浏览器本地购物车”“不接受订单或支付”“前端演示”等非正式或实现层话术。
- 保留正式零售语气，同时不虚构后台、支付、账户、邮件、库存、物流或履约能力。
- 所有主要访客表面保持英文输出。
- 页脚、政策、商家法定名称、地址、电话和美国服务范围保持一致。

### 2.5 页脚支付标识

- 显示 Visa、Mastercard、American Express、PayPal 和 Apple Pay。
- 使用 `@icons-pack/react-simple-icons@13.13.0` 的真实品牌轮廓。
- 标识为暖白、低对比度、最大 18px 高，直接融入版权底栏。
- 没有白色卡片、嵌套面板、链接、按钮、点击、悬停或 Tab 停靠点。
- 桌面和 390px 移动端均已进行原始分辨率视觉检查。

## 3. 最新验证证据

以下结果均来自最终实现后的新鲜运行：

- `npm test`：21 个测试文件，185/185 通过。
- `npm run typecheck`：通过。
- `npm run build`：通过，静态导出 126/126 页面。
- `npm run catalog:audit:bundle`：通过，共检查 39 个 JavaScript chunks。
- 生产浏览器 QA：3/3 通过，包含桌面长流程、移动端和 reduced-motion 场景；最终完整运行耗时约 4.4 分钟。
- `npm run catalog:audit`：退出码 0。
- `npm run catalog:audit:publication`：按预期退出码 1，报告 100 项商品许可仍待处理。
- `git diff --check`：退出码 0。
- Git index 相对 HEAD 无变化，没有暂存内容。
- 受保护原始文件差异：退出码 0。
- `.playwright-cli/` 与 `test-results/` 均仍存在。

正常审计当前报告：

- Products：100
- Pending commercial-use rights：100
- Truncated copy：40
- Missing descriptions：0
- Missing verified materials：100
- Missing verified includes：100
- Missing skill levels：56
- Missing project times：100
- Invalid permission records：0
- Publication ready：no

## 4. 不得破坏的边界

后续对话必须继续遵守：

1. 不修改 `src/data/real-catalog.json`、`data/scraped/license-audit.json` 或 `public/images`，除非用户明确授权新的原始证据导入流程。
2. 不删除 `.playwright-cli/` 或 `test-results/`。
3. 不执行 `git add`、暂存、commit、push、PR、部署或发布，除非用户在新对话中明确授权。
4. 不执行 `git reset --hard`、`git checkout --`、`git clean` 或其他可能覆盖当前脏工作树的操作。
5. 不调用支付、订单、邮件、库存、物流、部署或其他业务外部服务。
6. 不把内部许可、证据、抓取状态或发布阻塞字段暴露给访客 bundle。
7. `scraped-pending-license` 仍存在时，不得宣称商业发布就绪。
8. 不把支付标识变成链接或支付能力声明；它们当前只是商家确认接受方式的展示。

## 5. 受保护状态

最终检查确认以下路径没有 diff：

- `src/data/real-catalog.json`
- `data/scraped/license-audit.json`
- `public/images`

以下未跟踪目录必须保留：

- `.playwright-cli/`
- `test-results/`

## 6. 关键文件入口

目录和权限：

- `config/catalog-permissions.json`
- `config/catalog-price-overrides.json`
- `src/config/catalog-overrides.ts`
- `scripts/catalog-audit.mjs`
- `scripts/generate-public-catalog.mjs`
- `scripts/catalog-bundle-audit.mjs`
- `docs/catalog-rights-and-content-workflow.md`

目录与商品行为：

- `src/lib/catalog.ts`
- `src/lib/catalog-public.ts`
- `src/lib/catalog-overrides.ts`
- `src/lib/product-discovery.ts`
- `src/components/product-card.tsx`
- `src/components/product-detail.tsx`
- `src/components/related-products.tsx`
- `src/components/product-media-viewer.tsx`

购物车和结账：

- `src/lib/cart.ts`
- `src/store/cart-store.ts`
- `src/lib/checkout.ts`
- `src/components/cart-drawer.tsx`
- `src/components/checkout-form.tsx`

正式文案和政策：

- `src/content/policies.ts`
- `src/lib/visitor-copy.test.ts`
- `src/app/page.tsx`
- `src/app/about/page.tsx`
- `src/app/accessibility/page.tsx`
- `src/app/privacy-choices/page.tsx`

页脚支付标识：

- `src/components/payment-marks.tsx`
- `src/components/payment-marks.test.tsx`
- `src/components/footer.tsx`
- `src/app/globals.css`

QA 与评审：

- `qa/production-storefront.spec.js`
- `design-qa.md`
- `.superpowers/sdd/catalog-trust-product-discovery-review.md`

## 7. 视觉证据

页脚支付签名：

- `qa/screenshots/production-footer-1440x1000.png`
- `qa/screenshots/production-footer-390x844.png`
- `qa/screenshots/payment-footer-v4-comparison.png`

商品与发现：

- `qa/screenshots/production-product-workshop-1440x1024.png`
- `qa/screenshots/production-product-viewer-1440x1024.png`
- `qa/screenshots/production-product-discovery-1440x1200.png`
- `qa/screenshots/production-product-discovery-390x844.png`
- `qa/screenshots/production-product-390x844.png`

正式文案和流程：

- `qa/screenshots/production-contact-1440x1000.png`
- `qa/screenshots/production-privacy-1440x1000.png`
- `qa/screenshots/production-terms-1440x1000.png`
- `qa/screenshots/production-shipping-1440x1000.png`
- `qa/screenshots/production-returns-1440x1000.png`
- `qa/screenshots/production-checkout-1440x1000.png`
- `qa/screenshots/production-confirmation-1440x1000.png`

## 8. 新对话启动检查

新对话开始后，先执行只读检查：

```powershell
git status --short --branch
git diff --check
git diff -- src/data/real-catalog.json data/scraped/license-audit.json public/images
Test-Path .playwright-cli
Test-Path test-results
```

然后完整阅读：

1. 本交接文档。
2. `.superpowers/sdd/catalog-trust-product-discovery-review.md`。
3. 与新任务直接相关的 `docs/superpowers/specs/` 和 `docs/superpowers/plans/` 文件。

不要重复已经完成的实现或重新生成原始目录。只有在新任务会影响现有行为时，才增加聚焦的 RED/GREEN 测试并重跑受影响门禁。

## 9. 完整门禁命令

```powershell
npm test
npm run typecheck
npm run build
npm run catalog:audit
npm run catalog:audit:bundle
npm run catalog:audit:publication
git diff --check
git diff --exit-code -- src/data/real-catalog.json data/scraped/license-audit.json public/images
git status --short --branch
```

预期：除 `catalog:audit:publication` 必须在许可未完成时退出 1 外，其余门禁均应通过；构建保持 126/126 页面，除非新任务明确且有文档记录地更改路由。

## 10. 后续工作建议

在没有新许可记录前，建议后续工作限定为本地前端、设计、可访问性、测试、文案校正或内部工作流改进。若要推进商业发布，必须先取得并记录商品图、商品文案和商业使用权限，再由法律与运营负责人确认政策、支付、税务、库存、订单、邮件、配送和履约流程。

不得通过删除、隐藏或放宽发布审计来绕过这些阻塞。

