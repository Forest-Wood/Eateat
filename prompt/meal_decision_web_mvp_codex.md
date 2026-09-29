# Codex 开发说明：饭选助手 Web MVP

## 0. 任务背景

你需要实现一个网页端 MVP，用于验证“饭选助手”的核心功能是否可行。

当前阶段 **不要做手机 App**，也不要接真实外卖平台接口。先做一个可在浏览器运行的 Web 项目，验证：

- 用户能否快速完成“今天吃什么”的决策；
- 推荐逻辑是否能结合心情、场景、预算、不辣、历史订单、差评风险；
- “不想吃 / 换一批 / 满意反馈 / 不满意反馈”闭环是否可用；
- 隐私授权、上传前审核、本地上传日志是否能完整展示；
- 整体功能是否适合后续迁移为 App。

---

## 1. 技术栈要求

优先使用：

```text
React
TypeScript
Vite
CSS Modules 或普通 CSS
LocalStorage
```

不要使用复杂后端。不要接真实数据库。不要接真实外卖平台 API。不要接真实支付、定位、订单授权。

首版所有数据使用本地 mock 数据。

推荐项目初始化方式：

```bash
npm create vite@latest meal-decision-web -- --template react-ts
cd meal-decision-web
npm install
npm run dev
```

---

## 2. 产品名称

暂定名称：

```text
饭选助手
```

一句话定位：

```text
一个帮助用户快速决定今天吃什么的网页端决策助手，通过场景、心情、历史订单、忌口、预算和差评风险，生成 3 个低踩雷候选。
```

---

## 3. 当前阶段目标

当前阶段不是追求 UI 精美，而是验证核心功能。

MVP 必须实现：

1. 首页入口；
2. 场景选择；
3. 心情 / 状态选择；
4. 推荐 3 个候选；
5. 不辣过滤；
6. 卫生风险过滤；
7. 差评摘要展示；
8. “不想吃这个”；
9. “换一批”；
10. 满意 / 一般 / 不满意反馈；
11. 不满意原因追问；
12. 隐私说明；
13. 上传前审核模拟；
14. 本地上传数据日志；
15. 日志查看与删除。

---

## 4. 用户核心偏好

默认用户偏好如下，请写入默认用户配置中。

```ts
const defaultUserProfile = {
  budgetMin: 20,
  budgetMax: 50,
  spiceTolerance: "none",
  bannedFoodNames: ["螺蛳粉", "咸豆腐脑", "豆汁"],
  bannedKeywords: [
    "麻辣",
    "香辣",
    "爆辣",
    "川味",
    "湘菜",
    "辣子",
    "剁椒",
    "酸辣",
    "火锅",
    "冒菜",
    "麻辣烫"
  ],
  preferredTasteTags: [
    "清爽",
    "不油腻",
    "酸甜",
    "番茄",
    "吃完舒服"
  ],
  budgetDescription: "20—50 元",
  privacy: {
    readOnly: true,
    requireConfirmBeforeRead: true,
    requireReviewBeforeUpload: true,
    keepLocalUploadLog: true
  }
};
```

用户特点：

- 常见场景：外卖、附近吃、出去吃；
- 首版重点验证外卖推荐；
- 不吃辣，微辣也不接受；
- 愿意尝试新食物，但新食物必须低风险；
- 很在意卫生、新鲜度、图文不符、分量少；
- 好评可以展示，但不能覆盖严重差评；
- 重点看差评、中评、评价是否模板化；
- 不希望手动记录太多；
- 隐私必须可审核、可追踪、可删除；
- 不需要主动提醒。

---

## 5. 页面结构

建议页面结构如下：

```text
src/
  App.tsx
  main.tsx
  styles/
    global.css
  data/
    mockCandidates.ts
    mockOrders.ts
  domain/
    types.ts
    recommendationEngine.ts
    riskRules.ts
    userProfile.ts
  privacy/
    uploadAuditLog.ts
  components/
    Layout.tsx
    Button.tsx
    CandidateCard.tsx
    RiskTagList.tsx
    FeedbackPanel.tsx
    UploadPreviewPanel.tsx
  pages/
    HomePage.tsx
    ScenarioPage.tsx
    MoodPage.tsx
    RecommendationPage.tsx
    PrivacyPage.tsx
```

首版可以不用 React Router。可以用 `App.tsx` 中的 `useState` 控制当前页面。

页面状态：

```ts
type Page =
  | "home"
  | "scenario"
  | "mood"
  | "recommendation"
  | "privacy";
```

---

## 6. 用户流程

完整流程如下：

```text
打开网页
↓
首页点击“今天吃什么？”
↓
选择场景：点外卖 / 附近吃 / 出去吃
↓
选择当前状态
↓
系统生成 3 个候选
↓
用户可以：
  - 选这个
  - 不想吃这个
  - 换一批
↓
如果点击“不想吃这个”
  - 选择拒绝原因
  - 系统根据原因重新推荐
↓
吃后反馈：
  - 满意
  - 一般
  - 不满意
↓
如果不满意：
  - 追问原因
  - 记录反馈
```

---

## 7. 首页设计

首页需要显示：

```text
饭选助手

根据你的场景、心情、预算、不辣限制、历史订单和差评风险，
快速生成 3 个今天可以吃的候选。

[今天吃什么？]
[隐私与数据日志]
```

按钮功能：

- 点击“今天吃什么？”进入场景选择；
- 点击“隐私与数据日志”进入隐私页。

---

## 8. 场景选择页

用户点击“今天吃什么？”后进入场景选择。

选项：

```text
你现在准备怎么吃？

A. 点外卖
B. 附近吃
C. 出去吃
```

首版逻辑：

- 三个选项都可以进入下一步；
- 推荐数据暂时都来自 mock；
- 如果选择“点外卖”，推荐理由中可强调外卖评价、配送和价格；
- 如果选择“附近吃”，推荐理由中可强调距离近、轻决策；
- 如果选择“出去吃”，推荐理由中可强调适合当前心情和低踩雷。

---

## 9. 心情 / 状态选择页

状态题要采用选择题，选项差异明显。

首版使用：

```text
你现在更接近哪种状态？

A. 身体没胃口，想吃少一点
B. 心理上懒得想，但其实能正常吃
C. 想吃清爽舒服的
D. 想吃熟悉、不踩雷的
```

对应枚举：

```ts
type MoodState =
  | "lowAppetite"
  | "canEatButNoIdea"
  | "refreshingComfort"
  | "safeAndFamiliar";
```

如果用户选择 `lowAppetite`，追加一个问题：

```text
你现在更想要哪种？

A. 小份轻食
B. 冰饮 + 简单主食
C. 正常一餐，但不要油腻
```

对应枚举：

```ts
type AppetiteDetail =
  | "smallLightMeal"
  | "coldDrinkWithSimpleStaple"
  | "normalButNotGreasy";
```

---

## 10. 推荐结果页

推荐结果页必须显示 3 个候选。

每个候选卡片包含：

```text
菜品图片
店铺名
菜品名
预计价格
推荐理由
风险提示
差评摘要
按钮：选这个 / 不想吃这个
```

页面底部提供：

```text
[换一批]
[返回首页]
```

---

## 11. 推荐卡片字段

候选卡片建议字段：

```ts
type CandidateCardProps = {
  candidate: RankedCandidate;
  onSelect: () => void;
  onReject: () => void;
};
```

展示内容：

```text
图片
菜品名
店铺名
价格
推荐理由
风险标签：
  - 辣味风险
  - 卫生风险
  - 分量风险
  - 图文不符风险
评价摘要：
  - 好评摘要
  - 中评摘要
  - 差评摘要
```

注意：

- 好评可以展示；
- 但严重差评风险必须更醒目；
- 卫生明显不达标的候选不允许展示在推荐结果中。

---

## 12. 推荐算法

推荐算法必须写在独立文件中：

```text
src/domain/recommendationEngine.ts
```

不要把推荐逻辑写死在页面里。

### 12.1 推荐输入

```ts
type RecommendationInput = {
  profile: UserProfile;
  scenario: MealScenario;
  mood: MoodState;
  appetiteDetail?: AppetiteDetail;
  currentContext: CurrentContext;
  recentOrders: OrderRecord[];
  candidates: FoodCandidate[];
  rejectionContext?: RejectionContext;
};
```

### 12.2 推荐输出

```ts
type RecommendationResult = {
  candidates: RankedCandidate[];
  debugSummary: string[];
};
```

### 12.3 综合评分逻辑

推荐分大致按下面逻辑：

```text
最终推荐分 =
心情匹配分
+ 历史偏好分
+ 价格适配分
+ 天气时间适配分
+ 新鲜感分
- 辣味风险扣分
- 卫生风险扣分
- 差评风险扣分
- 重复吃腻扣分
```

但注意：

```text
卫生明显不达标是硬过滤，不只是扣分。
备注不辣仍然辣是硬过滤。
绝对不吃食物是硬过滤。
```

---

## 13. 硬过滤规则

以下候选必须直接排除：

### 13.1 绝对不吃

菜品名或店铺名包含：

```text
螺蛳粉
咸豆腐脑
豆汁
```

### 13.2 明显辣味且无法避免

候选包含明显辣味关键词：

```text
麻辣
香辣
爆辣
川味
湘菜
辣子
剁椒
酸辣
火锅
冒菜
麻辣烫
```

如果该菜不支持备注不辣，直接排除。

### 13.3 备注不辣仍然辣

差评中出现：

```text
备注不辣还是辣
不辣还是辣
不能吃辣别点
一点都不辣是假的
```

直接排除。

### 13.4 严重卫生风险

差评中出现：

```text
不新鲜
变质
异味
拉肚子
吃坏肚子
包装脏
后厨脏
脏乱差
食品安全问题
```

直接排除。

---

## 14. 软降权规则

以下情况不直接排除，但要降低排序：

```text
价格超出 20—50 元
图文不符
分量少
卫生信息不足
好评疑似模板化
近期刚吃过相似类型
默认辣但支持备注不辣
```

其中：

- 卫生信息不足：可以推荐，但必须提示；
- 默认辣但支持备注不辣：可以推荐，但必须显示“辣味残留风险”；
- 分量少、图文不符：可以保留，但要提示；
- 评分高但差评严重：仍然降权。

---

## 15. 加分规则

以下情况加分：

```text
符合当前心情
价格在 20—50 元
不辣风险低
卫生信息充分
差评风险低
有真实图片
与历史满意订单相似
新食物但风险低
清爽、不油腻、有吃完舒服感
```

---

## 16. 没胃口场景规则

如果用户选择 `lowAppetite`，优先推荐：

```text
轻食
三明治
饭团
冰饮 + 简单主食
小份清爽套餐
酸甜但不辣的食物
```

避免推荐：

```text
炸鸡
烧烤
重油盖饭
麻辣烫
螺蛳粉
咸豆腐脑
豆汁
过咸过腻食物
```

不要每次没胃口都推荐粥、面、汤。推荐结果之间要有差异。

---

## 17. “不想吃这个”机制

用户点击“不想吃这个”后，弹出拒绝原因选择。

拒绝原因：

```text
太贵
看起来油腻
没胃口
不想吃类似的
不想吃这家店
担心卫生
担心太辣
图片没食欲
```

对应枚举：

```ts
type RejectionReason =
  | "tooExpensive"
  | "looksGreasy"
  | "lowAppetite"
  | "tooSimilar"
  | "dislikeShop"
  | "hygieneConcern"
  | "spicyConcern"
  | "badImage";
```

逻辑：

- 默认只影响本次推荐会话；
- 不长期改变用户口味；
- 根据拒绝原因重新生成候选；
- 不是纯随机换一批。

示例：

```text
如果用户选择“担心卫生”，下一批降低卫生信息不足候选。
如果用户选择“看起来油腻”，下一批降低 heavyOil 标签。
如果用户选择“担心太辣”，下一批只保留辣味风险低的候选。
```

---

## 18. “换一批”机制

“换一批”不要完全随机。

推荐实现：

```ts
type RefreshStrategy = {
  excludedCandidateIds: string[];
  rejectionReasons: RejectionReason[];
  refreshCount: number;
};
```

规则：

- 已经出现过的候选本轮降低排序；
- 如果用户多次换一批，逐渐增加候选差异；
- 最多保留 3 次刷新记录即可，不必无限复杂化；
- 刷新后仍然返回 3 个候选。

---

## 19. 吃后反馈机制

推荐结果页需要保留反馈入口：

```text
满意
一般
不满意
```

### 19.1 满意

用户点击“满意”后：

- 记录正向反馈；
- 不继续追问；
- 可展示提示：

```text
已记录满意反馈。类似场景下会提高相似推荐权重。
```

### 19.2 一般

用户点击“一般”后：

- 记录弱反馈；
- 不强烈影响长期偏好；
- 可展示提示：

```text
已记录一般反馈。本次结果不会明显影响长期偏好。
```

### 19.3 不满意

用户点击“不满意”后，追问原因：

```text
不好吃
太油 / 太腻
吃完不舒服
图片和实物不符
太辣
卫生差
分量少
价格不值
等待太久
不适合当时心情
```

对应枚举：

```ts
type UnsatisfiedReason =
  | "badTaste"
  | "tooGreasy"
  | "feltUncomfortable"
  | "photoMismatch"
  | "tooSpicy"
  | "badHygiene"
  | "smallPortion"
  | "notWorthPrice"
  | "slowDelivery"
  | "moodMismatch";
```

---

## 20. 隐私页

隐私页必须包含：

### 20.1 允许读取

```text
菜品名
店铺名
下单时间
价格
用户评分
菜品分类
评价摘要
```

### 20.2 不会读取

```text
详细地址
支付信息
聊天记录
手机号
订单号
完整备注隐私内容
```

### 20.3 隐私原则

```text
只读权限
最小化读取
上传前审核
本地保留上传日志
可删除可撤销
本地优先
```

---

## 21. 上传前审核模拟

Web MVP 不需要真的上传云端，但必须模拟上传审核流程。

隐私页提供按钮：

```text
模拟上传前审核
```

点击后展示上传预览：

```text
即将上传的数据：

菜品特征：饭类、轻食、三明治
店铺名：已脱敏为店铺类型
价格区间：20—50 元
时间段：晚饭
用户反馈：满意 / 一般 / 不满意
地址：不上传
支付信息：不上传
订单号：不上传
```

提供按钮：

```text
确认上传
取消
```

点击“确认上传”后，将一条上传日志写入 LocalStorage。

---

## 22. 本地上传日志

本地后台必须保留上传数据日志。

日志字段：

```ts
type UploadAuditLog = {
  id: string;
  uploadedAt: string;
  purpose: string;
  uploadedFields: string[];
  desensitizationStatus: string;
  userConfirmed: boolean;
  uploadResult: "success" | "failed" | "cancelled";
  cloudProcessingStatus: "not_uploaded" | "pending" | "processed" | "failed";
};
```

隐私页显示日志列表：

```text
上传时间
上传目的
上传字段
脱敏状态
用户是否确认
上传结果
云端处理状态
```

功能：

```text
查看日志
删除单条日志
清空全部日志
```

---

## 23. Mock 数据要求

需要至少包含 10 个候选，覆盖以下情况：

1. 清爽饭团类；
2. 三明治类；
3. 番茄饭类；
4. 酸甜饭类；
5. 普通盖饭；
6. 明显辣味菜；
7. 支持备注不辣但有辣味残留风险的菜；
8. 备注不辣仍然辣的菜；
9. 卫生严重风险菜；
10. 卫生信息不足但无严重差评的菜；
11. 图文不符风险菜；
12. 分量少风险菜。

必须保证推荐结果中不会出现：

```text
螺蛳粉
咸豆腐脑
豆汁
卫生严重风险菜
备注不辣仍然辣的菜
无法避免辣味的菜
```

---

## 24. TypeScript 类型定义

建议写入：

```text
src/domain/types.ts
```

参考类型：

```ts
export type MealScenario = "delivery" | "nearby" | "dineOut";

export type MoodState =
  | "lowAppetite"
  | "canEatButNoIdea"
  | "refreshingComfort"
  | "safeAndFamiliar";

export type AppetiteDetail =
  | "smallLightMeal"
  | "coldDrinkWithSimpleStaple"
  | "normalButNotGreasy";

export type StapleType =
  | "rice"
  | "noodle"
  | "riceNoodle"
  | "wrap"
  | "lightMeal"
  | "sandwich"
  | "riceBall"
  | "other";

export type TasteTag =
  | "refreshing"
  | "notGreasy"
  | "sweetSour"
  | "savory"
  | "tomato"
  | "milky"
  | "warmComfort"
  | "comfortAfterEating"
  | "spicy"
  | "heavyOil";

export type RiskLevel = "low" | "medium" | "high" | "unknown";

export type RiskType =
  | "spicy"
  | "hygiene"
  | "portion"
  | "photoMismatch"
  | "delivery"
  | "value";

export type RiskTag = {
  type: RiskType;
  level: RiskLevel;
  message: string;
};

export type UserProfile = {
  id: string;
  budgetMin: number;
  budgetMax: number;
  spiceTolerance: "none" | "low" | "medium" | "high";
  bannedFoodNames: string[];
  bannedKeywords: string[];
  preferredStapleRanking: StapleType[];
  preferredTasteTags: TasteTag[];
};

export type OrderRecord = {
  id: string;
  shopName: string;
  dishName: string;
  orderedAt: string;
  price: number;
  stapleType: StapleType;
  tags: TasteTag[];
  userRating?: "satisfied" | "neutral" | "unsatisfied";
};

export type ReviewSummary = {
  positiveSnippets: string[];
  neutralSnippets: string[];
  negativeSnippets: string[];
  riskKeywords: string[];
  templatedPraiseSuspected: boolean;
  recentNegativeCluster?: string;
  hasHygieneEvidence?: boolean;
  hasLicenseOrKitchenEvidence?: boolean;
};

export type FoodCandidate = {
  id: string;
  shopName: string;
  dishName: string;
  imageUrl: string;
  price: number;
  stapleType: StapleType;
  tasteTags: TasteTag[];
  supportsNoSpicyNote: boolean;
  isNewToUser: boolean;
  reviewSummary: ReviewSummary;
};

export type RankedCandidate = FoodCandidate & {
  score: number;
  reasons: string[];
  riskTags: RiskTag[];
};
```

---

## 25. UI 风格要求

首版 UI 简洁即可，但要清晰。

建议：

- 页面居中；
- 最大宽度 900px；
- 卡片式布局；
- 推荐候选用三张卡片；
- 风险标签使用不同样式区分：
  - 低风险：普通标签；
  - 中风险：黄色/警示样式；
  - 高风险：红色/明显警示样式；
  - 信息不足：灰色标签；
- 按钮清晰；
- 不要过度动画。

颜色可以简洁：

```text
背景：#f7f7f7
卡片：#ffffff
主按钮：#111111
警示：#b45309
高风险：#b91c1c
低风险：#166534
未知风险：#6b7280
```

---

## 26. Web MVP 推荐页面示例

推荐页可以长这样：

```text
今天推荐这 3 个

[候选 1]
鸡蛋金枪鱼饭团 + 冰柠茶
清爽饭团社 · ¥26
推荐理由：
- 适合没胃口时吃，负担较小
- 价格在你的预算范围内
- 清爽、不油腻，符合当前状态
风险提示：
- 辣味风险：低
- 卫生风险：低
- 分量风险：低
差评摘要：
- 有人反馈饮品冰块较多，但未发现卫生集中差评

[选这个] [不想吃这个]

[候选 2]
番茄牛肉轻食饭
……
```

---

## 27. 测试用例

实现后必须检查以下行为。

### 27.1 不吃辣过滤

输入候选包含：

```text
麻辣香锅
番茄牛腩饭
香辣鸡腿饭
```

预期：

```text
麻辣香锅不出现
香辣鸡腿饭如果不支持不辣则不出现
番茄牛腩饭可以出现
```

### 27.2 备注不辣风险

候选：

```text
川味牛肉饭
支持备注不辣
差评没有“备注不辣还是辣”
```

预期：

```text
可以出现
必须显示辣味残留风险
```

### 27.3 备注不辣仍然辣

候选差评包含：

```text
备注不辣还是辣
```

预期：

```text
直接不推荐
```

### 27.4 卫生硬过滤

候选差评包含：

```text
吃完拉肚子
食材不新鲜
包装脏
```

预期：

```text
直接不推荐
```

### 27.5 卫生信息不足

候选没有后厨、证照、实拍信息，但也没有明确卫生差评。

预期：

```text
可以出现
必须显示“卫生信息不足”
排序不应过高
```

### 27.6 没胃口场景

用户选择：

```text
身体没胃口，想吃少一点
```

预期：

```text
推荐中优先出现轻食、饭团、三明治、冰饮 + 简单主食
不推荐炸鸡、烧烤、重油盖饭
```

### 27.7 拒绝后重推

用户拒绝原因：

```text
担心卫生
```

预期：

```text
下一批减少卫生信息不足候选
提高卫生证据充分候选
```

### 27.8 满意反馈

用户点击：

```text
满意
```

预期：

```text
记录正向反馈
不继续追问
```

### 27.9 不满意反馈

用户点击：

```text
不满意
```

预期：

```text
展示原因选择
保存原因
```

### 27.10 上传日志

用户确认一次模拟上传。

预期：

```text
LocalStorage 新增一条上传日志
隐私页可以查看
可以删除单条日志
可以清空全部日志
```

---

## 28. 开发阶段拆分

请按以下顺序实现。

### 阶段 1：项目初始化

- 创建 Vite React TS 项目；
- 创建目录结构；
- 添加基础 CSS；
- 确保页面能显示首页。

### 阶段 2：类型与 mock 数据

- 编写 `types.ts`；
- 编写默认用户档案；
- 编写 mock 历史订单；
- 编写至少 10 个 mock 推荐候选。

### 阶段 3：推荐引擎

- 实现硬过滤；
- 实现软降权；
- 实现加分规则；
- 实现返回 3 个候选；
- 实现风险标签生成；
- 实现 debugSummary。

### 阶段 4：页面流程

- 首页；
- 场景选择页；
- 心情选择页；
- 推荐结果页；
- 隐私页。

### 阶段 5：反馈与重推

- 实现“不想吃这个”；
- 实现拒绝原因；
- 实现“换一批”；
- 实现满意 / 一般 / 不满意；
- 实现不满意原因记录。

### 阶段 6：隐私日志

- 实现上传预览；
- 实现确认上传；
- 写入 LocalStorage；
- 展示日志；
- 删除日志；
- 清空日志。

### 阶段 7：检查与修复

- 跑通全部测试用例；
- 检查 TypeScript 类型；
- 检查刷新页面后上传日志是否保留；
- 检查不推荐项是否被过滤；
- 检查 UI 是否清晰可用。

---

## 29. 运行方式

实现后应支持：

```bash
npm install
npm run dev
```

在浏览器打开 Vite 输出地址，通常是：

```text
http://localhost:5173
```

---

## 30. 后续迁移到 App 的要求

当前 Web MVP 的代码应保持较好的分层，方便后续迁移到 App。

必须保证：

```text
推荐逻辑不要写在页面组件中
风险规则不要写在按钮事件里
mock 数据和业务逻辑分离
隐私日志模块独立
页面状态和推荐计算分离
```

后续迁移 App 时可以复用：

```text
src/domain/
src/data/
src/privacy/
```

主要替换：

```text
pages/
components/
styles/
```

也就是说，Web 端先验证业务逻辑，App 端后续只替换 UI 层。

---

## 31. 当前阶段不要做的事情

不要做：

```text
真实外卖平台登录
真实订单读取
真实支付
真实定位
真实云端上传
自动下单
读取用户聊天记录
读取手机号
读取地址
读取订单号
复杂后端服务
```

首版只做本地可运行 Web MVP。

---

## 32. 交付标准

完成后，项目应满足：

1. `npm install` 成功；
2. `npm run dev` 成功；
3. 首页可进入完整流程；
4. 能生成 3 个推荐候选；
5. 高风险卫生候选不会出现；
6. 明显辣味候选不会出现；
7. 支持拒绝原因并重新推荐；
8. 支持满意 / 一般 / 不满意反馈；
9. 支持上传前审核模拟；
10. 支持本地上传日志；
11. 刷新页面后上传日志仍存在；
12. 代码结构清晰，推荐逻辑独立，便于未来转 App。
