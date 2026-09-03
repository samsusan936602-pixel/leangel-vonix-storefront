# voneliace.com 阿里云迁移与 Stripe 移除设计

## 目标

将现有 LEANGEL VONIX 静态网站部署到阿里云实例 `47.252.86.84`（Alibaba Cloud Linux 3），停止并移除旧 Stripe 支付通道，使网站以美元商品目录继续提供浏览；为后续接入新的支付通道保留清晰的服务器边界。

## 范围与保留策略

- 从网站源码、构建产物、Nginx 路由和服务配置中移除 Stripe 结账入口、Stripe API、Webhook 和 Stripe 环境变量。
- 在阿里云执行任何删除前，将旧站点/旧支付服务相关文件打包到 `/var/backups/voneliace/`，备份文件带时间戳，不覆盖已有备份。
- 不删除商品目录、图片、页面、订单/客服邮箱文案或其他与 Stripe 无关的业务内容。
- 不执行真实支付，不创建新的支付通道。

## 部署架构

- Next.js 以静态导出形式构建，产物上传到 `/var/www/voneliace.com`。
- Nginx 监听 80/443，80 重定向到 HTTPS，443 提供静态文件服务。
- 使用 Let's Encrypt 为 `voneliace.com` 与 `www.voneliace.com` 配置证书；若 DNS 尚未切换导致证书无法签发，先完成 DNS 切换并等待解析后再签发。
- 域名 A 记录指向 `47.252.86.84`；如存在旧实例指向，切换为新实例。
- 阿里云安全组保持 HTTP(80)、HTTPS(443) 可访问；SSH(22)仅保留当前管理来源范围（不因网站部署扩大 SSH 暴露范围）。

## 执行顺序

1. 在本地移除 Stripe 专用代码、脚本和前端入口，更新构建与测试；保留与未来支付无关的站点功能。
2. 构建静态产物并运行测试、类型检查、构建审计。
3. 登录阿里云，备份当前相关目录与服务配置；安装/确认 Nginx、证书工具和必要运行时。
4. 上传静态产物，配置 Nginx，验证配置并启动服务。
5. 更新 DNS 到阿里云公网 IP，等待解析；申请并安装 HTTPS 证书。
6. 做端到端验收：域名 HTTP/HTTPS、首页/商品/购物车/客服页面、静态资源、旧 Stripe 路由不可用、Nginx 服务状态、证书有效期和响应头。

## 故障与回滚

- 若构建失败，不上传新产物。
- 若 Nginx 配置测试失败，不 reload；修正配置后再继续。
- 若上线后页面异常，从带时间戳备份恢复 `/var/www/voneliace.com`，再 reload Nginx。
- 若证书签发受 DNS 传播影响，网站先保持 HTTP→HTTPS 的配置仅在证书成功后启用，避免产生不可用的 HTTPS 入口。

## 验收标准

- `https://voneliace.com` 和 `https://www.voneliace.com` 可访问并返回预期页面。
- 页面资源无明显 404，商品价格仍显示 USD。
- `/api/stripe/checkout-session`、`/api/stripe/session`、`/api/stripe/webhook` 不再由站点提供。
- 阿里云无 `voneliace-stripe-api` 服务、Stripe 密钥或 Stripe Nginx 代理配置。
- 本地测试、类型检查、生产构建和线上 HTTP 检查均有新鲜输出记录。
