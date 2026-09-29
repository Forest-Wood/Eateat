# Codex 开发说明：饭选助手 Web MVP 外卖平台数据接入预备版

## 0. 本次任务目标

在已有“饭选助手 Web MVP”的基础上，开始进入外卖平台数据接入阶段。

当前阶段不要直接接入真实美团/饿了么账号，不要做爬虫，不要逆向接口，不要自动读取用户外卖账号。  
本阶段目标是先建立一套**合规、可控、可扩展的数据接入层**，让项目具备未来接入外卖平台数据的能力。

本轮需要实现：

1. 新增统一的外卖平台数据类型；
2. 新增平台适配器接口；
3. 新增 mock 平台适配器；
4. 新增手动导入适配器；
5. 新增 JSON / CSV 手动导入功能；
6. 新增导入前预览和用户确认；
7. 新增导入数据的 LocalStorage 存储；
8. 新增“已导入数据”查看和删除；
9. 将导入的历史订单接入推荐引擎；
10. 保留美团和饿了么官方接口 placeholder；
11. 隐私页增加“导入数据管理”说明；
12. 不破坏已有账号、历史选择、反馈、推荐、头像、账号菜单等功能。

---

## 1. 当前阶段原则

### 1.1 不做的事情

本阶段不要做：

```text
真实美团登录
真实饿了么登录
真实淘宝闪购登录
真实外卖平台 OAuth
真实订单 API 请求
真实外卖平台爬虫
逆向外卖平台接口
自动读取浏览器 Cookie
自动读取用户手机号
自动读取用户地址
自动下单
自动评价
真实云端上传
```

### 1.2 要做的事情

本阶段只做：

```text
统一平台数据模型
统一平台适配器接口
mock 数据适配器
手动导入 JSON / CSV
导入前预览
用户确认后本地保存
导入数据查看和删除
推荐引擎使用导入的订单数据
美团 / 饿了么 placeholder 文件
```

---

## 2. 推荐目录结构更新

在现有项目中新增或修改：

```text
src/
  integrations/
    types.ts
    platformAdapter.ts
    mockPlatformAdapter.ts
    manualImportAdapter.ts
    meituanAdapter.placeholder.ts
    elemeAdapter.placeholder.ts
    importParser.ts
    importedOrderStorage.ts

  pages/
    DataImportPage.tsx

  components/
    ImportPreviewPanel.tsx
    ImportedOrderList.tsx

  domain/
    recommendationEngine.ts
    types.ts

  storage/
    storageKeys.ts

  privacy/
    uploadAuditLog.ts

  services/
    cloudSyncService.ts
```

如果现有项目已有相近目录，请在原结构上增量修改，不要大规模重构。

---

## 3. 页面类型更新

将页面类型更新为：

```ts
type Page =
  | "login"
  | "register"
  | "tasteOnboarding"
  | "accountSettings"
  | "home"
  | "scenario"
  | "mood"
  | "recommendation"
  | "postMealFeedback"
  | "choiceHistory"
  | "dataImport"
  | "privacy";
```

新增页面：

```text
dataImport  外卖数据导入页
```

---

## 4. 账号菜单更新

右上角账号菜单增加入口：

```text
[数据导入]
```

推荐菜单结构：

```text
用户头像
用户名
账号状态：本地账号

[账号设置]
[修改口味设定]
[历史选择]
[数据导入]
[隐私与数据]
[退出登录]
```

点击“数据导入”后进入：

```text
dataImport
```

从账号菜单进入数据导入页时，必须遵守之前的来源页返回逻辑：

```text
返回按钮应返回进入数据导入页之前的页面，而不是固定返回首页。
```

---

## 5. 外卖平台统一数据类型

新增文件：

```text
src/integrations/types.ts
```

### 5.1 平台枚举

```ts
export type DeliveryPlatform =
  | "meituan"
  | "eleme"
  | "manual"
  | "mock";
```

### 5.2 平台订单记录

```ts
export type PlatformOrderRecord = {
  id: string;
  userId: string;
  platform: DeliveryPlatform;
  shopName: string;
  dishName: string;
  price: number;
  orderedAt: string;
  imageUrl?: string;
  category?: string;
  quantity?: number;
  userFeedback?: "satisfied" | "neutral" | "unsatisfied" | "noFeedback";
  tags: string[];
  rawSource: "imported" | "api" | "manual" | "mock";
  importedAt: string;
};
```

### 5.3 平台评价摘要

```ts
export type PlatformReviewSummary = {
  shopName: string;
  dishName?: string;
  positiveSnippets: string[];
  neutralSnippets: string[];
  negativeSnippets: string[];
  riskKeywords: string[];
  templatedPraiseSuspected?: boolean;
  recentNegativeCluster?: string;
  hasHygieneEvidence?: boolean;
  hasLicenseOrKitchenEvidence?: boolean;
};
```

### 5.4 连接结果

```ts
export type ConnectionResult = {
  success: boolean;
  mode: "mock" | "local-import" | "official-api-placeholder";
  message: string;
};
```

---

## 6. 平台适配器接口

新增文件：

```text
src/integrations/platformAdapter.ts
```

内容：

```ts
import {
  ConnectionResult,
  DeliveryPlatform,
  PlatformOrderRecord,
  PlatformReviewSummary
} from "./types";

export interface DeliveryPlatformAdapter {
  platform: DeliveryPlatform;

  connect(): Promise<ConnectionResult>;

  fetchRecentOrders(params: {
    userId: string;
    limit?: number;
  }): Promise<PlatformOrderRecord[]>;

  fetchShopReviews?(params: {
    shopName: string;
    dishName?: string;
  }): Promise<PlatformReviewSummary[]>;
}
```

要求：

1. 推荐系统未来只依赖该接口；
2. 不在推荐引擎中直接写美团或饿了么逻辑；
3. 外部平台变化时只替换 adapter，不重写推荐引擎。

---

## 7. Mock 平台适配器

新增文件：

```text
src/integrations/mockPlatformAdapter.ts
```

实现：

```ts
import { DeliveryPlatformAdapter } from "./platformAdapter";
import { ConnectionResult, PlatformOrderRecord } from "./types";

export class MockPlatformAdapter implements DeliveryPlatformAdapter {
  platform = "mock" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: true,
      mode: "mock",
      message: "当前使用 mock 外卖数据。"
    };
  }

  async fetchRecentOrders(params: {
    userId: string;
    limit?: number;
  }): Promise<PlatformOrderRecord[]> {
    // 从 mock 数据或 LocalStorage 中返回模拟订单
    return [];
  }
}
```

要求：

1. 能返回 mock 外卖历史订单；
2. mock 数据应包含不同平台、不同口味、不同反馈；
3. 用于测试推荐引擎是否能消费平台订单数据。

---

## 8. 手动导入适配器

新增文件：

```text
src/integrations/manualImportAdapter.ts
```

实现：

```ts
import { DeliveryPlatformAdapter } from "./platformAdapter";
import { ConnectionResult, PlatformOrderRecord } from "./types";
import { getImportedOrders } from "./importedOrderStorage";

export class ManualImportAdapter implements DeliveryPlatformAdapter {
  platform = "manual" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: true,
      mode: "local-import",
      message: "当前使用用户手动导入的外卖数据。"
    };
  }

  async fetchRecentOrders(params: {
    userId: string;
    limit?: number;
  }): Promise<PlatformOrderRecord[]> {
    const orders = getImportedOrders(params.userId);
    return typeof params.limit === "number"
      ? orders.slice(0, params.limit)
      : orders;
  }
}
```

要求：

1. 从 LocalStorage 读取用户导入数据；
2. 只返回当前 userId 的导入订单；
3. 默认按 orderedAt 倒序；
4. 不混用不同账号的数据。

---

## 9. 美团和饿了么 Placeholder

### 9.1 美团 Placeholder

新增文件：

```text
src/integrations/meituanAdapter.placeholder.ts
```

内容：

```ts
import { DeliveryPlatformAdapter } from "./platformAdapter";
import { ConnectionResult, PlatformOrderRecord } from "./types";

export class MeituanAdapterPlaceholder implements DeliveryPlatformAdapter {
  platform = "meituan" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: false,
      mode: "official-api-placeholder",
      message: "美团官方接口暂未接入。当前仅保留适配器占位。"
    };
  }

  async fetchRecentOrders(_params: {
    userId: string;
    limit?: number;
  }): Promise<PlatformOrderRecord[]> {
    throw new Error("MeituanAdapterPlaceholder 尚未实现真实接口。");
  }
}
```

### 9.2 饿了么 Placeholder

新增文件：

```text
src/integrations/elemeAdapter.placeholder.ts
```

内容：

```ts
import { DeliveryPlatformAdapter } from "./platformAdapter";
import { ConnectionResult, PlatformOrderRecord } from "./types";

export class ElemeAdapterPlaceholder implements DeliveryPlatformAdapter {
  platform = "eleme" as const;

  async connect(): Promise<ConnectionResult> {
    return {
      success: false,
      mode: "official-api-placeholder",
      message: "饿了么官方接口暂未接入。当前仅保留适配器占位。"
    };
  }

  async fetchRecentOrders(_params: {
    userId: string;
    limit?: number;
  }): Promise<PlatformOrderRecord[]> {
    throw new Error("ElemeAdapterPlaceholder 尚未实现真实接口。");
  }
}
```

要求：

1. placeholder 文件存在；
2. 不进行真实网络请求；
3. 页面中不要误导用户说已经接入真实平台；
4. 隐私页明确说明当前仅支持本地导入和 mock 数据。

---

## 10. 手动导入数据格式

### 10.1 JSON 格式

支持用户上传 JSON 文件。

推荐格式：

```json
[
  {
    "platform": "meituan",
    "shopName": "番茄研究所",
    "dishName": "番茄牛肉轻食饭",
    "price": 33,
    "orderedAt": "2026-07-06T18:30:00",
    "category": "rice",
    "tags": ["tomato", "sweetSour", "notGreasy"],
    "userFeedback": "satisfied"
  },
  {
    "platform": "eleme",
    "shopName": "清爽饭团社",
    "dishName": "鸡蛋金枪鱼饭团 + 冰柠茶",
    "price": 26,
    "orderedAt": "2026-07-05T12:20:00",
    "category": "riceBall",
    "tags": ["refreshing", "notGreasy"],
    "userFeedback": "neutral"
  }
]
```

### 10.2 CSV 格式

支持用户上传 CSV 文件。

CSV 表头：

```csv
platform,shopName,dishName,price,orderedAt,category,tags,userFeedback
```

示例：

```csv
meituan,番茄研究所,番茄牛肉轻食饭,33,2026-07-06T18:30:00,rice,"tomato;sweetSour;notGreasy",satisfied
eleme,清爽饭团社,鸡蛋金枪鱼饭团 + 冰柠茶,26,2026-07-05T12:20:00,riceBall,"refreshing;notGreasy",neutral
```

### 10.3 字段说明

必须字段：

```text
shopName
dishName
price
orderedAt
```

可选字段：

```text
platform
category
tags
userFeedback
imageUrl
quantity
```

默认值：

```text
platform = manual
tags = []
rawSource = imported
importedAt = 当前时间
userId = 当前登录用户 id
```

---

## 11. 导入解析器

新增文件：

```text
src/integrations/importParser.ts
```

需要实现：

```ts
import { PlatformOrderRecord } from "./types";

export type ImportParseResult = {
  validOrders: PlatformOrderRecord[];
  invalidRows: {
    rowIndex: number;
    reason: string;
    raw: unknown;
  }[];
};

export function parseImportedJson(
  input: string,
  userId: string
): ImportParseResult;

export function parseImportedCsv(
  input: string,
  userId: string
): ImportParseResult;
```

### 11.1 JSON 解析要求

1. 支持数组格式；
2. 检查必须字段；
3. price 转 number；
4. orderedAt 校验为可解析日期；
5. tags 支持数组；
6. 自动补充 id、userId、rawSource、importedAt。

### 11.2 CSV 解析要求

1. 读取第一行为表头；
2. 支持 tags 用分号分隔；
3. 检查必须字段；
4. 解析失败行进入 invalidRows；
5. 不因为少数错误行导致整个文件失败。

### 11.3 ID 生成

可以使用：

```ts
crypto.randomUUID()
```

如果兼容性问题，可用：

```ts
`imported-${Date.now()}-${Math.random().toString(36).slice(2)}`
```

---

## 12. 导入数据存储

新增文件：

```text
src/integrations/importedOrderStorage.ts
```

更新 `STORAGE_KEYS`：

```ts
export const STORAGE_KEYS = {
  currentUser: "meal_assistant_current_user",
  users: "meal_assistant_users",
  profile: "meal_assistant_profile",
  feedback: "meal_assistant_feedback",
  choiceHistory: "meal_assistant_choice_history",
  uploadLogs: "meal_assistant_upload_logs",
  importedOrders: "meal_assistant_imported_orders"
} as const;
```

实现函数：

```ts
import { PlatformOrderRecord } from "./types";

export function getImportedOrders(userId: string): PlatformOrderRecord[];

export function saveImportedOrders(
  userId: string,
  orders: PlatformOrderRecord[]
): void;

export function appendImportedOrders(
  userId: string,
  orders: PlatformOrderRecord[]
): void;

export function deleteImportedOrder(
  userId: string,
  orderId: string
): void;

export function clearImportedOrders(userId: string): void;
```

要求：

1. 所有订单必须和 userId 绑定；
2. 不同账号导入数据不能混用；
3. 默认按 orderedAt 倒序返回；
4. 清空当前账号导入数据时，不影响其他账号；
5. 不影响 choiceHistory。

---

## 13. 数据导入页

新增页面：

```text
src/pages/DataImportPage.tsx
```

页面标题：

```text
外卖数据导入
```

页面说明：

```text
你可以先通过手动导入外卖历史数据，让推荐系统了解你的真实点餐习惯。
当前不会连接真实美团或饿了么账号，数据仅保存在本地。
```

页面功能：

```text
[上传 JSON]
[上传 CSV]
[下载 JSON 模板]
[下载 CSV 模板]
[查看已导入数据]
[清空导入数据]
[返回]
```

---

## 14. 导入前预览

上传文件后，不应立即写入 LocalStorage。

必须先展示导入预览。

预览内容：

```text
即将导入的数据：

有效记录：12 条
无效记录：2 条

将保存：
- 店铺名
- 菜品名
- 价格
- 下单时间
- 平台
- 标签
- 用户反馈状态

不会保存：
- 地址
- 支付信息
- 手机号
- 订单号
- 聊天记录

[确认导入]
[取消]
```

如果存在无效记录，展示：

```text
无效记录：
第 3 行：缺少 dishName
第 7 行：price 不是数字
```

---

## 15. ImportPreviewPanel 组件

新增：

```text
src/components/ImportPreviewPanel.tsx
```

Props：

```ts
type ImportPreviewPanelProps = {
  validCount: number;
  invalidRows: {
    rowIndex: number;
    reason: string;
  }[];
  onConfirm: () => void;
  onCancel: () => void;
};
```

要求：

1. 预览必须清晰说明保存字段；
2. 明确说明不会保存地址、支付信息、手机号、订单号；
3. 用户确认后才写入 LocalStorage；
4. 取消后不写入任何数据。

---

## 16. 已导入数据列表

新增组件：

```text
src/components/ImportedOrderList.tsx
```

展示字段：

```text
下单时间
平台
店铺名
菜品名
价格
反馈状态
```

示例：

```text
2026-07-06 晚饭
美团 · 番茄研究所 · 番茄牛肉轻食饭 · ¥33
反馈：满意
```

不要默认展示：

```text
完整原始 JSON
导入内部 ID
LocalStorage key
```

可以提供删除单条按钮：

```text
[删除]
```

---

## 17. 下载模板功能

### 17.1 JSON 模板

点击“下载 JSON 模板”时，生成文件：

```text
meal-orders-template.json
```

内容：

```json
[
  {
    "platform": "meituan",
    "shopName": "示例店铺",
    "dishName": "番茄牛肉饭",
    "price": 32,
    "orderedAt": "2026-07-06T18:30:00",
    "category": "rice",
    "tags": ["tomato", "notGreasy"],
    "userFeedback": "satisfied"
  }
]
```

### 17.2 CSV 模板

点击“下载 CSV 模板”时，生成文件：

```text
meal-orders-template.csv
```

内容：

```csv
platform,shopName,dishName,price,orderedAt,category,tags,userFeedback
meituan,示例店铺,番茄牛肉饭,32,2026-07-06T18:30:00,rice,tomato;notGreasy,satisfied
```

---

## 18. 推荐引擎接入导入订单

### 18.1 当前目标

推荐引擎应能使用用户导入的历史订单。

逻辑：

```text
如果当前用户有导入订单：
  将导入订单转换为推荐引擎可用的 recentOrders
  与 mockRecentOrders 合并或替代

如果当前用户没有导入订单：
  继续使用 mockRecentOrders 或本地历史选择
```

推荐优先级建议：

```text
当前账号导入订单
当前账号历史选择
mockRecentOrders
```

---

### 18.2 转换函数

建议新增：

```text
src/integrations/orderTransform.ts
```

实现：

```ts
import { OrderRecord } from "../domain/types";
import { PlatformOrderRecord } from "./types";

export function platformOrderToOrderRecord(
  order: PlatformOrderRecord
): OrderRecord {
  return {
    id: order.id,
    shopName: order.shopName,
    dishName: order.dishName,
    orderedAt: order.orderedAt,
    price: order.price,
    stapleType: mapCategoryToStapleType(order.category),
    tags: mapTagsToTasteTags(order.tags),
    userRating: mapFeedbackToUserRating(order.userFeedback)
  };
}
```

需要实现映射：

```ts
function mapCategoryToStapleType(category?: string): StapleType;
function mapTagsToTasteTags(tags: string[]): TasteTag[];
function mapFeedbackToUserRating(
  feedback?: PlatformOrderRecord["userFeedback"]
): "satisfied" | "neutral" | "unsatisfied" | undefined;
```

---

### 18.3 推荐解释更新

“本次推荐依据”中可以增加：

如果有导入订单：

```text
已参考你导入的外卖历史记录。
```

如果没有导入订单：

```text
当前未导入外卖历史，主要使用本地偏好和模拟候选进行推荐。
```

---

### 18.4 推荐引擎验收标准

必须满足：

1. 导入订单后，推荐引擎能读取并使用；
2. 导入订单不影响其他账号；
3. 没有导入订单时，原推荐流程仍可用；
4. 导入订单能影响历史偏好分；
5. 推荐依据能提示是否参考了导入数据；
6. 不把导入数据直接当作推荐候选，除非已有转换逻辑明确支持。

---

## 19. 隐私页更新

隐私页增加“导入数据管理”说明。

新增说明：

```text
外卖数据导入

当前支持：
- 手动导入 JSON / CSV
- 本地保存
- 导入前预览
- 随时删除

当前不支持：
- 自动登录美团
- 自动登录饿了么
- 自动读取平台订单
- 真实云端上传

导入数据仅保存在当前浏览器 LocalStorage 中。
```

如果已有云端接口说明，保留：

```text
云端上传暂未实现，当前仅保留接口。
```

---

## 20. 隐私与导入日志

建议在上传日志之外，新增简单导入日志，或在导入数据页展示导入时间。

首版可简化为：

```text
每条 PlatformOrderRecord 自带 importedAt
```

不必单独做复杂日志。

如果要增加导入日志，可后续再做。

---

## 21. 数据导入安全规则

必须保证：

1. 上传文件只在浏览器本地解析；
2. 不上传到云端；
3. 导入前必须预览；
4. 用户确认后才保存；
5. 用户可以删除导入数据；
6. 删除当前账号导入数据不影响其他账号；
7. 导入数据不包含地址、支付信息、手机号、订单号；
8. 如果用户导入的 JSON/CSV 中包含额外字段，解析器应忽略未知字段；
9. 不在页面默认展示原始文件全文。

---

## 22. 错误处理

### 22.1 文件格式错误

如果 JSON 格式错误：

```text
文件格式错误：无法解析 JSON。
```

如果 CSV 为空：

```text
CSV 文件为空或缺少表头。
```

如果缺少必须字段：

```text
部分记录缺少必要字段，已列入无效记录。
```

### 22.2 空文件

```text
未读取到可导入的订单记录。
```

### 22.3 全部无效

```text
没有可导入的有效记录，请检查模板格式。
```

### 22.4 重复导入

首版可以允许重复导入。  
更好的做法：

```text
如果 shopName + dishName + orderedAt + price 完全相同，则视为重复，跳过或提示。
```

建议实现轻量去重：

```ts
const duplicateKey = `${shopName}-${dishName}-${orderedAt}-${price}`;
```

---

## 23. Mock 数据要求

新增 mock 平台订单至少 8 条，覆盖：

```text
满意的饭类订单
一般的轻食订单
不满意的油腻订单
价格较高订单
价格较低订单
番茄 / 酸甜类订单
清爽饭团类订单
重复吃过的同类订单
```

用于测试推荐引擎。

---

## 24. 测试用例

### 24.1 数据导入入口测试

操作：

```text
登录账号
点击右上角账号菜单
点击“数据导入”
```

预期：

```text
进入外卖数据导入页
页面有上传 JSON、上传 CSV、下载模板、查看已导入数据、清空导入数据
```

---

### 24.2 JSON 导入测试

操作：

```text
上传符合模板的 JSON 文件
```

预期：

```text
出现导入预览
显示有效记录数量
点击确认导入后写入 LocalStorage
已导入数据列表显示订单
```

---

### 24.3 CSV 导入测试

操作：

```text
上传符合模板的 CSV 文件
```

预期：

```text
出现导入预览
tags 能按分号拆分
确认后写入 LocalStorage
```

---

### 24.4 无效记录测试

操作：

```text
上传缺少 dishName 或 price 错误的文件
```

预期：

```text
无效记录显示行号和原因
有效记录仍可导入
```

---

### 24.5 取消导入测试

操作：

```text
上传文件
预览页点击取消
```

预期：

```text
不写入 LocalStorage
已导入数据列表不变化
```

---

### 24.6 当前账号隔离测试

操作：

```text
账号 A 导入数据
退出登录
账号 B 登录
进入数据导入页
```

预期：

```text
账号 B 看不到账号 A 的导入数据
```

---

### 24.7 推荐引擎使用导入数据测试

操作：

```text
账号 A 导入多条番茄 / 清爽类满意订单
进入推荐流程
```

预期：

```text
推荐依据提示已参考导入的外卖历史记录
推荐排序受到导入订单偏好影响
```

---

### 24.8 清空导入数据测试

操作：

```text
点击清空导入数据
确认清空
```

预期：

```text
当前账号导入订单被清空
其他账号导入订单不受影响
推荐流程仍可用
```

---

### 24.9 Placeholder 测试

操作：

```text
检查 meituanAdapter.placeholder.ts 和 elemeAdapter.placeholder.ts
```

预期：

```text
文件存在
不做真实请求
connect 返回 official-api-placeholder
fetchRecentOrders 抛出未实现错误
```

---

## 25. 不要破坏的既有功能

本轮不能破坏：

```text
账号注册
登录
退出登录
头像设置
口味初始化
修改口味设定
今日推荐流程
横向三卡展示
不想吃页面级浮层
选这个二次确认
确认选择即写入历史
饭后反馈不反馈选项
饭后反馈隐私确认
历史选择页
隐私页
本地上传日志
云端 mock 接口
```

---

## 26. 本轮交付标准

完成后应满足：

1. `npm install` 成功；
2. `npm run dev` 成功；
3. 账号菜单出现“数据导入”入口；
4. 数据导入页可访问；
5. 支持下载 JSON 模板；
6. 支持下载 CSV 模板；
7. 支持上传 JSON；
8. 支持上传 CSV；
9. 上传后先展示导入预览；
10. 用户确认后才写入 LocalStorage；
11. 取消导入不写入数据；
12. 无效记录有明确提示；
13. 已导入数据可查看；
14. 可删除单条导入数据；
15. 可清空当前账号导入数据；
16. 导入数据和 userId 绑定；
17. 不同账号导入数据互不混用；
18. 推荐引擎能读取当前账号导入订单；
19. 推荐依据能提示是否参考了导入数据；
20. 美团和饿了么 placeholder 存在；
21. placeholder 不做真实网络请求；
22. 隐私页说明当前仅支持本地导入，不自动连接真实平台；
23. 不破坏已有推荐、历史、反馈、账号、头像等功能。
