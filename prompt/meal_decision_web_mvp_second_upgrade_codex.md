# Codex 开发说明：饭选助手 Web MVP 第二轮交互优化

## 0. 本次任务目标

在已有“饭选助手 Web MVP”和上一轮交互优化的基础上，继续完成第二轮修改。

本轮重点：

1. 修复“不想吃这个”小窗超出卡片范围导致显示不完整的问题；
2. 将推荐页的三个候选卡片改为横向排列，减少鼠标滚动操作；
3. 增加“账号历史选择”功能，简明展示用户过去选了什么；
4. 饭后反馈提交后，增加“本地保存确认”；
5. 用户创建账号后，将账户和口味初始化数据保存在本地；
6. 重新登录同一账号时，不需要重新初始化；
7. 不同账号之间的口味档案、历史选择和反馈不能混用；
8. 云端上传功能暂不实现，但保留接口和类型结构。

当前阶段仍然是 **Web MVP**：

- 不接真实外卖平台；
- 不接真实后端；
- 不接真实数据库；
- 不做真实支付；
- 不做真实定位；
- 不做自动下单；
- 数据继续以 LocalStorage 为主。

---

## 1. 技术栈保持不变

继续使用：

```text
React
TypeScript
Vite
CSS Modules 或普通 CSS
LocalStorage
```

不要为了本轮修改引入复杂状态管理或后端服务。  
可以继续用 `useState` 管理页面流转，也可以在已有结构上做轻量封装。

---

## 2. 页面类型更新

请将页面状态更新为：

```ts
type Page =
  | "login"
  | "register"
  | "tasteOnboarding"
  | "home"
  | "scenario"
  | "mood"
  | "recommendation"
  | "postMealFeedback"
  | "choiceHistory"
  | "privacy";
```

新增页面：

```text
choiceHistory  历史选择页
```

原有页面继续保留：

```text
login
register
tasteOnboarding
home
scenario
mood
recommendation
postMealFeedback
privacy
```

---

## 3. 推荐页三卡横向排列

### 3.1 修改目标

当前三个推荐卡片如果纵向排列，会增加鼠标滚动和页面滑动成本。  
请在桌面端将三个候选改为横向三列展示。

推荐结构：

```text
推荐结果页

[候选 1] [候选 2] [候选 3]
```

---

### 3.2 CSS 建议

推荐使用 CSS Grid：

```css
.recommendationGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(260px, 1fr));
  gap: 20px;
  align-items: stretch;
}
```

响应式规则：

```css
@media (max-width: 1000px) {
  .recommendationGrid {
    grid-template-columns: repeat(2, minmax(260px, 1fr));
  }
}

@media (max-width: 700px) {
  .recommendationGrid {
    grid-template-columns: 1fr;
  }
}
```

---

### 3.3 卡片高度处理

为了让三张卡片视觉更整齐：

```css
.candidateCard {
  display: flex;
  flex-direction: column;
  min-height: 520px;
  position: relative;
}

.cardActions {
  margin-top: auto;
}
```

建议：

1. 图片区域高度统一；
2. 推荐理由和风险摘要可限制最大高度；
3. 长文本可以折叠或在卡片内部滚动；
4. 操作按钮固定在卡片底部；
5. 不要让一张卡片的长内容把其他卡片挤得难以比较。

---

### 3.4 验收标准

必须满足：

1. 桌面端三个候选横向排列；
2. 用户能在同一屏内比较三个候选；
3. 平板端可以两列；
4. 手机窄屏可以一列；
5. 卡片按钮仍然清晰可用；
6. 不影响“选这个”二次确认；
7. 不影响“不想吃这个”弹窗。

---

## 4. “不想吃这个”弹窗改为页面级浮层

### 4.1 当前问题

上一版“不想吃这个”弹窗如果作为卡片内部元素渲染，可能被卡片容器裁剪。  
尤其三张卡片横向排列后，第三张卡片右侧空间不足，弹窗可能显示不完整。

---

### 4.2 修改目标

“不想吃这个”弹窗不能再依附在卡片内部普通布局中。  
请改为页面级浮层。

推荐实现：

```text
点击“不想吃这个”
↓
获取按钮的 getBoundingClientRect()
↓
在 recommendation 页面根容器或 body 级别渲染 RejectPopover
↓
使用 position: fixed 定位
↓
根据视口空间自动调整位置
```

---

### 4.3 状态设计

推荐在 `RecommendationPage` 中维护：

```ts
type RejectPopoverState = {
  candidateId: string;
  anchorRect: DOMRect;
} | null;
```

或：

```ts
const [rejectPopover, setRejectPopover] = useState<{
  candidateId: string;
  anchorRect: DOMRect;
} | null>(null);
```

按钮点击时：

```ts
const rect = event.currentTarget.getBoundingClientRect();
setRejectPopover({
  candidateId: candidate.id,
  anchorRect: rect
});
```

---

### 4.4 弹窗位置计算规则

弹窗宽度建议固定为 `280px`。  
高度建议最大 `360px`，内部滚动。

伪逻辑：

```ts
const POPOVER_WIDTH = 280;
const POPOVER_HEIGHT = 360;
const MARGIN = 12;

let left = anchorRect.right + MARGIN;
let top = anchorRect.top;

if (left + POPOVER_WIDTH > window.innerWidth - MARGIN) {
  left = anchorRect.left - POPOVER_WIDTH - MARGIN;
}

if (left < MARGIN) {
  left = window.innerWidth - POPOVER_WIDTH - MARGIN;
}

if (top + POPOVER_HEIGHT > window.innerHeight - MARGIN) {
  top = window.innerHeight - POPOVER_HEIGHT - MARGIN;
}

if (top < MARGIN) {
  top = MARGIN;
}
```

---

### 4.5 CSS 建议

```css
.rejectPopover {
  position: fixed;
  z-index: 1000;
  width: 280px;
  max-height: 360px;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
  border: 1px solid #e5e7eb;
}

.rejectPopoverBackdrop {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: transparent;
}
```

注意：

- `Backdrop` 透明即可；
- 点击 `Backdrop` 关闭弹窗；
- 弹窗本身 `z-index` 要高于 `Backdrop`；
- 弹窗不要被卡片 `overflow: hidden` 影响。

---

### 4.6 弹窗内容

内容保持：

```text
为什么不想吃？

[太贵]
[看起来油腻]
[没胃口]
[不想吃类似的]
[不想吃这家店]
[担心卫生]
[担心太辣]
[图片没食欲]

补充说明（可选）
[输入框]

[提交反馈]
[取消]
```

---

### 4.7 拒绝原因类型

如果已有则保持。没有则补充：

```ts
export type RejectionReason =
  | "tooExpensive"
  | "looksGreasy"
  | "lowAppetite"
  | "tooSimilar"
  | "dislikeShop"
  | "hygieneConcern"
  | "spicyConcern"
  | "badImage";
```

拒绝反馈结构：

```ts
export type RejectionFeedback = {
  candidateId: string;
  reasons: RejectionReason[];
  note?: string;
  createdAt: string;
  sessionOnly: boolean;
};
```

`sessionOnly` 默认为 `true`。

---

### 4.8 验收标准

必须满足：

1. 弹窗不被卡片裁剪；
2. 弹窗不会超出浏览器可视区域；
3. 第三张卡片点击“不想吃这个”时，弹窗也能完整显示；
4. 点击弹窗外部区域可以关闭；
5. 点击其他卡片“不想吃这个”时，旧弹窗关闭，新弹窗打开；
6. 提交拒绝反馈后，弹窗关闭并重新推荐；
7. 页面不需要滚动到下方才能选择拒绝原因。

---

## 5. “选这个”二次确认保持并适配横向卡片

上一轮已要求：

1. 点击“选这个”不立即跳转；
2. 当前卡片内容模糊；
3. 卡片上层出现确认面板；
4. 确认面板包含：
   - 确定选这个；
   - 还是再想想；
5. 点击“确定选这个”进入饭后反馈页；
6. 点击“还是再想想”恢复卡片。

本轮要求：

```text
横向三卡布局下，该确认层仍然只覆盖当前卡片。
```

不要让确认层覆盖整个推荐页。

建议卡片容器：

```css
.candidateCard {
  position: relative;
  overflow: hidden;
}
```

确认层：

```css
.selectionConfirmOverlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(6px);
  border-radius: 16px;
}
```

卡片内部内容模糊：

```css
.cardContentBlurred {
  filter: blur(4px);
  pointer-events: none;
}
```

---

## 6. 增加历史选择功能

### 6.1 功能目标

新增“历史选择”功能，用来简明展示当前账号过去选择过的餐食。

此功能不要做成复杂订单系统。  
目标是快速回答：

```text
我之前选了什么？
哪几次满意？
哪几次一般？
哪几次不满意？
最近是不是总在吃类似的？
```

---

### 6.2 首页入口

首页增加按钮：

```text
[历史选择]
```

推荐首页按钮顺序：

```text
[今天吃什么？]
[历史选择]
[隐私与数据日志]
[退出登录]
```

---

### 6.3 历史选择页

新增页面：

```text
choiceHistory
```

标题：

```text
历史选择
```

顶部筛选：

```text
[最近 7 天] [最近 30 天] [全部]
```

首版筛选可以先只做 UI，也可以简单按日期过滤。

---

### 6.4 历史条目展示字段

每条历史默认只展示：

```text
日期 / 时间
场景
菜品名
店铺名
价格
反馈结果
```

示例：

```text
2026-07-06 晚饭
番茄牛肉轻食饭 · 番茄研究所 · ¥33
反馈：满意
```

不要默认展示：

```text
完整推荐理由
完整风险分析
完整差评摘要
算法分数
上传日志
隐私字段
```

历史页要保持简洁。

---

### 6.5 可选展开信息

每条记录可以有“展开”按钮。  
展开后再显示：

```text
反馈原因
文字备注
当时心情
场景
```

默认折叠。

---

### 6.6 历史选择类型

在 `src/domain/types.ts` 中新增：

```ts
export type MealChoiceHistory = {
  id: string;
  userId: string;
  candidateId: string;
  shopName: string;
  dishName: string;
  price: number;
  scenario: MealScenario;
  mood: MoodState;
  selectedAt: string;
  feedbackRating?: "satisfied" | "neutral" | "unsatisfied";
  feedbackReasons?: string[];
  feedbackNote?: string;
};
```

---

### 6.7 LocalStorage Key

更新 `src/storage/storageKeys.ts`：

```ts
export const STORAGE_KEYS = {
  currentUser: "meal_assistant_current_user",
  users: "meal_assistant_users",
  profile: "meal_assistant_profile",
  feedback: "meal_assistant_feedback",
  choiceHistory: "meal_assistant_choice_history",
  uploadLogs: "meal_assistant_upload_logs"
} as const;
```

---

### 6.8 历史存储模块

新增文件：

```text
src/storage/choiceHistoryStorage.ts
```

实现函数：

```ts
export function getChoiceHistory(userId: string): MealChoiceHistory[];

export function saveChoiceHistoryRecord(record: MealChoiceHistory): void;

export function updateChoiceHistoryFeedback(
  historyId: string,
  feedback: {
    rating: "satisfied" | "neutral" | "unsatisfied";
    reasons?: string[];
    note?: string;
  }
): void;

export function deleteChoiceHistoryRecord(historyId: string): void;

export function clearChoiceHistory(userId: string): void;
```

要求：

1. 历史记录必须和 `userId` 绑定；
2. `getChoiceHistory(userId)` 只能返回当前用户的历史；
3. 默认按 `selectedAt` 倒序排列；
4. 不同用户之间历史不能混用。

---

### 6.9 历史选择页验收标准

必须满足：

1. 首页能进入历史选择页；
2. 历史页展示简明信息；
3. 默认按时间倒序排列；
4. 历史记录和当前账号绑定；
5. 退出登录后不展示上一个账号的历史；
6. 重新登录同一账号后能看到该账号历史；
7. 历史页不展示过多算法细节；
8. 可以删除单条历史；
9. 可以返回首页。

---

## 7. 饭后反馈提交后增加本地保存确认

### 7.1 修改目标

用户提交饭后反馈后，不要直接静默写入长期历史。  
应先弹出“本地保存确认”。

这是本地保存确认，不是云端上传确认。

---

### 7.2 保存确认框内容

点击饭后反馈页的“提交反馈”后，弹出确认框：

```text
是否将本次选择和反馈保存到本地历史？

将保存：
- 菜品名
- 店铺名
- 价格
- 场景
- 当前状态
- 满意程度
- 反馈原因
- 文字备注

不会保存：
- 地址
- 支付信息
- 手机号
- 订单号

[保存到本地]
[不保存，仅完成本次反馈]
```

---

### 7.3 保存逻辑

如果用户点击：

```text
[保存到本地]
```

则：

1. 保存 `MealFeedback`；
2. 保存或更新 `MealChoiceHistory`；
3. 显示“已保存到本地历史”；
4. 提供按钮：
   - 返回首页；
   - 查看历史选择。

如果用户点击：

```text
[不保存，仅完成本次反馈]
```

则：

1. 不写入 `feedback`；
2. 不写入 `choiceHistory`；
3. 显示“本次反馈已完成，未保存到历史”；
4. 提供按钮：
   - 返回首页。

---

### 7.4 注意事项

“选这个”之后进入饭后反馈页时，可以先在页面状态中保留 `selectedCandidate`。  
只有用户确认本地保存后，才写入 LocalStorage。

不要在点击“确定选这个”时就直接写入历史。  
不要在点击“提交反馈”时就直接写入历史。  
必须经过“保存到本地”确认。

---

### 7.5 LocalSaveConfirmDialog 组件

建议新增组件：

```text
src/components/LocalSaveConfirmDialog.tsx
```

Props：

```ts
type LocalSaveConfirmDialogProps = {
  visible: boolean;
  pendingFeedback: MealFeedback;
  pendingHistoryRecord: MealChoiceHistory;
  onConfirmSave: () => void;
  onSkipSave: () => void;
  onCancel?: () => void;
};
```

---

### 7.6 验收标准

必须满足：

1. 饭后反馈提交后出现本地保存确认；
2. 用户确认后才写入反馈和历史选择；
3. 用户拒绝保存时不写入历史；
4. 保存说明清晰；
5. 明确说明不会保存地址、支付信息、手机号、订单号；
6. 保存行为与云端上传行为区分明确；
7. 确认保存后，历史选择页能看到该记录；
8. 拒绝保存后，历史选择页看不到该记录。

---

## 8. 账号创建后的本地持久化

### 8.1 修改目标

用户创建账号并完成口味初始化后，必须在本地保存账户和口味档案。  
避免每次登录都重新初始化。

---

### 8.2 注册后写入的数据

注册完成后，需要写入：

```text
users
currentUser
```

口味初始化完成后，需要写入：

```text
profile
users 中对应用户的 profileCompleted = true
```

---

### 8.3 启动时恢复逻辑

应用启动时：

```text
如果 currentUser 存在：
  读取 users 中对应账号
  读取该 userId 的 UserTasteProfile

  如果用户存在且 profileCompleted = true 且 profile 存在：
    进入首页

  如果用户存在但 profileCompleted = false 或 profile 不存在：
    进入口味初始化页

如果 currentUser 不存在：
  进入登录页
```

---

### 8.4 重新登录同一账号

用户退出登录后，如果重新输入同一用户名登录：

```text
查找 users 中是否存在该 username

如果存在：
  设置为 currentUser
  如果已完成初始化：
    进入首页
  否则：
    进入口味初始化

如果不存在：
  提示“账号不存在，请先注册”
```

不建议模拟登录自动创建新用户。  
新用户应通过注册创建。

---

### 8.5 账户类型

如果已有则保持，没有则新增：

```ts
export type UserAccount = {
  id: string;
  username: string;
  email?: string;
  createdAt: string;
  profileCompleted: boolean;
};
```

---

### 8.6 口味档案类型

如果已有则保持，没有则新增：

```ts
export type NoveltyPreference =
  | "conservative"
  | "balanced"
  | "exploratory";

export type UserTasteProfile = {
  userId: string;
  budgetMin: number;
  budgetMax: number;
  spiceTolerance: "none" | "low" | "medium" | "high";
  bannedFoodNames: string[];
  bannedKeywords: string[];
  preferredStapleRanking: StapleType[];
  preferredTasteTags: TasteTag[];
  noveltyPreference: NoveltyPreference;
  privacySettings: {
    allowReadOrders: boolean;
    requireConfirmBeforeRead: boolean;
    requireReviewBeforeUpload: boolean;
    keepLocalUploadLog: boolean;
  };
};
```

---

### 8.7 账户存储模块

继续使用或新增：

```text
src/storage/accountStorage.ts
```

必须提供：

```ts
export function getCurrentUser(): UserAccount | null;
export function setCurrentUser(user: UserAccount): void;
export function clearCurrentUser(): void;

export function getUsers(): UserAccount[];
export function saveUser(user: UserAccount): void;
export function updateUser(user: UserAccount): void;
export function findUserByUsername(username: string): UserAccount | null;

export function getUserProfile(userId: string): UserTasteProfile | null;
export function saveUserProfile(profile: UserTasteProfile): void;
```

---

### 8.8 验收标准

必须满足：

1. 注册后账户写入 LocalStorage；
2. 口味初始化完成后档案写入 LocalStorage；
3. 刷新页面后不会丢失账户和口味档案；
4. 退出后重新登录同一账号，不需要重新初始化；
5. 不同账号之间的口味档案互不混用；
6. 不同账号之间的历史选择互不混用；
7. 不同账号之间的反馈记录互不混用；
8. 清空 LocalStorage 后才回到完全未登录状态。

---

## 9. 云端上传功能保留接口

### 9.1 当前阶段要求

暂不实现真实云端上传。  
但需要保留接口，方便未来接入后端。

---

### 9.2 新增服务文件

新增：

```text
src/services/cloudSyncService.ts
```

内容：

```ts
export type CloudUploadPayload = {
  userId: string;
  purpose: string;
  fields: Record<string, unknown>;
  desensitized: boolean;
  createdAt: string;
};

export type CloudUploadResult = {
  success: boolean;
  status: "not_implemented" | "mock_success" | "failed";
  message: string;
};

export async function uploadToCloudMock(
  payload: CloudUploadPayload
): Promise<CloudUploadResult> {
  return {
    success: false,
    status: "not_implemented",
    message: "云端上传功能暂未实现，当前仅保留接口。"
  };
}
```

---

### 9.3 隐私页展示

隐私页需要明确显示：

```text
当前数据以本地保存为主。
云端上传功能暂未实现。
当前仅保留云端接口，未来开启前需要用户确认。
```

---

### 9.4 上传日志关系

原有上传日志功能可以保留，但必须说明：

```text
当前上传日志为模拟日志或预留日志。
不会进行真实云端上传。
```

如果已有 `UploadAuditLog`，建议增加：

```ts
userId?: string;
isMock?: boolean;
```

---

### 9.5 验收标准

必须满足：

1. 不进行真实云端上传；
2. 代码中存在 `cloudSyncService.ts`；
3. `uploadToCloudMock` 明确返回 `not_implemented`；
4. 隐私页提示当前仅本地保存；
5. 未来可以替换 mock 接口为真实上传服务。

---

## 10. 组件更新清单

本轮建议新增或修改以下组件：

```text
RejectPopover.tsx
SelectionConfirmOverlay.tsx
ChoiceHistoryPage.tsx
LocalSaveConfirmDialog.tsx
CandidateCard.tsx
RecommendationPage.tsx
PostMealFeedbackPage.tsx
HomePage.tsx
PrivacyPage.tsx
```

---

### 10.1 RejectPopover

负责“不想吃这个”的页面级浮层。

建议 Props：

```ts
type RejectPopoverProps = {
  candidateId: string;
  anchorRect: DOMRect;
  onSubmit: (feedback: RejectionFeedback) => void;
  onCancel: () => void;
};
```

要求：

1. 使用 `position: fixed`；
2. 自动计算视口边界；
3. 支持多选原因；
4. 支持文字备注；
5. 不被卡片裁剪。

---

### 10.2 SelectionConfirmOverlay

负责“选这个”的二次确认层。

建议 Props：

```ts
type SelectionConfirmOverlayProps = {
  candidate: RankedCandidate;
  onConfirm: () => void;
  onCancel: () => void;
};
```

---

### 10.3 ChoiceHistoryPage

负责展示历史选择。

建议 Props：

```ts
type ChoiceHistoryPageProps = {
  userId: string;
  onBackHome: () => void;
};
```

内部读取：

```ts
getChoiceHistory(userId)
```

---

### 10.4 LocalSaveConfirmDialog

负责本地保存确认。

建议 Props：

```ts
type LocalSaveConfirmDialogProps = {
  visible: boolean;
  pendingFeedback: MealFeedback;
  pendingHistoryRecord: MealChoiceHistory;
  onConfirmSave: () => void;
  onSkipSave: () => void;
};
```

---

## 11. 完整用户流程更新

### 11.1 首次使用

```text
打开网页
↓
注册账号
↓
完成口味初始化
↓
账户和口味档案写入 LocalStorage
↓
进入首页
```

---

### 11.2 推荐与拒绝

```text
首页点击“今天吃什么”
↓
选择场景
↓
选择心情 / 状态
↓
推荐页横向展示 3 个候选
↓
点击“不想吃这个”
↓
页面级浮层弹出
↓
选择原因并填写可选备注
↓
提交
↓
根据原因重新推荐
```

---

### 11.3 选择与确认

```text
点击“选这个”
↓
当前卡片模糊
↓
确认层出现
↓
点击“确定选这个”
↓
进入饭后反馈页
```

---

### 11.4 反馈与本地保存

```text
选择满意 / 一般 / 不满意
↓
选择可选原因
↓
填写可选文字反馈
↓
点击提交反馈
↓
弹出本地保存确认
↓
点击“保存到本地”
↓
写入 MealFeedback 和 MealChoiceHistory
↓
可返回首页或查看历史选择
```

---

### 11.5 后续使用

```text
重新打开网页
↓
读取 currentUser 和 UserTasteProfile
↓
直接进入首页
↓
不重新初始化
```

---

## 12. 测试用例补充

### 12.1 弹窗不被裁剪

操作：

```text
进入推荐页
点击第三张横向卡片的“不想吃这个”
```

预期：

```text
弹窗完整显示
不被卡片边界裁剪
不超出浏览器右侧
```

---

### 12.2 三卡横向排列

操作：

```text
在桌面端打开推荐页
```

预期：

```text
三个推荐卡片横向排列
用户能在同一屏内比较三个候选
```

---

### 12.3 拒绝反馈后重推

操作：

```text
点击“不想吃这个”
选择“担心卫生”
填写“这家看起来不太干净”
提交
```

预期：

```text
弹窗关闭
重新生成推荐
卫生信息不足的候选减少或降权
```

---

### 12.4 选择确认

操作：

```text
点击“选这个”
```

预期：

```text
当前卡片模糊
当前卡片上层出现确认层
其他卡片不被覆盖
```

继续操作：

```text
点击“还是再想想”
```

预期：

```text
确认层关闭
卡片恢复
```

继续操作：

```text
再次点击“选这个”
点击“确定选这个”
```

预期：

```text
进入饭后反馈页
```

---

### 12.5 保存到历史

操作：

```text
选择一个候选
提交满意反馈
点击“保存到本地”
进入历史选择页
```

预期：

```text
历史选择页出现该菜品
显示日期、菜品、店铺、价格和满意结果
```

---

### 12.6 拒绝本地保存

操作：

```text
选择一个候选
提交反馈
点击“不保存，仅完成本次反馈”
进入历史选择页
```

预期：

```text
历史选择中不出现该记录
```

---

### 12.7 账号初始化持久化

操作：

```text
注册账号
完成口味初始化
刷新页面
```

预期：

```text
直接进入首页
不再要求初始化
```

---

### 12.8 重新登录同一账号

操作：

```text
退出登录
重新输入同一用户名登录
```

预期：

```text
进入首页
不需要重新初始化
历史选择仍然可见
```

---

### 12.9 不同账号隔离

操作：

```text
账号 A 保存一条历史
退出
注册或登录账号 B
进入历史选择页
```

预期：

```text
账号 B 看不到账号 A 的历史选择
```

---

### 12.10 云端接口保留

操作：

```text
查看隐私页
检查代码
```

预期：

```text
隐私页显示当前数据保存在本地
云端上传暂未实现
代码中存在 cloudSyncService mock 接口
```

---

## 13. 不要做的事情

本轮不要做：

```text
真实后端登录
真实邮箱验证
真实短信验证
真实数据库
真实云端上传
真实外卖平台授权
真实订单读取
真实支付
真实定位
自动下单
读取手机号
读取详细地址
读取聊天记录
```

---

## 14. 本轮交付标准

完成后项目应满足：

1. `npm install` 成功；
2. `npm run dev` 成功；
3. 推荐页三个候选在桌面端横向排列；
4. 小屏幕下三卡布局自动变为两列或一列；
5. “不想吃这个”弹窗完整显示，不被卡片裁剪；
6. 弹窗根据视口自动调整位置；
7. 弹窗支持多选原因和文字备注；
8. 拒绝原因能影响本轮重新推荐；
9. “选这个”二次确认和卡片模糊效果保留；
10. 确认层只覆盖当前卡片；
11. 确认选择后进入单独饭后反馈页；
12. 饭后反馈提交后弹出本地保存确认；
13. 用户确认后才写入反馈和历史选择；
14. 用户拒绝保存时不写入历史选择；
15. 首页增加历史选择入口；
16. 历史选择页简明展示过往选择；
17. 历史记录和账号绑定；
18. 注册账号和口味初始化数据本地持久保存；
19. 重新登录同一账号不需要重新初始化；
20. 不同账号之间数据不混用；
21. 云端上传暂不实现，但保留 mock 接口；
22. 隐私页明确说明当前数据以本地保存为主。
