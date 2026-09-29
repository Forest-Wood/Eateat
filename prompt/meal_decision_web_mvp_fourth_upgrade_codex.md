# Codex 开发说明：饭选助手 Web MVP 第四轮交互优化

## 0. 本次任务目标

在已有“饭选助手 Web MVP”基础上继续做第四轮优化。

本轮重点：

1. 增加账号头像设置功能；
2. “本次推荐依据”默认折叠；
3. 保留“查看筛选细节”的二级展开菜单；
4. 从右上角账号菜单进入新界面后，返回按钮应返回到刚刚所在页面，而不是固定返回首页；
5. 饭后反馈页面增加“不反馈”选项；
6. 用户只要确认“确定选这个”，就立即将本次选择保存到历史记录；
7. 饭后反馈属于更隐私的主观数据，保存前仍需用户审核确认；
8. 反馈记录与历史选择记录分离；
9. 不破坏已有功能：
   - 横向三卡推荐；
   - “不想吃这个”页面级浮层；
   - “选这个”二次确认；
   - 账号菜单；
   - 历史选择；
   - 账号本地持久化；
   - 云端上传 mock 接口。

当前仍是 Web MVP 阶段：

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

不要为了本轮修改引入真实后端或复杂状态管理。

---

## 2. 增加账号头像设置功能

### 2.1 功能目标

账号系统增加头像设置能力，使右上角账号菜单更接近真实产品体验。

头像设置首版只做本地保存，不接真实云端。

---

### 2.2 头像来源

首版至少支持：

```text
默认头像：使用用户名首字母
```

推荐同时支持：

```text
本地上传头像：用户选择本地图片后转为 base64 保存到 LocalStorage
```

如果上传头像实现复杂，可以先完成默认头像和预设头像色块，但需要保留头像上传接口。

---

### 2.3 UserAccount 类型更新

在 `src/domain/types.ts` 中更新 `UserAccount`：

```ts
export type UserAccount = {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string;
  avatarType?: "default" | "uploaded";
  createdAt: string;
  profileCompleted: boolean;
};
```

字段说明：

```text
avatarUrl：头像地址，可以是 base64、本地 object URL 或后续云端 URL
avatarType：区分默认头像和用户上传头像
```

---

### 2.4 账号菜单更新

右上角账号菜单建议更新为：

```text
用户头像
用户名
账号状态：本地账号

[账号设置]
[修改口味设定]
[历史选择]
[隐私与数据]
[退出登录]
```

新增菜单项：

```text
账号设置
```

---

### 2.5 新增账号设置页

新增页面类型：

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
  | "privacy";
```

新增页面：

```text
accountSettings
```

页面内容：

```text
账号设置

当前头像：[头像预览]
用户名：ForestWood

[上传头像]
[恢复默认头像]
[保存设置]
[返回]
```

---

### 2.6 本地头像保存规则

头像保存到当前用户账号中：

```text
localStorage["meal_assistant_users"]
```

更新逻辑：

```text
找到当前 userId 对应的 UserAccount
更新 avatarUrl 和 avatarType
保存 users
同步更新 currentUser
```

如果使用 base64：

```text
将 FileReader 读取的 Data URL 保存到 avatarUrl
avatarType = "uploaded"
```

恢复默认头像时：

```text
avatarUrl = undefined
avatarType = "default"
```

---

### 2.7 AccountMenu 显示规则

右上角账号菜单头像显示优先级：

```text
如果 avatarType = uploaded 且 avatarUrl 存在：
  显示上传头像

否则：
  显示用户名首字母头像
```

首字母头像：

```text
取 username 的第一个字符
转为大写
显示在圆形背景中
```

---

### 2.8 头像设置验收标准

必须满足：

1. 右上角账号菜单显示头像；
2. 未设置头像时显示用户名首字母；
3. 用户可以进入账号设置页；
4. 用户可以上传头像或恢复默认头像；
5. 头像信息保存在 LocalStorage；
6. 刷新页面后头像仍然显示；
7. 退出再登录同一账号后头像仍然存在；
8. 不同账号头像互不混用；
9. 不接真实云端头像服务。

---

## 3. “本次推荐依据”默认折叠

### 3.1 修改目标

“本次推荐依据”模块默认折叠，避免占用推荐页空间。  
保留“查看筛选细节”的二级展开菜单。

---

### 3.2 默认显示

推荐页默认只显示标题行：

```text
[本次推荐依据 ▼]
```

点击后展开：

```text
本次推荐主要考虑了：
- 当前状态：想吃清爽舒服的
- 已避开明显辣味和卫生高风险候选
- 优先选择 20—50 元范围内的菜品
- 三个候选尽量保持差异
```

---

### 3.3 二级筛选细节

在“本次推荐依据”展开后，继续显示二级菜单：

```text
[查看筛选细节]
```

点击后显示：

```text
已过滤：
- 明显辣味且无法备注不辣的菜
- 出现严重卫生差评的店
- 你明确不吃的食物

已降权：
- 卫生信息不足的候选
- 近期重复度较高的候选
- 图文不符或分量争议较多的候选
```

再次点击可收起：

```text
[收起筛选细节]
```

---

### 3.4 状态设计

在 `RecommendationExplanation` 或推荐页中使用：

```ts
const [showRecommendationBasis, setShowRecommendationBasis] = useState(false);
const [showFilterDetails, setShowFilterDetails] = useState(false);
```

默认：

```ts
showRecommendationBasis = false
showFilterDetails = false
```

当 `showRecommendationBasis` 从 true 变回 false 时，建议同步关闭二级菜单：

```ts
setShowFilterDetails(false);
```

---

### 3.5 推荐依据显示验收标准

必须满足：

1. 推荐页默认不展开推荐依据；
2. 用户点击后才展开“本次推荐依据”；
3. “筛选细节”作为二级展开项保留；
4. 默认不显示算法分数、候选 ID、函数名、debugSummary；
5. 展开内容仍然是用户可读的自然语言；
6. 折叠状态不影响三张推荐卡片横向布局；
7. 原始 debug 信息默认隐藏。

---

## 4. 账号菜单跳转后的返回逻辑优化

### 4.1 当前问题

从右上角账号菜单进入“修改口味设定”“历史选择”“隐私与数据”“账号设置”等页面后，返回按钮如果固定返回首页，会打断用户原本所在的流程。

例如：

```text
用户正在推荐页
↓
打开账号菜单
↓
进入修改口味设定
↓
点击返回
```

此时应返回推荐页，而不是首页。

---

### 4.2 修改目标

从账号菜单进入新页面时，需要记录来源页面。  
返回时回到刚刚的页面。

---

### 4.3 状态设计

在 App 级状态中新增：

```ts
const [returnPage, setReturnPage] = useState<Page | null>(null);
```

从账号菜单跳转时：

```ts
const openFromAccountMenu = (targetPage: Page) => {
  setReturnPage(currentPage);
  setPage(targetPage);
};
```

返回时：

```ts
const handleReturnFromAccountSubPage = () => {
  if (returnPage) {
    setPage(returnPage);
    setReturnPage(null);
  } else {
    setPage("home");
  }
};
```

如果已有页面栈，也可以使用页面栈实现，但需要满足同样的返回行为。

---

### 4.4 适用页面

从账号菜单进入以下页面时，都应记录来源页面：

```text
accountSettings
tasteOnboarding/edit
choiceHistory
privacy
```

---

### 4.5 页面顶部返回按钮

这些页面顶部需要显示：

```text
← 返回
```

点击后：

```text
返回进入该页面之前的页面
```

而不是固定返回首页。

---

### 4.6 返回后状态保持规则

返回后：

1. 不清空当前推荐结果；
2. 不清空用户已选择的场景；
3. 不清空用户已选择的当前状态；
4. 不清空饭后反馈页中未提交的状态；
5. 不重复触发推荐生成，除非用户修改了口味设定；
6. 不删除历史选择；
7. 不删除反馈记录。

---

### 4.7 口味设定修改后的特殊规则

如果用户从推荐页进入“修改口味设定”，并保存了新设定，返回推荐页时建议提示：

```text
口味设定已更新，是否根据新设定重新生成推荐？

[重新推荐]
[保持当前结果]
```

首版也可以简化为：

```text
保存设定后返回来源页，并在推荐页显示：
设定已更新，可重新选择当前状态以生成新推荐。
```

---

### 4.8 返回逻辑验收标准

必须满足：

1. 从账号菜单进入新页面时记录来源页面；
2. 返回按钮回到进入前的页面；
3. 不再固定返回首页；
4. 返回后不丢失当前推荐流程状态；
5. 从不同页面进入同一设置页时，返回目标不同；
6. 如果没有来源页面，才默认返回首页；
7. 账号设置、口味设定、历史选择、隐私页均符合该返回逻辑。

---

## 5. 饭后反馈增加“不反馈”选项

### 5.1 修改目标

饭后反馈页增加第四个选项：

```text
[不反馈]
```

完整反馈入口变为：

```text
[满意]
[一般]
[不满意]
[不反馈]
```

---

### 5.2 “不反馈”的含义

“不反馈”表示：

```text
用户愿意记录自己选择了什么，但不愿意记录主观满意度和具体反馈原因。
```

它不是取消选择，也不是删除历史。

---

### 5.3 点击“不反馈”后的流程

用户点击“不反馈”后，直接显示：

```text
已记录本次选择，但不会保存饭后反馈。

[返回首页]
[查看历史选择]
```

因为确认吃什么后已经保存到历史记录，所以“不反馈”不需要再确认保存反馈。

---

### 5.4 不反馈的数据规则

推荐实现：

```text
不反馈时不创建 MealFeedback
只保留 MealChoiceHistory
MealChoiceHistory.feedbackRating = "noFeedback"
```

历史记录显示：

```text
反馈：未反馈
```

---

### 5.5 不反馈验收标准

必须满足：

1. 饭后反馈页面有“不反馈”选项；
2. 点击“不反馈”不要求选择原因；
3. 点击“不反馈”不要求填写文字；
4. 本次选择仍然保留在历史记录中；
5. 历史记录中显示“未反馈”或“未填写反馈”；
6. 不生成隐私性更强的 MealFeedback 记录；
7. 不弹出“保存反馈”隐私确认框。

---

## 6. 确认吃什么后立即保留到历史记录

### 6.1 修改目标

上一版逻辑可能是饭后反馈提交并确认保存后，才保存历史选择。  
现在需要调整为：

```text
只要用户点击“确定选这个”，就把本次选择保存到历史记录。
```

理由：

```text
选择吃什么本身是基本历史；
饭后反馈是更隐私、更主观的数据，应另行确认。
```

---

### 6.2 新流程

用户点击：

```text
选这个
↓
确定选这个
```

系统立即执行：

```text
创建 MealChoiceHistory
写入 LocalStorage
进入饭后反馈页
```

此时历史记录中已有一条记录，反馈状态为：

```text
未反馈
```

---

### 6.3 历史记录创建内容

确认吃什么时保存：

```text
菜品名
店铺名
价格
场景
当前状态
选择时间
candidateId
userId
```

确认吃什么时不保存：

```text
满意度
反馈原因
文字备注
地址
支付信息
手机号
订单号
```

---

### 6.4 MealChoiceHistory 类型调整

在 `src/domain/types.ts` 中更新：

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
  feedbackRating?: "satisfied" | "neutral" | "unsatisfied" | "noFeedback";
  feedbackReasons?: string[];
  feedbackNote?: string;
};
```

确认吃什么时：

```ts
feedbackRating: "noFeedback"
```

---

### 6.5 selectedHistoryId 状态

进入饭后反馈页时，需要知道刚刚创建的历史记录 ID。

推荐新增状态：

```ts
const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
```

点击“确定选这个”时：

```ts
const historyRecord = createMealChoiceHistory(...);
saveChoiceHistoryRecord(historyRecord);
setSelectedHistoryId(historyRecord.id);
setSelectedCandidate(candidate);
setPage("postMealFeedback");
```

---

### 6.6 历史记录创建验收标准

必须满足：

1. 用户点击“确定选这个”后立即生成历史记录；
2. 即使用户关闭饭后反馈页，历史记录仍存在；
3. 历史记录初始状态为“未反馈”；
4. 历史记录和当前 userId 绑定；
5. 不同账号之间历史记录不混用；
6. 点击“还是再想想”时不创建历史记录。

---

## 7. 饭后反馈保存前仍需隐私确认

### 7.1 修改目标

饭后反馈属于更隐私的主观数据，保存前仍需用户确认。

饭后反馈包括：

```text
满意度
反馈原因
文字备注
可能涉及用户偏好和主观评价
```

因此保存前需要弹出确认框。

---

### 7.2 新保存流程

用户已经确认吃什么，并已保存基础历史记录。

然后在饭后反馈页：

```text
用户选择 满意 / 一般 / 不满意
↓
选择可选原因
↓
填写可选文字反馈
↓
点击提交反馈
↓
弹出隐私确认
↓
用户选择 保存反馈 / 不保存反馈
```

---

### 7.3 隐私确认框内容

确认框内容更新为：

```text
是否保存本次饭后反馈？

将保存：
- 满意程度
- 反馈原因
- 文字备注
- 与本次选择的关联

不会保存：
- 地址
- 支付信息
- 手机号
- 订单号

[保存反馈]
[不保存反馈]
```

注意：

这里不再询问“是否保存本次选择”，因为选择已经保存。

---

### 7.4 用户选择“保存反馈”

如果用户点击：

```text
保存反馈
```

则：

1. 创建 `MealFeedback`；
2. 更新对应 `MealChoiceHistory`；
3. 将 `feedbackRating` 更新为满意 / 一般 / 不满意；
4. 保存原因和备注；
5. 历史页展示对应反馈结果；
6. 显示：

```text
反馈已保存。
[返回首页]
[查看历史选择]
```

---

### 7.5 用户选择“不保存反馈”

如果用户点击：

```text
不保存反馈
```

则：

1. 不创建 `MealFeedback`；
2. 不写入反馈原因；
3. 不写入文字备注；
4. 历史记录仍然存在；
5. 历史记录反馈状态保持 `noFeedback`；
6. 显示：

```text
本次选择已保留，饭后反馈未保存。
[返回首页]
[查看历史选择]
```

---

### 7.6 MealFeedback 类型调整

推荐保持 `MealFeedback` 不包含 `noFeedback`：

```ts
export type MealFeedbackRating =
  | "satisfied"
  | "neutral"
  | "unsatisfied";

export type MealFeedback = {
  id: string;
  userId: string;
  historyId: string;
  candidateId: string;
  rating: MealFeedbackRating;
  reasons: string[];
  note?: string;
  createdAt: string;
};
```

说明：

```text
MealFeedback 不包含 noFeedback
不反馈时不创建 MealFeedback
```

---

### 7.7 更新历史记录反馈函数

在 `choiceHistoryStorage.ts` 中确保有：

```ts
export function updateChoiceHistoryFeedback(
  historyId: string,
  feedback: {
    rating: "satisfied" | "neutral" | "unsatisfied" | "noFeedback";
    reasons?: string[];
    note?: string;
  }
): void;
```

当用户保存反馈时：

```text
更新 history.feedbackRating
更新 history.feedbackReasons
更新 history.feedbackNote
```

当用户不保存反馈时：

```text
不更新 reasons 和 note
feedbackRating 保持 noFeedback
```

---

### 7.8 反馈隐私确认验收标准

必须满足：

1. 满意 / 一般 / 不满意提交后需要隐私确认；
2. 用户点击“保存反馈”后才创建 MealFeedback；
3. 用户点击“不保存反馈”时不创建 MealFeedback；
4. 用户拒绝保存反馈时，历史选择仍保留；
5. 用户确认保存反馈后，历史记录更新反馈状态；
6. 历史记录与反馈记录分离；
7. 不反馈按钮不触发隐私确认；
8. 隐私确认框文案不再询问是否保存选择，只询问是否保存饭后反馈。

---

## 8. 数据结构调整汇总

### 8.1 Page 类型

更新为：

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
  | "privacy";
```

---

### 8.2 UserAccount

```ts
export type UserAccount = {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string;
  avatarType?: "default" | "uploaded";
  createdAt: string;
  profileCompleted: boolean;
};
```

---

### 8.3 MealChoiceHistory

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
  feedbackRating?: "satisfied" | "neutral" | "unsatisfied" | "noFeedback";
  feedbackReasons?: string[];
  feedbackNote?: string;
};
```

---

### 8.4 MealFeedback

```ts
export type MealFeedbackRating =
  | "satisfied"
  | "neutral"
  | "unsatisfied";

export type MealFeedback = {
  id: string;
  userId: string;
  historyId: string;
  candidateId: string;
  rating: MealFeedbackRating;
  reasons: string[];
  note?: string;
  createdAt: string;
};
```

---

## 9. 组件更新清单

建议新增或修改：

```text
AccountMenu.tsx
AccountSettingsPage.tsx
RecommendationExplanation.tsx
SelectionConfirmOverlay.tsx
PostMealFeedbackPage.tsx
ChoiceHistoryPage.tsx
choiceHistoryStorage.ts
accountStorage.ts
feedbackStorage.ts
types.ts
App.tsx
```

---

## 10. 测试用例

### 10.1 头像默认显示测试

操作：

```text
注册账号 ForestWood
进入首页
查看右上角账号菜单
```

预期：

```text
显示默认头像 F
```

---

### 10.2 上传头像测试

操作：

```text
账号菜单 → 账号设置 → 上传头像 → 保存设置
刷新页面
```

预期：

```text
右上角显示上传头像
刷新后仍存在
```

---

### 10.3 恢复默认头像测试

操作：

```text
账号设置 → 恢复默认头像 → 保存设置
```

预期：

```text
右上角重新显示用户名首字母头像
```

---

### 10.4 推荐依据默认折叠测试

操作：

```text
进入推荐页
```

预期：

```text
本次推荐依据默认折叠
不占用大量空间
不显示筛选细节
```

点击：

```text
本次推荐依据
```

预期：

```text
展开自然语言推荐依据
```

再点击：

```text
查看筛选细节
```

预期：

```text
展开过滤和降权说明
```

---

### 10.5 账号菜单来源页返回测试

操作：

```text
进入推荐页
账号菜单 → 隐私与数据
点击返回
```

预期：

```text
返回推荐页
推荐结果不丢失
```

继续测试：

```text
进入饭后反馈页
账号菜单 → 账号设置
点击返回
```

预期：

```text
返回饭后反馈页
```

---

### 10.6 确定吃这个立即保存历史测试

操作：

```text
推荐页 → 选这个 → 确定选这个
```

预期：

```text
立即创建历史记录
进入饭后反馈页
历史记录反馈状态为未反馈
```

---

### 10.7 不反馈测试

操作：

```text
饭后反馈页 → 不反馈
进入历史选择页
```

预期：

```text
历史记录存在
反馈显示未反馈
没有创建 MealFeedback
```

---

### 10.8 保存反馈测试

操作：

```text
饭后反馈页 → 满意 → 选择原因 → 提交反馈 → 保存反馈
进入历史选择页
```

预期：

```text
历史记录更新为满意
MealFeedback 被创建
原因和备注被保存
```

---

### 10.9 拒绝保存反馈测试

操作：

```text
饭后反馈页 → 不满意 → 选择原因 → 提交反馈 → 不保存反馈
进入历史选择页
```

预期：

```text
历史记录仍存在
反馈显示未反馈
不保存原因和备注
不创建 MealFeedback
```

---

### 10.10 不同账号头像和历史隔离测试

操作：

```text
账号 A 设置头像并保存历史
退出
注册账号 B
进入首页和历史页
```

预期：

```text
账号 B 不显示账号 A 的头像
账号 B 不显示账号 A 的历史
```

---

## 11. 不要做的事情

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
复杂云端推荐
```

---

## 12. 本轮交付标准

完成后应满足：

1. `npm install` 成功；
2. `npm run dev` 成功；
3. 账号支持头像显示；
4. 用户可进入账号设置页修改头像；
5. 头像保存在当前本地账号中；
6. 不同账号头像互不混用；
7. “本次推荐依据”默认折叠；
8. “筛选细节”作为二级菜单保留；
9. 原始 debug 信息默认隐藏；
10. 从账号菜单进入新页面后，返回按钮回到刚刚所在页面；
11. 返回不会清空当前推荐流程；
12. 饭后反馈页面增加“不反馈”；
13. 点击“不反馈”后不保存反馈详情；
14. 用户确认吃什么后立即写入历史记录；
15. 历史记录初始状态为“未反馈”；
16. 饭后反馈保存前仍需用户隐私确认；
17. 用户拒绝保存反馈时，历史记录仍保留；
18. 用户确认保存反馈后，历史记录更新反馈状态；
19. 历史记录与反馈记录分离；
20. 不破坏已有横向三卡、页面级弹窗、账号菜单、历史选择和本地持久化功能。
