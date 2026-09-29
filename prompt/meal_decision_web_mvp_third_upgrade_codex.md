# Codex 开发说明：饭选助手 Web MVP 第三轮交互优化

## 0. 本次任务目标

在已有“饭选助手 Web MVP”基础上继续优化交互体验。

本轮重点：

1. 优化“选这个”二次确认时的模糊展示，减少视觉割裂感；
2. 右上角账号入口增加小菜单；
3. “今天吃什么”流程增加“回到上一步”按钮；
4. 推荐界面增加“重新选择当前状态”按钮；
5. 将“推荐调试摘要”优化为用户可读的“本次推荐依据”；
6. 保留开发调试信息，但默认隐藏；
7. 不破坏已有功能：
   - 横向三卡推荐；
   - “不想吃这个”页面级浮层；
   - 本地保存确认；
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

不要为了本轮修改引入复杂状态管理或后端服务。

---

## 2. “选这个”二次确认视觉优化

### 2.1 当前问题

当前点击“选这个”后，卡片内容直接强模糊，确认层覆盖其上。  
这种处理虽然实现了二次确认，但视觉上有割裂感。

问题表现：

```text
卡片突然被强模糊；
确认层和原卡片之间层次过硬；
用户感觉像页面被遮挡；
卡片原有信息可读性突然下降。
```

---

### 2.2 优化目标

将视觉效果改为：

```text
轻微模糊 + 半透明柔和遮罩 + 卡片轻微抬升 + 嵌入式确认面板
```

让用户感觉：

```text
这张卡片被选中了，现在只是在确认是否最终选择它。
```

而不是：

```text
页面突然被盖住了。
```

---

### 2.3 推荐视觉规则

点击“选这个”后，当前卡片进入 `confirming` 状态。

视觉变化：

1. 当前卡片轻微上浮；
2. 当前卡片阴影增强；
3. 卡片内容只轻微模糊，不要强模糊；
4. 卡片内容透明度降低，但不要完全不可读；
5. 确认面板作为卡片内部浮层出现；
6. 确认面板视觉风格和卡片统一；
7. 非当前卡片可以保持正常，也可以轻微降低透明度；
8. 确认层只覆盖当前卡片，不覆盖整个页面。

---

### 2.4 推荐 CSS

可以替换上一版强模糊样式。

```css
.candidateCard {
  position: relative;
  overflow: hidden;
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
}

.candidateCard.confirming {
  transform: translateY(-4px);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.18);
  border-color: rgba(17, 17, 17, 0.18);
}

.cardContent {
  transition: filter 160ms ease, opacity 160ms ease;
}

.cardContent.confirming {
  filter: blur(1.5px);
  opacity: 0.42;
  pointer-events: none;
}

.selectionConfirmOverlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.78),
    rgba(255, 255, 255, 0.92)
  );
  backdrop-filter: blur(3px);
  border-radius: 18px;
}

.selectionConfirmPanel {
  width: min(92%, 320px);
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(17, 17, 17, 0.08);
  border-radius: 16px;
  padding: 18px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.16);
}
```

---

### 2.5 确认面板内容

确认面板不要只写“确定选择这个吗”，应更具体：

```text
确定今天吃这个？

番茄牛肉轻食饭
番茄研究所 · ¥33

这个选择会进入饭后反馈页，你也可以再想想。

[确定选这个]
[还是再想想]
```

---

### 2.6 交互规则

点击：

```text
[确定选这个]
```

进入：

```text
postMealFeedback
```

点击：

```text
[还是再想想]
```

执行：

```text
关闭确认层
当前卡片恢复正常
用户继续浏览三个候选
```

按 `Esc`：

```text
关闭确认层
```

点击确认层外部：

```text
可以关闭确认层，但不强制
```

---

### 2.7 验收标准

必须满足：

1. 模糊效果不突兀；
2. 当前卡片有“被选中”的视觉状态；
3. 确认面板和卡片视觉风格统一；
4. 保留二次确认功能；
5. 点击“还是再想想”后恢复自然；
6. 横向三卡布局下确认层只影响当前卡片；
7. 不使用浏览器原生 `confirm()`。

---

## 3. 右上角账号小菜单

### 3.1 功能目标

将右上角账号区域升级为账户菜单，方便用户快速访问个人相关功能。

菜单目标：

```text
查看当前账号
修改口味设定
查看历史选择
管理隐私与数据
退出登录
```

不要做复杂个人中心。

---

### 3.2 菜单入口

在页面右上角显示账号按钮：

```text
头像 / 用户名 / 下拉箭头
```

示例：

```text
[头像] ForestWood ▼
```

如果没有头像，使用用户名首字母或默认圆形头像。

例如：

```text
F
```

---

### 3.3 推荐菜单内容

点击账号后弹出菜单：

```text
用户头像
用户名
账号状态：本地账号

[修改口味设定]
[历史选择]
[隐私与数据]
[退出登录]
```

可选但不强制：

```text
[返回首页]
```

---

### 3.4 不建议放入菜单的内容

不要在账号菜单中放太多内容。

不建议：

```text
完整反馈记录
完整上传日志
算法调试信息
所有隐私字段
复杂账号设置
```

这些内容应放到独立页面。

---

### 3.5 菜单项功能

#### 修改口味设定

点击后进入口味初始化/口味编辑页面。

要求：

```text
不重新注册；
不清空已有账号；
复用已有口味档案；
进入“编辑口味档案”模式。
```

如果复用 `TasteOnboardingPage`：

标题改为：

```text
修改口味设定
```

按钮改为：

```text
保存修改
```

保存后：

```text
更新当前 userId 对应的 UserTasteProfile
返回首页或上一页
```

---

#### 历史选择

点击进入：

```text
choiceHistory
```

---

#### 隐私与数据

点击进入：

```text
privacy
```

---

#### 退出登录

点击后：

1. 清除 `currentUser`；
2. 回到登录页；
3. 不删除本地账号；
4. 不删除口味档案；
5. 不删除历史选择；
6. 不删除反馈记录；
7. 不删除上传日志。

---

### 3.6 菜单交互规则

必须满足：

1. 点击账号区域打开菜单；
2. 再次点击账号区域关闭菜单；
3. 点击页面其他位置关闭菜单；
4. 点击菜单项后关闭菜单并跳转；
5. 菜单浮在页面上层；
6. 菜单不影响页面布局；
7. 菜单适配横向推荐卡片页面；
8. 菜单在移动端不溢出屏幕。

---

### 3.7 建议组件

新增：

```text
src/components/AccountMenu.tsx
```

建议 Props：

```ts
type AccountMenuProps = {
  user: UserAccount;
  onEditProfile: () => void;
  onOpenHistory: () => void;
  onOpenPrivacy: () => void;
  onLogout: () => void;
};
```

---

### 3.8 建议 CSS

```css
.accountMenuWrapper {
  position: relative;
}

.accountMenuTrigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 999px;
  padding: 6px 10px 6px 6px;
  cursor: pointer;
}

.accountAvatar {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #111111;
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 700;
}

.accountDropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 240px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.14);
  padding: 10px;
  z-index: 1000;
}

.accountDropdownHeader {
  padding: 10px;
  border-bottom: 1px solid #f3f4f6;
  margin-bottom: 6px;
}

.accountDropdownItem {
  width: 100%;
  border: none;
  background: transparent;
  text-align: left;
  padding: 10px;
  border-radius: 10px;
  cursor: pointer;
}

.accountDropdownItem:hover {
  background: #f5f5f5;
}
```

---

### 3.9 验收标准

必须满足：

1. 右上角显示账号入口；
2. 点击后出现小菜单；
3. 菜单展示用户名和头像/默认头像；
4. 菜单包含：
   - 修改口味设定；
   - 历史选择；
   - 隐私与数据；
   - 退出登录；
5. 点击菜单项能正确跳转；
6. 点击外部区域能关闭菜单；
7. 退出登录不删除本地账户数据；
8. 菜单不会被推荐卡片或弹窗遮挡。

---

## 4. “今天吃什么”流程增加返回上一步

### 4.1 修改目标

用户在场景选择、状态选择、推荐结果、饭后反馈等步骤中，应能自然返回上一步。

---

### 4.2 需要添加返回按钮的页面

在以下页面增加返回能力：

```text
场景选择页
心情 / 状态选择页
推荐结果页
饭后反馈页
```

---

### 4.3 各页面返回规则

#### 场景选择页

按钮：

```text
← 返回首页
```

返回：

```text
home
```

---

#### 心情 / 状态选择页

按钮：

```text
← 上一步
```

返回：

```text
scenario
```

---

#### 推荐结果页

按钮：

```text
← 上一步
```

返回：

```text
mood
```

同时推荐页还要新增：

```text
重新选择当前状态
```

点击后同样返回：

```text
mood
```

---

#### 饭后反馈页

如果用户尚未提交反馈：

按钮：

```text
← 返回推荐结果
```

返回：

```text
recommendation
```

如果用户已经提交并保存反馈，则建议只显示：

```text
返回首页
查看历史选择
```

避免用户反复修改已完成记录导致状态混乱。

---

### 4.4 状态处理规则

返回上一步时：

1. 保留已选择的场景；
2. 保留已选择的心情，除非用户重新选择；
3. 推荐页返回 mood 后，再次选择状态应重新生成推荐；
4. 如果用户在推荐页点过“不想吃”导致推荐刷新，返回 mood 后应清空本轮拒绝上下文；
5. 饭后反馈未提交前返回推荐页，不应保存任何反馈；
6. 已经本地保存的反馈，不应因为返回页面被重复保存。

---

### 4.5 可选实现方式

可以继续手动控制页面：

```ts
const goBackFromMood = () => setPage("scenario");

const goBackFromRecommendation = () => {
  setRejectionContext(emptyRejectionContext);
  setPage("mood");
};
```

如果页面流转复杂，也可以增加轻量页面栈：

```ts
const [pageStack, setPageStack] = useState<Page[]>([]);
```

本轮不强制。

---

### 4.6 验收标准

必须满足：

1. 场景选择页能返回首页；
2. 心情页能返回场景选择页；
3. 推荐页能返回心情页；
4. 推荐页有“重新选择当前状态”按钮；
5. 饭后反馈未提交时能返回推荐页；
6. 返回不会造成空白页面；
7. 返回不会造成错误状态；
8. 返回后重新选择能生成新推荐。

---

## 5. 推荐页增加“重新选择当前状态”

### 5.1 功能目标

用户看到推荐后，可能发现刚才选的状态不准确。  
推荐页需要明显提供入口：

```text
重新选择当前状态
```

---

### 5.2 按钮位置

建议放在推荐页标题区域右侧或标题下方。

示例：

```text
今日推荐

根据你当前选择的状态：想吃清爽舒服的

[重新选择当前状态]
```

---

### 5.3 点击逻辑

点击后：

```text
跳转 mood 页面
清空当前推荐结果的拒绝上下文
保留场景选择
```

伪代码：

```ts
setRejectionContext(emptyRejectionContext);
setPage("mood");
```

---

### 5.4 验收标准

必须满足：

1. 推荐页能看到“重新选择当前状态”；
2. 点击后返回状态选择页；
3. 原场景选择保留；
4. 本轮“不想吃”拒绝上下文清空；
5. 重新选择状态后推荐结果更新；
6. 不影响“换一批”功能。

---

## 6. “推荐调试摘要”优化为“本次推荐依据”

### 6.1 当前问题

“推荐调试摘要”对开发有用，但直接展示给用户时过于技术化。

问题：

```text
标题像调试日志；
文案过于算法化；
可能展示太多规则细节；
用户更关心为什么推荐，而不是内部 debug。
```

---

### 6.2 修改目标

将“推荐调试摘要”改成用户能理解的模块。

推荐标题：

```text
本次推荐依据
```

或：

```text
为什么推荐这些？
```

不要默认使用：

```text
推荐调试摘要
debugSummary
算法调试
```

---

### 6.3 默认显示内容

默认只展示自然语言摘要，例如：

```text
本次推荐主要考虑了：

- 你当前选择的是“想吃清爽舒服的”
- 已避开明显辣味和卫生高风险候选
- 优先选择 20—50 元范围内的菜品
- 三个候选尽量保持差异，避免都像同一种饭
```

---

### 6.4 展开筛选细节

增加按钮：

```text
查看筛选细节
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
收起筛选细节
```

---

### 6.5 不要默认展示的内容

不要默认展示：

```text
具体算法分数
score +18 / -12
debugSummary 原始数组
候选内部 ID
LocalStorage key
函数名
代码文件名
```

这些只允许在开发模式显示。

---

### 6.6 开发调试信息保留

可以保留开发开关：

```ts
const SHOW_DEBUG_DETAILS = false;
```

默认：

```ts
SHOW_DEBUG_DETAILS = false;
```

只有当它为 `true` 时，才展示原始 `debugSummary`。

---

### 6.7 推荐依据组件

建议新增或修改：

```text
src/components/RecommendationExplanation.tsx
```

建议 Props：

```ts
type RecommendationExplanationProps = {
  moodLabel: string;
  scenarioLabel: string;
  budgetLabel: string;
  filteredSummary: string[];
  downgradedSummary: string[];
  showDebug?: boolean;
  debugSummary?: string[];
};
```

默认展示：

```text
本次推荐依据
```

开发模式才展示：

```text
开发调试信息
```

---

### 6.8 推荐依据内容生成建议

如果当前代码只有 `debugSummary`，可以先在推荐页根据上下文构造用户摘要：

```ts
const explanation = {
  moodLabel,
  scenarioLabel,
  budgetLabel: `${profile.budgetMin}—${profile.budgetMax} 元`,
  filteredSummary: [
    "明显辣味且无法备注不辣的菜",
    "出现严重卫生差评的店",
    "你明确不吃的食物"
  ],
  downgradedSummary: [
    "卫生信息不足的候选",
    "近期重复度较高的候选",
    "图文不符或分量争议较多的候选"
  ]
};
```

后续再由推荐引擎返回更结构化的解释数据。

---

### 6.9 验收标准

必须满足：

1. 不再默认显示“推荐调试摘要”；
2. 改为“本次推荐依据”或“为什么推荐这些？”；
3. 默认显示用户能理解的推荐说明；
4. 不默认显示算法分数；
5. 不默认显示候选 ID；
6. 不默认显示函数名或 LocalStorage key；
7. 可展开查看筛选细节；
8. 原始 debug 信息可以保留，但默认隐藏。

---

## 7. 口味设定编辑模式

### 7.1 修改目标

账号菜单中的“修改口味设定”不应让用户重新注册。  
应进入口味档案编辑模式。

---

### 7.2 实现方式

可以复用 `TasteOnboardingPage`，但增加模式参数：

```ts
type TasteOnboardingMode = "create" | "edit";
```

Props 示例：

```ts
type TasteOnboardingPageProps = {
  mode: TasteOnboardingMode;
  currentProfile?: UserTasteProfile;
  onComplete: (profile: UserTasteProfile) => void;
  onCancel?: () => void;
};
```

---

### 7.3 create 模式

用于注册后的首次初始化。

标题：

```text
创建口味档案
```

完成按钮：

```text
开始使用饭选助手
```

完成后：

```text
profileCompleted = true
进入 home
```

---

### 7.4 edit 模式

用于账号菜单中的修改。

标题：

```text
修改口味设定
```

完成按钮：

```text
保存修改
```

取消按钮：

```text
取消
```

完成后：

```text
覆盖当前 userId 的 UserTasteProfile
返回 home 或上一页
不改变账号
不清空历史
不清空反馈
```

---

### 7.5 验收标准

必须满足：

1. 账号菜单能进入口味设定编辑；
2. 编辑页显示当前已有设置；
3. 修改后保存到当前 userId；
4. 保存后后续推荐使用新设置；
5. 编辑时不要求重新注册；
6. 编辑时不清空历史选择。

---

## 8. 页面布局建议

建议所有已登录页面使用统一 Layout：

```text
顶部栏：
左侧：饭选助手
右侧：AccountMenu

主体：
当前页面内容
```

示例：

```tsx
<Layout currentUser={currentUser} accountMenu={...}>
  {pageContent}
</Layout>
```

登录页和注册页可以不显示账号菜单。

---

## 9. 本轮测试用例

### 9.1 二次确认视觉优化测试

操作：

```text
进入推荐页
点击任一卡片“选这个”
```

预期：

```text
当前卡片轻微上浮或强化
卡片内容轻微模糊而不是强烈糊掉
确认面板视觉自然
确认层只覆盖当前卡片
```

点击：

```text
还是再想想
```

预期：

```text
卡片恢复正常
```

---

### 9.2 账号菜单测试

操作：

```text
点击右上角账号区域
```

预期：

```text
弹出账号菜单
显示头像 / 用户名
显示修改口味设定、历史选择、隐私与数据、退出登录
```

点击页面其他位置：

```text
菜单关闭
```

---

### 9.3 修改口味设定测试

操作：

```text
账号菜单 → 修改口味设定
```

预期：

```text
进入口味设定编辑页面
能修改预算、忌口、口味偏好等
保存后回到首页或来源页
后续推荐使用新设定
不清空历史选择
```

---

### 9.4 历史选择菜单跳转测试

操作：

```text
账号菜单 → 历史选择
```

预期：

```text
跳转历史选择页
显示当前账号的历史选择
```

---

### 9.5 隐私菜单跳转测试

操作：

```text
账号菜单 → 隐私与数据
```

预期：

```text
跳转隐私页
原有上传日志和本地说明仍存在
```

---

### 9.6 退出登录测试

操作：

```text
账号菜单 → 退出登录
```

预期：

```text
回到登录页
不删除用户账号
不删除口味档案
不删除历史选择
```

---

### 9.7 回到上一步测试

操作：

```text
首页 → 今天吃什么 → 场景页 → 心情页 → 推荐页
```

预期：

```text
场景页可返回首页
心情页可返回场景页
推荐页可返回心情页
```

---

### 9.8 重新选择状态测试

操作：

```text
进入推荐页
点击“重新选择当前状态”
重新选择另一个状态
```

预期：

```text
保留原场景
清空本轮拒绝上下文
重新生成推荐
```

---

### 9.9 推荐依据显示测试

操作：

```text
进入推荐页
查看今日推荐下方说明
```

预期：

```text
显示“本次推荐依据”或“为什么推荐这些？”
说明内容是自然语言
不显示原始 debugSummary
不显示算法分数和内部 ID
```

展开筛选细节：

```text
显示已过滤和已降权的简明说明
```

---

## 10. 不要做的事情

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

## 11. 本轮交付标准

完成后应满足：

1. `npm install` 成功；
2. `npm run dev` 成功；
3. “选这个”二次确认视觉更自然；
4. 当前卡片确认状态有轻微上浮、柔和遮罩和低强度模糊；
5. 确认层只覆盖当前卡片；
6. 点击“还是再想想”后卡片自然恢复；
7. 右上角账号入口可以弹出菜单；
8. 账号菜单显示用户名、头像/默认头像和常用入口；
9. 账号菜单可以跳转修改口味设定；
10. 账号菜单可以跳转历史选择；
11. 账号菜单可以跳转隐私与数据；
12. 账号菜单可以退出登录；
13. 修改口味设定时不重新注册；
14. 修改口味设定时不清空历史；
15. 场景、心情、推荐流程支持回到上一步；
16. 推荐页增加“重新选择当前状态”；
17. 重新选择状态时保留场景，清空本轮拒绝上下文；
18. “推荐调试摘要”改为用户可读的“本次推荐依据”；
19. 原始 debug 信息默认隐藏；
20. 展开后可以查看简明筛选细节；
21. 不破坏已有横向三卡布局；
22. 不破坏“不想吃这个”页面级浮层；
23. 不破坏历史选择功能；
24. 不破坏本地保存确认；
25. 不破坏账号本地持久化功能。
