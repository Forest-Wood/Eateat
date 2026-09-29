# Codex 开发说明：饭选助手 Web MVP 交互优化版

## 0. 本次任务目标

在已有“饭选助手 Web MVP”的基础上，继续优化以下功能：

1. 将推荐卡片里的“不想吃这个”反馈，改成按钮旁边唤起的小弹窗；
2. 点击“选这个”后，不立即跳转，而是在卡片上层显示二次确认层；
3. 二次确认时，将当前卡片进行模糊处理，提升视觉层次；
4. 用户确认选择后，跳转到单独的饭后反馈页面；
5. 饭后反馈页面中，满意、一般、不满意三类反馈都支持原因选项和文字补充；
6. 不满意原因和“不想吃”原因中都需要加入文字反馈；
7. 增加账户登录、注册、退出登录流程；
8. 注册账户时完成口味初始化；
9. 将账户、口味档案、反馈、上传日志等数据保存在 LocalStorage；
10. 保持推荐逻辑、风险规则、隐私日志模块独立，方便后续迁移 App。

本次仍然是 **Web MVP 阶段**，不要接真实外卖平台接口，不要接真实后端，不要做真实支付、定位或订单授权。

---

## 1. 技术栈要求

继续使用：

```text
React
TypeScript
Vite
CSS Modules 或普通 CSS
LocalStorage
```

不要引入复杂后端。  
不要引入真实数据库。  
不要接入真实外卖平台 API。  
不要接入真实登录服务。

账户功能采用前端模拟账户即可。

---

## 2. 优化后的页面结构

建议页面结构调整为：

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
  | "privacy";
```

新增页面：

```text
login              登录页
register           注册页
tasteOnboarding    口味初始化页
postMealFeedback   饭后反馈页
```

原有页面：

```text
home               首页
scenario           场景选择页
mood               心情 / 状态选择页
recommendation     推荐结果页
privacy            隐私与数据日志页
```

---

## 3. 推荐目录结构

如果原项目已有类似目录，可以在原结构上增量修改。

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

  storage/
    storageKeys.ts
    accountStorage.ts
    feedbackStorage.ts

  privacy/
    uploadAuditLog.ts

  components/
    Layout.tsx
    Button.tsx
    CandidateCard.tsx
    RejectPopover.tsx
    SelectionConfirmOverlay.tsx
    RiskTagList.tsx
    FeedbackPanel.tsx
    UploadPreviewPanel.tsx

  pages/
    LoginPage.tsx
    RegisterPage.tsx
    TasteOnboardingPage.tsx
    HomePage.tsx
    ScenarioPage.tsx
    MoodPage.tsx
    RecommendationPage.tsx
    PostMealFeedbackPage.tsx
    PrivacyPage.tsx
```

---

## 4. 账户流程

### 4.1 启动时判断

App 启动时检查 LocalStorage。

逻辑：

```text
如果没有 currentUser：
  进入 login 页面

如果有 currentUser，但用户 profileCompleted = false：
  进入 tasteOnboarding 页面

如果有 currentUser 且 profileCompleted = true：
  进入 home 页面
```

### 4.2 登录页

登录页字段：

```text
用户名 / 邮箱
密码
```

按钮：

```text
[登录]
[没有账户？去注册]
```

首版模拟登录即可：

```text
只要用户名和密码不为空，即允许登录
```

登录成功后：

1. 写入 currentUser；
2. 如果该用户已完成口味初始化，进入首页；
3. 如果未完成，进入口味初始化页。

---

## 5. 注册流程

### 5.1 注册页字段

注册页包含：

```text
用户名
邮箱（可选）
密码
确认密码
```

按钮：

```text
[注册并开始口味初始化]
[已有账户？去登录]
```

### 5.2 注册校验

最小校验：

```text
用户名不能为空
密码不能为空
确认密码必须和密码一致
```

邮箱可以不强制。

### 5.3 注册成功后

注册成功后：

1. 创建用户账户；
2. 写入 LocalStorage；
3. 设置 currentUser；
4. 跳转到 tasteOnboarding 页面。

---

## 6. 口味初始化流程

注册后必须进入口味初始化页。  
口味初始化用于生成初始个性化推荐档案。

### 6.1 第一步：忌口设置

页面问题：

```text
你有哪些一定不吃的？
```

选项：

```text
[不吃辣]
[不吃香菜]
[不吃海鲜]
[不吃内脏]
[不吃螺蛳粉]
[不吃豆汁]
[不吃咸豆腐脑]
```

其他输入：

```text
其他忌口（可选）
[输入框]
```

默认勾选：

```text
不吃辣
不吃螺蛳粉
不吃豆汁
不吃咸豆腐脑
```

### 6.2 第二步：主食偏好排序

页面问题：

```text
请按喜欢程度排序
```

排序项：

```text
米饭
面
粉
饼
轻食
三明治
饭团
```

实现方式：

优先使用简单按钮：

```text
[上移]
[下移]
```

不要求首版实现复杂拖拽。

### 6.3 第三步：口味偏好

页面问题：

```text
你更喜欢哪些口味？
```

选项：

```text
[清爽]
[不油腻]
[酸甜]
[咸香]
[番茄]
[奶香]
[热乎舒服]
[吃完舒服]
```

可多选。

默认选中：

```text
清爽
不油腻
酸甜
番茄
吃完舒服
```

### 6.4 第四步：预算范围

页面问题：

```text
你的常用预算是多少？
```

字段：

```text
最低预算：[20]
最高预算：[50]
```

默认：

```text
20—50 元
```

### 6.5 第五步：尝新偏好

页面问题：

```text
你愿意尝试没吃过的东西吗？
```

选项：

```text
[保守：优先推荐熟悉稳妥的]
[平衡：大部分稳妥，偶尔尝新]
[尝新：更愿意尝试新食物，但要低风险]
```

默认：

```text
平衡
```

### 6.6 第六步：隐私设置

页面问题：

```text
是否允许读取历史订单模拟数据用于推荐？
```

选项：

```text
[允许]
[暂不允许]
```

必须展示隐私说明：

```text
只读权限
不会读取地址
不会读取支付信息
不会读取聊天记录
上传前需要审核
本地保留上传日志
```

### 6.7 初始化完成

完成后显示：

```text
口味档案已创建

已记录：
- 不吃辣
- 预算 20—50 元
- 偏好清爽、不油腻、吃完舒服
- 推荐时会重点规避卫生和辣味风险

[开始使用饭选助手]
```

点击后进入首页。

---

## 7. LocalStorage 数据设计

### 7.1 Storage Keys

建议新增文件：

```text
src/storage/storageKeys.ts
```

内容：

```ts
export const STORAGE_KEYS = {
  currentUser: "meal_assistant_current_user",
  users: "meal_assistant_users",
  profile: "meal_assistant_profile",
  feedback: "meal_assistant_feedback",
  uploadLogs: "meal_assistant_upload_logs"
} as const;
```

### 7.2 用户账户类型

建议写入 `src/domain/types.ts`：

```ts
export type UserAccount = {
  id: string;
  username: string;
  email?: string;
  createdAt: string;
  profileCompleted: boolean;
};
```

### 7.3 用户口味档案类型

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

## 8. 推荐页交互优化

推荐页需要新增局部状态。

```ts
type RecommendationPageState = {
  activeRejectCandidateId?: string;
  activeConfirmCandidateId?: string;
  selectedCandidateId?: string;
};
```

也可以直接使用多个 `useState`：

```ts
const [activeRejectCandidateId, setActiveRejectCandidateId] = useState<string | undefined>();
const [activeConfirmCandidateId, setActiveConfirmCandidateId] = useState<string | undefined>();
const [selectedCandidateId, setSelectedCandidateId] = useState<string | undefined>();
```

---

## 9. “不想吃这个”小弹窗

### 9.1 功能要求

点击推荐卡片中的“不想吃这个”按钮后：

1. 不跳转页面；
2. 不展开到页面底部；
3. 在该按钮附近弹出小弹窗；
4. 用户不需要滑动页面就能完成反馈；
5. 支持选择一个或多个原因；
6. 支持可选文字输入；
7. 提交后根据原因重新生成推荐；
8. 取消后关闭弹窗；
9. 点击其他卡片的“不想吃这个”时，关闭上一个弹窗。

### 9.2 小弹窗内容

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

补充说明（可选）：
[输入框：比如“今天不想吃饭类”]

[提交反馈]
[取消]
```

### 9.3 拒绝原因类型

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

### 9.4 拒绝反馈类型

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

### 9.5 拒绝后推荐调整规则

提交后：

```text
如果原因包含 hygieneConcern：
  下一批降低卫生信息不足候选，提高卫生证据充分候选

如果原因包含 looksGreasy：
  下一批降低 heavyOil 或油腻候选

如果原因包含 spicyConcern：
  下一批只保留辣味风险低的候选

如果原因包含 tooExpensive：
  下一批优先推荐价格更低的候选

如果原因包含 tooSimilar：
  下一批提升候选之间的差异度

如果原因包含 dislikeShop：
  本轮排除同店铺候选

如果原因包含 badImage：
  降低图片可信度差或图文不符候选
```

---

## 10. “选这个”二次确认

### 10.1 功能要求

点击“选这个”后：

1. 不立即跳转；
2. 当前卡片进入确认状态；
3. 卡片内容模糊处理；
4. 卡片上层显示确认面板；
5. 面板包含“确定选这个”和“还是再想想”；
6. 点击“确定选这个”后进入饭后反馈页；
7. 点击“还是再想想”后关闭确认层，卡片恢复原状态；
8. 不使用浏览器原生 `confirm()`。

### 10.2 确认层内容

```text
确定选择这个吗？

菜品：番茄牛肉轻食饭
店铺：番茄研究所
价格：¥33

[确定选这个]
[还是再想想]
```

### 10.3 视觉规则

```text
当前卡片内容使用 blur 模糊
确认面板位于卡片上层居中
确认面板背景为白色
确认面板有阴影和圆角
其他卡片可以保持正常，或轻微变暗
```

建议 CSS：

```css
.cardBlurred {
  filter: blur(4px);
  pointer-events: none;
}

.confirmOverlay {
  position: absolute;
  inset: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(6px);
  border-radius: 16px;
  z-index: 10;
}

.confirmPanel {
  background: #ffffff;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.16);
}
```

---

## 11. 饭后反馈页面

用户点击“确定选这个”后，跳转到单独页面：

```text
postMealFeedback
```

页面标题：

```text
这顿吃得怎么样？
```

页面展示：

```text
菜品图片
店铺名
菜品名
价格
本次推荐理由摘要
```

然后展示：

```text
[满意]
[一般]
[不满意]
```

---

## 12. 满意反馈

### 12.1 满意原因选项

用户点击“满意”后，展示可选原因。

```text
为什么满意？（可选）

[味道不错]
[吃完很舒服]
[价格合适]
[分量合适]
[和图片差不多]
[不辣，很适合]
[符合当前心情]
[以后还想吃]
[尝新成功]
```

文字反馈：

```text
还有什么想补充的吗？（可选）
[输入框]
```

按钮：

```text
[提交反馈]
[跳过]
```

### 12.2 满意原因类型

```ts
export type SatisfiedReason =
  | "goodTaste"
  | "comfortableAfterEating"
  | "goodPrice"
  | "goodPortion"
  | "matchesPhoto"
  | "notSpicy"
  | "matchesMood"
  | "wantAgain"
  | "newFoodSuccess";
```

---

## 13. 一般反馈

### 13.1 一般原因选项

用户点击“一般”后，展示可选原因。

```text
感觉一般的原因？（可选）

[味道普通]
[没有想象中好吃]
[分量一般]
[价格一般]
[吃完感觉还行但不会特别想复购]
[和当前心情不太匹配]
[图片看起来比实物好]
[可以接受，但不是首选]
```

文字反馈：

```text
补充说明（可选）
[输入框]
```

按钮：

```text
[提交反馈]
[跳过]
```

### 13.2 一般原因类型

```ts
export type NeutralReason =
  | "ordinaryTaste"
  | "belowExpectation"
  | "averagePortion"
  | "averagePrice"
  | "notWantAgain"
  | "moodNotPerfect"
  | "photoLooksBetter"
  | "acceptableButNotFirstChoice";
```

---

## 14. 不满意反馈

### 14.1 不满意原因选项

用户点击“不满意”后，展示原因选项。

```text
哪里不满意？

[不好吃]
[太油 / 太腻]
[吃完不舒服]
[图片和实物不符]
[太辣]
[卫生差]
[分量少]
[价格不值]
[等待太久]
[不适合当时心情]
```

文字反馈：

```text
具体哪里不满意？（可选）
[输入框：比如“图片看起来很清爽，实际很油”]
```

按钮：

```text
[提交反馈]
[跳过]
```

### 14.2 不满意原因类型

```ts
export type UnsatisfiedReason =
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

## 15. 统一反馈数据结构

建议用一个统一结构保存三类反馈。

```ts
export type MealFeedbackRating =
  | "satisfied"
  | "neutral"
  | "unsatisfied";

export type MealFeedback = {
  id: string;
  userId: string;
  candidateId: string;
  rating: MealFeedbackRating;
  reasons: string[];
  note?: string;
  createdAt: string;
};
```

说明：

```text
rating = satisfied    正向反馈
rating = neutral      弱反馈
rating = unsatisfied  负向反馈
reasons 可以为空
note 为用户文字补充，可选
```

---

## 16. 反馈存储

建议新增：

```text
src/storage/feedbackStorage.ts
```

提供函数：

```ts
export function getFeedbackList(): MealFeedback[];
export function saveMealFeedback(feedback: MealFeedback): void;
export function clearFeedbackList(): void;
```

反馈数据写入：

```text
localStorage["meal_assistant_feedback"]
```

---

## 17. 账户存储

建议新增：

```text
src/storage/accountStorage.ts
```

提供函数：

```ts
export function getCurrentUser(): UserAccount | null;
export function setCurrentUser(user: UserAccount): void;
export function clearCurrentUser(): void;

export function getUsers(): UserAccount[];
export function saveUser(user: UserAccount): void;
export function updateUser(user: UserAccount): void;

export function getUserProfile(userId: string): UserTasteProfile | null;
export function saveUserProfile(profile: UserTasteProfile): void;
```

---

## 18. 首页新增退出登录

首页右上角或页面底部增加：

```text
[退出登录]
```

点击后：

1. 清除 currentUser；
2. 跳转登录页；
3. 不删除用户档案；
4. 不删除反馈日志；
5. 不删除上传日志。

---

## 19. 隐私页保持原功能

隐私页继续保留：

```text
允许读取字段
不会读取字段
隐私原则
上传前审核模拟
本地上传日志
删除单条日志
清空全部日志
```

如果已有实现，不要删除。

账户体系加入后，上传日志可以暂时仍为全局日志，也可以加上 `userId` 字段。推荐增加：

```ts
userId?: string;
```

---

## 20. 推荐逻辑适配口味档案

推荐引擎不要继续只依赖硬编码默认档案。  
需要优先读取当前登录用户的 `UserTasteProfile`。

逻辑：

```text
如果当前用户存在且有 UserTasteProfile：
  使用用户档案推荐

否则：
  使用 defaultUserProfile
```

注册初始化完成后，用户档案应立即影响推荐结果。

---

## 21. 推荐结果页交互验收标准

### 21.1 不想吃小弹窗

必须满足：

1. 点击“不想吃这个”后，在按钮附近出现小弹窗；
2. 用户无需滑动页面即可选择原因；
3. 支持多选原因；
4. 支持可选文字输入；
5. 点击提交后重新推荐；
6. 点击取消后关闭弹窗；
7. 点击其他卡片“不想吃这个”时关闭前一个弹窗；
8. 弹窗外点击可关闭；
9. 拒绝原因影响本轮推荐结果。

### 21.2 选这个二次确认

必须满足：

1. 点击“选这个”后不立即跳转；
2. 当前卡片变模糊；
3. 卡片上层出现二次确认面板；
4. 面板包含“确定选这个”和“还是再想想”；
5. 点击“确定选这个”进入饭后反馈页；
6. 点击“还是再想想”恢复卡片；
7. 不使用浏览器原生 confirm 弹窗。

---

## 22. 饭后反馈页验收标准

必须满足：

1. 页面显示已选择菜品信息；
2. 提供满意 / 一般 / 不满意三个入口；
3. 满意支持可选原因；
4. 一般支持可选原因；
5. 不满意支持原因选择；
6. 三类反馈都支持可选文字输入；
7. 点击提交后写入 LocalStorage；
8. 提交后显示“反馈已记录”；
9. 用户可以返回首页；
10. 用户点击“跳过”时也能返回首页，但可以记录一条空原因反馈，也可以不记录。

---

## 23. 账户与初始化验收标准

必须满足：

1. 未登录时进入登录页；
2. 可以进入注册页；
3. 注册页完成基本校验；
4. 注册成功后进入口味初始化；
5. 口味初始化能保存忌口、主食排序、口味偏好、预算、尝新偏好、隐私设置；
6. 初始化完成后进入首页；
7. 首页可以退出登录；
8. 刷新页面后仍保持登录状态；
9. 已登录且已初始化的用户刷新后直接进入首页；
10. 重新登录同一用户后能读取原口味档案。

---

## 24. 测试用例

### 24.1 不想吃小弹窗测试

操作：

```text
进入推荐页
点击第一张卡片“不想吃这个”
```

预期：

```text
按钮附近出现小弹窗
页面不跳转
不需要滚动页面
```

### 24.2 拒绝反馈测试

操作：

```text
选择“担心卫生”
填写文字“这家看起来不太干净”
点击提交反馈
```

预期：

```text
弹窗关闭
重新生成推荐
卫生信息不足的候选减少或降权
```

### 24.3 选这个确认测试

操作：

```text
点击某卡片“选这个”
```

预期：

```text
卡片模糊
出现二次确认面板
```

继续操作：

```text
点击“还是再想想”
```

预期：

```text
确认面板关闭
卡片恢复正常
```

继续操作：

```text
再次点击“选这个”
点击“确定选这个”
```

预期：

```text
跳转饭后反馈页
```

### 24.4 满意反馈测试

操作：

```text
在饭后反馈页点击“满意”
选择“吃完很舒服”“不辣，很适合”
填写文字“这个以后可以再吃”
提交反馈
```

预期：

```text
反馈写入 LocalStorage
显示反馈已记录
可以返回首页
```

### 24.5 一般反馈测试

操作：

```text
点击“一般”
选择“味道普通”
填写文字“能吃，但不是特别想复购”
提交反馈
```

预期：

```text
反馈写入 LocalStorage
rating = neutral
```

### 24.6 不满意反馈测试

操作：

```text
点击“不满意”
选择“太油 / 太腻”“图片和实物不符”
填写文字“图片看着清爽，实际很多油”
提交反馈
```

预期：

```text
反馈写入 LocalStorage
rating = unsatisfied
reasons 包含 tooGreasy 和 photoMismatch
note 被保存
```

### 24.7 注册初始化测试

操作：

```text
清空 LocalStorage
刷新页面
```

预期：

```text
进入登录页
```

继续操作：

```text
点击注册
输入用户名和密码
完成口味初始化
```

预期：

```text
进入首页
LocalStorage 中存在 currentUser 和用户口味档案
```

### 24.8 重新打开测试

操作：

```text
完成注册初始化后刷新页面
```

预期：

```text
直接进入首页
不需要重新初始化
```

---

## 25. 不要做的事情

本次优化仍然不要做：

```text
真实短信登录
真实邮箱验证
真实后端账户
真实数据库
真实外卖平台登录
真实订单读取
真实支付
真实定位
自动下单
读取用户聊天记录
读取手机号
读取详细地址
复杂云端推荐
```

---

## 26. 交付标准

完成后项目应满足：

1. `npm install` 成功；
2. `npm run dev` 成功；
3. 未登录时进入登录页；
4. 注册后能完成口味初始化；
5. 登录后能进入首页；
6. 首页能进入推荐流程；
7. 推荐页能生成 3 个候选；
8. “不想吃这个”使用按钮旁小弹窗；
9. “选这个”有模糊卡片和二次确认；
10. 确认后进入单独饭后反馈页；
11. 满意 / 一般 / 不满意都有原因和文字反馈；
12. 反馈写入 LocalStorage；
13. 隐私页原有上传日志功能不丢失；
14. 推荐逻辑仍然独立在 domain 层；
15. 账户、反馈、上传日志存储模块独立；
16. 代码结构便于后续迁移 App。
