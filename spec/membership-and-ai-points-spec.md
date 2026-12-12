# SyncroBrain 会员订阅与 AI 点数规格

| Metadata | Value |
| :--- | :--- |
| **文档 ID** | `SPEC-MEMB-003` |
| **版本** | 0.7.0（2026-12-11） |
| **状态** | **Approved（2026-12-10，负责人全权委托产品 / 运营决策）**：D1–D8 按建议值定稿 |
| **范围** | 官方托管云（Pro / Ultra；Enterprise 联系销售）。私有化部署（`private-single` / `enterprise-ha`）与离线许可证继续走本地 `license`，**不进本计费** |
| **中央规范** | LuminaryWorks `subscription-and-entitlement.md` · `ai-wallet-and-billing.md` · `payment-platform.md` · `ai-product-integration.md` §4 |
| **姊妹规格** | VistaRemote SPEC-MEMB-001 · VistaCast SPEC-MEMB-002（沿用其结构、点数阶梯、护栏口径） |
| **相关** | [licensing.md](./licensing.md) · [ai-autonomy.md](./ai-autonomy.md) · [deployment.md](./deployment.md) §6 |

---

## 0. TL;DR

1. SyncroBrain 是 IoT 平台：用户养的是**设备和遥测**。托管版按“设备数 + 每日遥测点数 + 留存天数”分档，**不是**按座位。
2. **AI 点数只管云端 AI**（Copilot 问答、Autopilot 自治）。设备接入、规则、告警、看板**永远不扣点**，也不依赖 AI；`AI_MODE=off` 时平台照常运行（见 ai-autonomy.md §3）。
3. 档位 **Pro / Ultra**，外加一次 7 天 Trial；Enterprise 联系销售。无永久 Free：未订阅 = `none`。
4. 价格（0.5.0 重新定价）：Pro **$29.99/月 · $299/年**，Ultra **$149/月 · $1,490/年**（CNY ¥229 / ¥2,290，¥1,099 / ¥10,990）。首发 `onetime` 预付，不自动续费、不卖买断。
5. 每月赠点：Trial 500（7 天）· Pro **2,500** · Ultra **12,500**（当月有效，不结转）；充值包沿用中央六档阶梯，SKU `syncrobrain.credits.*`。
6. **与现有代码的冲突**（§1）：中央种子限额偏低（Pro 只有 5 台、与同行免费档相同）；中央没有 AI 功能开关；Console「设置页」里有一个未经结账页的“一键购买”列表，会绕过协议勾选与 Creem 跳转，必须换掉（§6）。

---

## 1. 现状核对（2026-12-10 实测）

| 项 | 现状 | 问题 |
| :--- | :--- | :--- |
| 中央套餐 | `syncrobrain`：`pro` / `ultra` / `enterprise`；`trialPolicy=disabled`；无 Trial | 没有免费体验路径；IoT 平台需要先接设备才看得到价值 |
| 中央限额 | Pro：5 台 / 1 万点·日 / 7 天；Ultra：20 台 / 5 万点·日 / 30 天；Enterprise：200 / 50 万 / 90 天 | Pro 只有 5 台，与 ThingsBoard / Blynk 免费档（5 台）一样，不构成付费理由 |
| 中央功能 | `console` · `mqtt` · `device.limit` · `telemetry.points.daily` · `telemetry.retention.days`；`ha`、`doerflow.commerce` 标注 **ungranted** | **没有 `ai.copilot` / `ai.autopilot`**；本地 `ai` 功能在 `feature-remap.ts` 里是 `unmapped`，开了 enforce 也无法由中央授权 |
| 中央价格 | 共用保守默认价：¥99 / ¥990、¥199 / ¥1,990；$12 / $120、$24 / $240 | 无 SyncroBrain 自己的定价 |
| 中央点数包 | `syncrobrain.credits.*` 已在目录（`AI_CREDIT_PACK_PRODUCT_CODES`） | 旧测试里还有 `5200` 这类历史 SKU 引用，需核对 |
| 周期发点 | 中央 `ai-credit-periodic` 已实现；额度表只含 `vistaremote`、`vistacast` | 需加 `syncrobrain` |
| 本地 SKU 模型 | `sku-catalog.ts`：`cloud-lite` / `private-single` / `enterprise-ha`（部署形态 + 离线许可证） | 与 SaaS 档位是**两套概念**，不能混 |
| AI 实现 | `modules/ai`：`LuminaryAiClient.complete`，`AI_MODE=off\|local\|central`，调用**不带** `subjectId`；有按项目 token 预算（`budgetTokens`）与 kill switch | 云端 AI 不走用户钱包；买了点数花不出去 |
| 产品内 UI | Console 设置页 `catalog` 卡片：列出 offering 后直接 `submit → pay → complete`，没有协议勾选、没有 Creem 跳转；无点数余额、无套餐对比、无导航会员标识 | 对标 VistaRemote / VistaCast 需新做会员页 |
| 登录协议 | 必须 clickwrap（`product-login-terms.mdc`） | 购买前同样需要先接受协议 |

---

## 2. 同行对标（2026-12 查证，USD）

| 产品 | 档位 | 价格 | 设备 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| ThingsBoard Cloud | Free / Prototype / Pilot / Startup | $0 / $49 / $149 / $399 每月 | 5 / 50 / 100 / 500 | Free 含 1M 数据点·月；Prototype 10M |
| Blynk | Free / Starter / Prototype / Production | $0 / $29 / $99 / $199–$1,099 每月 | 5 / 10 / 50 / 100–1,000 | Free 保留 1 周；Starter 保留 1 个月，1,000 万消息 |
| Ubidots | Professional | $99 每月 | 50（超出 $2/台） | 1,000 万 dots·月，保留 6 个月 |
| ThingSpeak | Standard（按年） | 按“单元”计，33M 消息·年 / 250 通道每单元 | — | 商用必须付费 |

来源：ThingsBoard / Blynk / Ubidots / ThingSpeak 官网定价页（2026-12 查证）。公开定价常调整，上线前复核。

**定位结论**

- 行业**免费档都是 5 台**，付费入门档在 **$29–$49 / 10–50 台**。SyncroBrain Pro 若只给 5 台，没有理由付费；因此把 Pro 提到 **20 台、$29.99**，每台约 $1.5，介于 ThingsBoard Prototype（$0.98/台）与 Blynk Starter（$2.9/台）之间，入门总价与同行 $29–$49 持平。
- Ultra 对标 ThingsBoard Pilot（$149 / 100 台）与 Blynk Prototype（$99 / 50 台）：给 **100 台、$149**，与 ThingsBoard Pilot 持平（每台约 $1.5），不靠低价竞争；卖点是“Industry Pack 开箱即用 + AI + 可私有化迁出”。
- **更大规模（数百台起）走 Enterprise 合同或私有化**，与 `licensing.md`「按项目 / 年收费，不按消息量倾销」一致。
- 同行的生成式 AI 多在高档（Blynk「AI workflows」在 Prototype 以上）。SyncroBrain 用**点数**卖 AI，低档也能按需购买；**Autopilot（自治）仅 Ultra 及以上**，因为它会下发设备命令，风险与成本都更高。

---

## 3. 档位与权益

> 数值写入中央种子。产品**不得**硬编码价格或限额：只读中央 catalog 与 `GET` 权益快照。

| | 未订阅 `none` | Trial（7 天） | **Pro** | **Ultra** | Enterprise（联系销售） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 月付 | — | — | $29.99 | $149 | 合同 |
| 年付 | — | — | $299（≈$24.92/月） | $1,490（≈$124.17/月） | 合同 |
| 控制台 `console` | ✗（付费墙） | ✓ | ✓ | ✓ | ✓ |
| MQTT 设备接入 `mqtt` | ✗ | ✓ | ✓ | ✓ | ✓ |
| 设备 `device.limit` | 0 | **5** | **20** | **100** | 合同（≥ 500） |
| 每日遥测点数 `telemetry.points.daily` | — | 2 万 | **10 万** | **100 万** | 合同（≥ 1,000 万） |
| 遥测留存 `telemetry.retention.days` | — | 7 天 | **30 天** | **90 天** | 365 天起 |
| AI Copilot `ai.copilot`（只读分析 + 草案，扣点） | ✗ | ✓ | ✓ | ✓ | ✓ |
| AI Autopilot `ai.autopilot`（包络内自治，扣点） | ✗ | ✗ | ✗ | ✓ | ✓ |
| 每月 AI 点数 | — | 一次性 500（7 天） | 2,500 | 12,500 | 合同 |
| 高可用 `ha`、DoerFlow 商务 `doerflow.commerce` | ✗ | ✗ | ✗ | ✗ | 仅合同（保持 ungranted） |

规则：

1. **Ultra ⊇ Pro**。Trial 的设备 / 遥测 / 留存与 Pro 同比例缩小（5 台），避免试用就能当生产用。
2. 未订阅**不得**写成“Free 会员”；到期后受控 API 返回 `402`，仍可登录、看账单、升级。
3. 升档立即生效，当月补差额点数；降档当前周期结束后生效。
4. Enterprise 不出现在自助结账，页面只给“联系销售”。
5. **设备安全不依赖订阅状态里的 AI**：点数耗尽 / 钱包不可达 / 订阅过期时，Copilot / Autopilot 降级为“拒绝”（fail closed，沿用 ai-autonomy.md §2），设备上的确定性规则、告警与边缘离线运行**不受影响**。
6. `device.limit` 是**仪表（gauge）**：删设备后释放名额。超过名额时新增设备返回 `402 ENTITLEMENT_QUOTA_EXCEEDED`，已有设备继续上报。每日遥测点数是**计数器**，超额后新点数被拒收但历史可读。

**与中央种子的差异（确认后改 `seed-catalog.ts`）**：加 Trial 套餐与 `trialPolicy=standard_7d`；限额改为上表（Pro 5→20 台 / 1 万→10 万 / 7→30 天；Ultra 20→100 / 5 万→100 万 / 30→90 天；Enterprise 200→500 / 50 万→1,000 万 / 90→365 天，因为不能低于 Ultra）；新增 `ai.copilot`、`ai.autopilot` 两个 bool 功能；USD / CNY 新价；`syncrobrain` 月赠点。

---

## 4. 价格

| SKU（中央） | 建议价 | 现种子 | 备注 |
| :--- | :--- | :--- | :--- |
| `syncrobrain.pro.month.USD` | $29.99 | $12 | 每台约 $1.5（0.5.0 上调，原 $19.99） |
| `syncrobrain.pro.year.USD` | $299 | $120 | ≈83 折 |
| `syncrobrain.ultra.month.USD` | $149 | $24 | 每台约 $1.5；= ThingsBoard Pilot（0.5.0 上调，原 $59.99） |
| `syncrobrain.ultra.year.USD` | $1,490 | $240 | ≈83 折 |
| `syncrobrain.pro.month.CNY` | ¥229 | ¥99 | |
| `syncrobrain.pro.year.CNY` | ¥2,290 | ¥990 | |
| `syncrobrain.ultra.month.CNY` | ¥1,099 | ¥199 | |
| `syncrobrain.ultra.year.CNY` | ¥10,990 | ¥1,990 | |

CNY 经既有 sandbox PSP 渠道，USD 经 Creem（Merchant of Record）。年付默认展示。价格只在中央，BFF 继续剥离 `amountMinor` / `currency` / `planCode` 之外的内部字段。

---

## 5. AI 点数

### 5.1 哪些能力扣点

| 能力 | 开关 | 用量门 | 为什么 |
| :--- | :--- | :--- | :--- |
| Copilot 问答 / 工具草案（`modules/ai`，`AI_MODE=central`） | `ai.copilot` | **按 token 扣点**，由 AI Platform Rate Card 计价；调用带 `subjectId` | 真实 LLM 成本 |
| Autopilot（包络内自治） | `ai.autopilot`（Ultra / Enterprise） | 同上；叠加项目级 `budgetTokens` 与 kill switch | 自治会持续调用模型 |
| 自带密钥（`AI_MODE=local`，BYOK） | 不限 | **不扣点** | 用户自己的模型额度 |
| 设备接入、规则链、告警、看板、遥测存储 | 不限 | **不扣点** | 由档位限额管，不靠 AI |
| 桩模式（`AI_MODE=stub/off`、测试） | — | 不扣点 | 确定性测试 |

界面只显示“点数”，不写死“约几次”的换算（token 价由 Rate Card 决定）。

### 5.2 每月赠送与试用

| 来源 | 点数 | 有效期 | `kind` |
| :--- | :--- | :--- | :--- |
| Trial（每用户一次） | 500 | 7 天 | `trial` |
| Pro 每月 | 2,500 | 当月，不结转 | `subscription` |
| Ultra 每月 | 12,500 | 当月，不结转 | `subscription` |

年付按订阅周年月逐月发（中央周期发点已实现，只需加额度表）。扣减顺序：试用 / 促销 → 当月会员点 → 充值点（先到期先扣）。

### 5.3 充值包

沿用中央阶梯，**每币种正好 6 档**：

| SKU | USD | 点数 |
| :--- | :--- | :--- |
| `syncrobrain.credits.6500` | $10 | 6,500 |
| `syncrobrain.credits.21000` | $30 | 21,000 |
| `syncrobrain.credits.37500` | $50 | 37,500 |
| `syncrobrain.credits.85000` | $100 | 85,000（默认选中） |
| `syncrobrain.credits.180000` | $200 | 180,000 |
| `syncrobrain.credits.500000` | $500 | 500,000 |

- 充值点 365 天有效，一次性购买，不自动续费；`restrictTo.productCodes=["syncrobrain"]`，只能在 SyncroBrain 内消耗。
- 单笔上限 $500；单账号未用充值点上限 1,000,000 点。
- 只向有有效档位的账号销售（D6）。

### 5.4 毛利护栏

沿用口径：每点上游成本 ≤ **$0.00055**。

| 档 | 月收入（年付折算） | 月赠点成本上限 | 占比 |
| :--- | :--- | :--- | :--- |
| Pro 年付 | $24.92 | 2,500 × $0.00055 = $1.38 | 6% |
| Pro 月付 | $29.99 | $1.38 | 5% |
| Ultra 年付 | $124.17 | 12,500 × $0.00055 = $6.88 | 6% |
| Ultra 月付 | $149 | $6.88 | 5% |

另需计**托管基础设施成本**：每台设备的 MQTT 连接、每日遥测写入、留存存储（ThingsBoard CE + PostgreSQL）。AI 点数的占比反而不高；真正的变动成本是 100 万点·日 × 90 天的存储，上线前必须用压测校准，并保留调低 Ultra 上限的余地（中央限额可热改，见 §6）。

---

## 6. 与现有代码的边界（实现前必须定）

### 6.1 两层模型：谁管什么

| 层 | 管什么 | 单位 |
| :--- | :--- | :--- |
| **中央 Entitlement（托管云）** | 订阅档位、功能开关、设备 / 遥测 / 留存配额、**AI 点数钱包** | 点 |
| **本地 SKU / 离线许可证（私有化）** | 部署形态（`cloud-lite` / `private-single` / `enterprise-ha`）、Pack 范围、白牌、座位数 | 许可 |

`ENTITLEMENT_MODE=off` 或私有部署：行为**完全不变**。`shadow_read` / `enforce`（托管云）：设备 / 遥测 / AI 以中央为准，本地 SKU 只决定 Pack 与部署形态。

### 6.2 必须修的冲突

| # | 冲突 | 处置 |
| :--- | :--- | :--- |
| C-A | 中央没有 AI 功能码，本地 `ai` 为 `unmapped` | 中央新增 `ai.copilot` / `ai.autopilot`；`feature-remap.ts` 把本地 `ai` 映射到 `ai.copilot`；Autopilot 在运行时额外检查 `ai.autopilot` |
| C-B | AI 调用不带 `subjectId`，不走钱包 | **已实现（0.2.0）**：已发布的 `ai-client`（≤0.2.8）不支持 `subjectId`，Gateway 在 `modules/ai/ai-points.ts` 里直接调平台 `POST /v1/chat/complete`（带 `productCode` / `subjectId` / `connectionUid`）；平台按 Rate Card 扣点。点数不足（`402`）按 **fail closed** 记为 `AI_POINTS_EXHAUSTED`，不影响设备侧。仅在 `AI_MODE=central` + `AI_POINTS_ENFORCE=1` + 走中央控制面时生效；私有化 / BYOK / 测试路径不变 |
| C-C | Console 设置页“一键购买”绕过协议与 Creem | **已实现（0.3.0）**：删除设置页的购买列表（含 `orders/:id/complete` 的演示调用），改为跳到新 `/membership` 页；设置页只保留“当前套餐 / 点数”只读摘要与链接 |
| C-D | 商务 BFF 要支持 Creem 跳转结账、读取点数余额、协议接受 | **已实现（0.2.0）**：沿用 `/api/v1/entitlement/*`，新增 `methods`、`legal/current`、`legal/accept`、`orders/:id`、`ai-credits`、`trials/ensure`；`readiness` 附带当前 `snapshot`，`catalog` 在托管云下报告 `standard_7d`。请求以登录用户 `sub` 作为中央主体（`x-act-as-subject`） |
| C-E | 旧测试里的 `syncrobrain.credits.5200` 引用与 `catalog` 4 张 12 包断言 | 按新阶梯修正测试期望，不再用历史 SKU |

### 6.3 计费主体

首发：**登录用户**（`sub`）即计费主体，一个账号一份会员；订单、试用、协议接受都以登录用户的 `sub` 发往中央。

**AI 点数的扣费主体**是部署的“所有者账号”，由网关环境变量 `ENTITLEMENT_SUBJECT_ID` 指定（与既有中央读取口径一致），因为 AI 调用由网关侧发起、不一定带终端用户令牌。托管云里一个网关对应一个付费账号；若同一网关有多个登录用户，他们共用所有者账号的点数。多人协作 / 组织级钱包（`organizationId`）留待有真实团队需求时再做；`subjectId` 字段已预留。

### 6.4 不改的

- 离线许可证、`DEPLOY_PROFILE`、`LICENSE_PUBLIC_KEY` 流程；`doerflow` 适配器与 `ha` 仍 ungranted。
- Safety Kernel、Casbin、CommandDispatcher / Outbox：**不因订阅放宽**。
- 商业门闩：线上 `sellable` / `checkout` 等开关**不由本规格改变**，上线由负责人手动。注意：中央种子（仅用于本机与新库初始化）里 `syncrobrain` 的 `sellable` 已从 `false` 改为 `true`，与其他产品一致，本机端到端才能下单；线上目录的发布仍由负责人决定。

---

## 7. 产品内改造

| # | 位置 | 改动 |
| :--- | :--- | :--- |
| 1 | Console | 新增 `/membership` 会员页：月 / 年切换（默认年付）；Pro / Ultra / Enterprise 三卡片并列权益（设备、遥测点数·日、留存、AI、月点数）；当前档与到期高亮；点数余额；点数包网格；勾选《用户协议》《隐私政策》后跳 Creem；订单轮询 |
| 2 | 导航 | 顶栏会员标识（当前档 + 点数），点击进会员页 |
| 3 | 设置页 | 去掉“一键购买”列表，改为只读摘要 + 链接（C-C） |
| 4 | 门禁文案 | 区分“需升级 Pro / Ultra”“试用结束”“订阅过期”“设备 / 遥测配额已满”“点数不足（AI 已暂停，设备与告警不受影响）” |
| 5 | Gateway | C-B / C-D；新增点数余额读取 |
| 6 | i18n | Console 现有 10 语；新增文案同时补 10 语；禁止 `defaultValue` |
| 7 | 视口 | UI 验收 ≥ 1920×1080（至少 1600×900） |
| 9 | 转化钩子（0.6.0 / 0.7.0） | Trial 剩 ≤72h / ≤24h 的顶部提醒（每档每天可关闭一次，会员页不显示）；任一网关请求返回 `402`（`ENTITLEMENT_QUOTA_EXCEEDED` / 其他 402）时弹出付费墙对话框：第 21 台设备、遥测配额、其他配额、需升级分别用各自文案，无套餐时用“先选套餐”文案；`AI_POINTS_EXHAUSTED` 不弹窗，只显示“点数用完”提示条与顶栏 `Pro · 0`。**遥测用量 ≥80% 软预警（0.7.0）**：网关 `GET /api/v1/entitlement/usage` 按计费主体（`ENTITLEMENT_SUBJECT_ID`）读取中央 `telemetry.points.daily` 的 used/limit；Console 顶部黄色提醒（`data-testid=telemetry-usage-warn`），每天可关一次，会员页不显示 |
| 8 | 不做 | 不在产品服务器内置 GPU / Ollama；不做 App 内购；不改商业门闩 |

---

## 8. Creem 商店方案（托管 USD 渠道）

沿用其他产品：**每个产品一个独立 Creem 商店**，`external_id` = 中央 SKU，Test 先行，Live 由负责人手动上线。

| 项 | 内容 |
| :--- | :--- |
| 店铺 | 名称 `SyncroBrain`，slug `syncrobrain` |
| 商品（10 个） | `SyncroBrain Pro Monthly` $29.99 · `Pro Yearly` $299 · `Ultra Monthly` $149 · `Ultra Yearly` $1,490 · `AI Points` 6 档 |
| 不建 | Enterprise、买断、其他产品商品 |
| 计费类型 | `onetime` |
| 素材 | Logo 取 `assets/`；横幅纯图形；10 张封面 1200×750（复用 `scripts/gen-creem-covers.mjs` 思路） |
| Entitlement | `creem` 配置：`productCodes:["syncrobrain"]`；`productIdBySkuJson` 覆盖 10 个 SKU；本机 `creem listen` 转发 webhook |

---

## 9. 决策记录

| ID | 决策 | 取值 | 理由 / 风险 |
| :--- | :--- | :--- | :--- |
| D1 | 售价 | Pro $29.99 / $299，Ultra $149 / $1,490；CNY ¥229 / ¥2,290、¥1,099 / ¥10,990（0.5.0 重新定价，原 $19.99 / $199、$59.99 / $599） | 重型产品要承担时序存储与 ThingsBoard 运行成本，不靠低价竞争；与同行（Blynk Starter、ThingsBoard Pilot）持平；上线前复核同行价与压测成本 |
| D2 | 容量 | Pro 20 台 / 10 万点·日 / 30 天；Ultra 100 台 / 100 万点·日 / 90 天 | 同行免费档 5 台，Pro 必须明显高于它；基础设施成本上线前压测 |
| D3 | 月赠点 | Trial 500 / Pro 2,500 / Ultra 12,500 | 与 VistaCast 一致；占年付收入 8% / 14%，低于其他产品，因为 AI 不是 IoT 的主成本 |
| D4 | 是否开 7 天 Trial | **开**（`standard_7d`，5 台、2 万点·日、500 点） | 推翻现有“无 Trial”种子。IoT 要接设备才有体验；风险：试用滥用，沿用中央每用户一次 |
| D5 | AI 功能开关 | `ai.copilot` 给 Trial / Pro / Ultra；`ai.autopilot` 仅 Ultra / Enterprise | 自治会下发命令，风险与成本更高 |
| D6 | 点数包销售对象 | 仅有有效档位的账号 | 同其他产品 |
| D7 | 自动续费 / 买断 | 首发 `onetime`；不卖买断 | 同其他产品 |
| D8 | Rate Card | 用平台现有 token 计价；**上线前**由你确认 Rate Card 版本与模型 | 属运营动作，agent 不代为发布 |

### 运营与营销落地要点（owner：产品 / 运营）

- **默认展示年付**，卡片突出“省 17%”与折算月价；Ultra 年付为主推。
- **对外话术**：“7 天内拥有可私有化的 IoT 底座；Industry Pack 开箱即用，换行业不换运行时；标准 MQTT / REST，数据可迁出。”
- **转化钩子**：Trial 第 5、7 天站内提醒；第 21 台设备（Pro）、遥测配额 ≥ 80%、点数不足时弹付费墙，同时给“升级”与“充值”。
- **差异化**：对比 ThingsBoard / Blynk，强调“同价设备数更多 + AI + Industry Pack”；规模化客户导向 Enterprise / 私有化，不靠消息量倾销。
- **指标**：Trial→付费转化、月→年转化、ARPPU、设备数 / 档、遥测使用率、AI 点数使用率、各档毛利（含存储）。

---

## 10. 实施工作包

| WP | 内容 | 依赖 | 状态 |
| :--- | :--- | :--- | :--- |
| WP1 | 本规格 Approved | — | ✅ 2026-12-10 |
| WP2 | 中央：种子（Trial / 新限额 / `ai.*` / 价格）、`syncrobrain` 月赠点、测试、`env.example` | WP1 | ✅ 2026-12-10（0.2.0） |
| WP3 | Gateway：C-A / C-B / C-D（`subjectId`、点数余额、协议代理）+ 测试 | WP2 | ✅ 2026-12-10（0.2.0） |
| WP4 | Console：会员页、导航标识、设置页摘要、门禁文案、10 语 + 测试 | WP1 | ✅ 2026-12-10（0.3.0） |
| WP5 | Creem 商店（Test）：10 商品、素材、店铺页、Entitlement 映射、冒烟下单 | WP1 | ✅ 2026-12-10（0.4.0，仅 Test 模式） |
| WP6 | 文档与验收：本规格、`plan/`、`spec/index.md` 修订记录 | WP3–WP5 | ✅ 2026-12-10（0.4.0） |

---

## 11. 上线前清单（负责人手动执行，agent 不代做）

1. **Creem Live**：KYC / 商家资料 → 建 Live 店铺 `syncrobrain` → 按 Test 商店的 10 个商品（`external_id` = SKU，USD）重建（可用 Test 商品价目作对照）→ 在 Entitlement 的 Creem provider 配置 Live key 与 webhook 密钥，webhook 指向公网 `…/v1/payments/webhooks/creem/<configId>`。密钥只放部署环境，不进仓库。
2. **店铺页**：条款 / 隐私 → `https://syncrobrain.com/legal/terms` 与 `https://syncrobrain.com/legal/privacy`（Console 已提供 SPA 路由）；支持 / 联系 → `https://syncrobrain.com/` · `admin.syncrobrain@luminaryworks.dev`。在 Creem 商家后台（Test 已设、Live 上线前再填）写入上述链接与邮箱。
3. **Rate Card**：把 `scripts/ai-rate-card-lines.json` 的行合并进线上**完整**当前版本，核对当时模型价格后用 `POST /v1/internal/rate-cards` 发布新版本（版本只增）。
4. **网关环境**（托管控制面）：`AI_MODE=central`、`AI_POINTS_ENFORCE=1`、`ENTITLEMENT_SUBJECT_ID`、`AI_PLATFORM_BASE_URL`、`AI_PLATFORM_INTERNAL_SERVICE_KEY`、`LUMINARY_AI_*`；见 `deploy/env.control-plane.example`（deploy 子仓）与 `iot-gateway/.env.example`。
5. **Console**：`VITE_SALES_URL=mailto:admin.syncrobrain@luminaryworks.dev`（Enterprise 联系销售；dev example 已填）。
6. **Entitlement**：月赠点内置表已含 `syncrobrain`（trial 500 / pro 2,500 / ultra 12,500），无需配置；确认线上 `AI_PLATFORM_BASE_URL` 指向正式 AI Platform，`ENTITLEMENT_AI_CREDIT_PERIODIC_MS` 保持默认（1 小时）。
7. 按发布协议由 `LuminaryWorksDeployment` 打新 pack 版本上线，并写明数据迁移与回滚命令。

---

## RFC / Changelog

| 日期 | 版本 | 变更 |
| :--- | :--- | :--- |
| 2026-12-10 | 0.1.0 | 首版并 Approved：现状核对、同行对标、档位权益、价格与点数、两层模型边界、Creem 方案、决策 D1–D8 |
| 2026-12-10 | 0.2.0 | WP2 / WP3 完成。中央种子：Trial `standard_7d`（5 台 / 2 万点·日 / 7 天留存）、Pro / Ultra / Enterprise 新限额、`ai.copilot` / `ai.autopilot`、价格与 6 档点数包；月赠点 Trial 500 / Pro 2,500 / Ultra 12,500。Gateway：`ai` 映射到 `ai.copilot`，Autopilot 额外检查 `ai.autopilot`；AI 经平台钱包扣点（点数不足 fail closed）；商务路由补齐。扣费主体见 §6.3 |
| 2026-12-10 | 0.3.0 | WP4 完成。Console `/membership`（月 / 年、币种按可结算渠道过滤、点数包、协议勾选、轮询订单、返回后清理 URL）、导航与顶栏标识、设置页只读摘要、AI 页“点数用完”提示，10 语；Creem 回跳携带 `request_id`，页面据此轮询。1920×1080 视觉验收通过 |
| 2026-12-10 | 0.4.0 | WP5 / WP6 完成（**仅 Creem Test 沙盒**）。店铺 slug `syncrobrain`，10 个商品（Pro / Ultra 月·年 + 6 档点数包，`external_id` = SKU，一次性、含税）；Entitlement 已配置 Creem provider 并映射 SKU，provider 测试通过；封面 / 横幅 / Logo / 品牌色 / 标语已上传；`scripts/gen-creem-covers.mjs` 可重新生成素材。端到端：本机网关 + Console + 中央 + `creem listen`，Trial 开通、Pro 年付用 Creem 测试卡付款、webhook 发放、页面升为 Pro 均通过。**未做 / 需负责人：** Rate Card 发布与 `AI_POINTS_ENFORCE=1`（点数扣费链路未做真实钱包联调）；Live 商店 / 密钥 / Webhook；店铺条款 / 隐私 / 支持链接（需确认 SyncroBrain 法务与支持页面存在后再填）；Enterprise 联系链接 `VITE_SALES_URL`；§9 的付费墙转化钩子（Trial 提醒、第 21 台设备弹窗）未实现；店铺商品排序为默认顺序 |
| 2026-12-10 | 0.5.0 | 重新定价（负责人要求）：Pro $29.99 / $299，Ultra $149 / $1,490；CNY ¥229 / ¥2,290、¥1,099 / ¥10,990。中央种子、测试、Creem Test 商品价格已同步；毛利表按新价重算。**仅 Test，未上线** |
| 2026-12-11 | 0.6.0 | 转化钩子与端到端联调（**仅本机 + Creem Test，未上线**）。Console 新增 Trial 提醒与 402 付费墙（`lib/membership/paywall.ts`、`MembershipNudges.tsx`，10 语 15 个新 key）。联调中发现并修复 3 个网关问题：①调用平台缺 `idempotencyKey`；②`feature` 必须是中央真实功能码，现按 `ai.copilot` / `ai.autopilot`（自治）传；③平台要求 `maxTokens`，新增 `AI_POINTS_MAX_OUTPUT_TOKENS`（默认 1024）。实测：Copilot 一次调用扣 1.5 点（2500→2498）；点数 0 时显示“点数用完”提示条与 `Pro · 0`；中央月赠点（C6，`ai-credit-periodic`，每小时扫描）为 Pro 订阅发放 2,500 点（有效期到周期末）；Creem Test 购买 6,500 点包后余额 2,500→9,000；Pro 升 Ultra 后下一次扫描补发差额 10,000 点（12,500−2,500，升级后最长约 1 小时到账）。Rate Card 行草案见 `scripts/ai-rate-card-lines.json`（DeepSeek 参考价，**发布前需核对当时价格并合并进完整版本**）。**未做 / 需负责人：** 线上 Rate Card 发布与 `AI_POINTS_ENFORCE=1`；Live 商店 / 密钥 / Webhook；店铺条款 / 隐私 / 支持链接与商家资料（仓内没有 SyncroBrain 对外域名与支持邮箱，需你提供）；`VITE_SALES_URL`；CNY 路径未实测（Creem 仅 USD）；遥测 ≥80% 预警（缺用量接口）；`order.fulfilled` 对没有回调目标的产品会进入 dead 状态（对 SyncroBrain 无害，权益由订阅直接生效，但会产生噪音，是中央服务的设计选择，未改） |
