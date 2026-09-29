import { ArrowDown, ArrowUp, Check } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "../components/Button";
import type { NoveltyPreference, StapleType, TasteTag, UserAccount, UserTasteProfile } from "../domain/types";
import { updateUser, saveUserProfile } from "../storage/accountStorage";

type TasteOnboardingPageProps = {
  user: UserAccount;
  mode?: "create" | "edit";
  currentProfile?: UserTasteProfile | null;
  onComplete: (user: UserAccount) => void;
  onCancel?: () => void;
};

const stapleLabels: Record<StapleType, string> = {
  rice: "米饭",
  noodle: "面",
  riceNoodle: "粉",
  wrap: "饼",
  lightMeal: "轻食",
  sandwich: "三明治",
  riceBall: "饭团",
  other: "其他"
};

const tasteLabels: Record<TasteTag, string> = {
  refreshing: "清爽",
  notGreasy: "不油腻",
  sweetSour: "酸甜",
  savory: "咸香",
  tomato: "番茄",
  milky: "奶香",
  warmComfort: "热乎舒服",
  comfortAfterEating: "吃完舒服",
  spicy: "辣",
  heavyOil: "重油"
};

const defaultBanned = ["不吃辣", "不吃螺蛳粉", "不吃豆汁", "不吃咸豆腐脑"];
const bannedOptions = ["不吃辣", "不吃香菜", "不吃海鲜", "不吃内脏", "不吃螺蛳粉", "不吃豆汁", "不吃咸豆腐脑"];
const tasteOptions: TasteTag[] = [
  "refreshing",
  "notGreasy",
  "sweetSour",
  "savory",
  "tomato",
  "milky",
  "warmComfort",
  "comfortAfterEating"
];
const stapleDefaults: StapleType[] = ["rice", "noodle", "riceNoodle", "wrap", "lightMeal", "sandwich", "riceBall"];

export function TasteOnboardingPage({
  user,
  mode = "create",
  currentProfile,
  onComplete,
  onCancel
}: TasteOnboardingPageProps) {
  const initialBanned = buildInitialBanned(currentProfile);
  const [banned, setBanned] = useState(initialBanned.banned);
  const [otherBanned, setOtherBanned] = useState(initialBanned.otherBanned);
  const [staples, setStaples] = useState<StapleType[]>(currentProfile?.preferredStapleRanking ?? stapleDefaults);
  const [tastes, setTastes] = useState<TasteTag[]>(
    currentProfile?.preferredTasteTags ?? ["refreshing", "notGreasy", "sweetSour", "tomato", "comfortAfterEating"]
  );
  const [budgetMin, setBudgetMin] = useState(currentProfile?.budgetMin ?? 20);
  const [budgetMax, setBudgetMax] = useState(currentProfile?.budgetMax ?? 50);
  const [novelty, setNovelty] = useState<NoveltyPreference>(currentProfile?.noveltyPreference ?? "balanced");
  const [allowReadOrders, setAllowReadOrders] = useState(currentProfile?.privacySettings.allowReadOrders ?? true);
  const [completed, setCompleted] = useState(false);
  const isEdit = mode === "edit";

  const summary = useMemo(() => {
    const labels = tastes.map((taste) => tasteLabels[taste]).join("、");
    return [`${banned.includes("不吃辣") ? "不吃辣" : "辣味按档案处理"}`, `预算 ${budgetMin}-${budgetMax} 元`, `偏好 ${labels}`];
  }, [banned, budgetMin, budgetMax, tastes]);

  const moveStaple = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= staples.length) return;
    const next = [...staples];
    [next[index], next[target]] = [next[target], next[index]];
    setStaples(next);
  };

  const complete = () => {
    const bannedFoodNames = [
      ...(banned.includes("不吃螺蛳粉") ? ["螺蛳粉"] : []),
      ...(banned.includes("不吃豆汁") ? ["豆汁"] : []),
      ...(banned.includes("不吃咸豆腐脑") ? ["咸豆腐脑"] : []),
      ...otherBanned
        .split(/[，,]/)
        .map((item) => item.trim())
        .filter(Boolean)
    ];
    const bannedKeywords = [
      ...(banned.includes("不吃辣")
        ? ["麻辣", "香辣", "爆辣", "川味", "湘菜", "辣子", "剁椒", "酸辣", "火锅", "冒菜", "麻辣烫"]
        : []),
      ...(banned.includes("不吃香菜") ? ["香菜"] : []),
      ...(banned.includes("不吃海鲜") ? ["海鲜", "虾", "蟹", "贝"] : []),
      ...(banned.includes("不吃内脏") ? ["内脏", "肥肠", "腰花", "猪肝"] : [])
    ];
    const profile: UserTasteProfile = {
      userId: user.id,
      budgetMin,
      budgetMax,
      spiceTolerance: banned.includes("不吃辣") ? "none" : "low",
      bannedFoodNames,
      bannedKeywords,
      preferredStapleRanking: staples,
      preferredTasteTags: tastes,
      noveltyPreference: novelty,
      privacySettings: {
        allowReadOrders,
        requireConfirmBeforeRead: true,
        requireReviewBeforeUpload: true,
        keepLocalUploadLog: true
      }
    };
    saveUserProfile(profile);
    const updatedUser = { ...user, profileCompleted: true };
    updateUser(updatedUser);
    if (isEdit) {
      onComplete(updatedUser);
      return;
    }
    setCompleted(true);
  };

  if (completed) {
    return (
      <section className="panel">
        <div className="section-title">
          <p className="eyebrow">初始化完成</p>
          <h1>口味档案已创建</h1>
        </div>
        <ul className="summary-list">
          {summary.map((item) => (
            <li key={item}>{item}</li>
          ))}
          <li>推荐时会重点规避卫生和辣味风险</li>
        </ul>
        <Button icon={<Check size={17} />} onClick={() => onComplete({ ...user, profileCompleted: true })}>
          开始使用饭选助手
        </Button>
      </section>
    );
  }

  return (
    <section className="onboarding-page">
      {isEdit && onCancel && (
        <div className="back-row">
          <button className="text-back-button" onClick={onCancel} type="button">← 返回</button>
        </div>
      )}
      <div className="section-title">
        <p className="eyebrow">{isEdit ? "口味编辑" : "口味初始化"}</p>
        <h1>{isEdit ? "修改口味设定" : "创建口味档案"}</h1>
      </div>

      <section className="panel">
        <h2>你有哪些一定不吃的？</h2>
        <div className="choice-grid compact">
          {bannedOptions.map((option) => (
            <button
              className={banned.includes(option) ? "choice selected" : "choice"}
              key={option}
              onClick={() => setBanned((current) => (current.includes(option) ? current.filter((item) => item !== option) : [...current, option]))}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
        <label className="field">
          <span>其他忌口（可选）</span>
          <input value={otherBanned} onChange={(event) => setOtherBanned(event.target.value)} placeholder="例如：折耳根、羊肉" />
        </label>
      </section>

      <section className="panel">
        <h2>请按喜欢程度排序</h2>
        <div className="rank-list">
          {staples.map((staple, index) => (
            <div className="rank-item" key={staple}>
              <strong>{index + 1}. {stapleLabels[staple]}</strong>
              <div>
                <button onClick={() => moveStaple(index, -1)} title="上移" type="button"><ArrowUp size={16} /></button>
                <button onClick={() => moveStaple(index, 1)} title="下移" type="button"><ArrowDown size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>你更喜欢哪些口味？</h2>
        <div className="choice-grid compact">
          {tasteOptions.map((taste) => (
            <button
              className={tastes.includes(taste) ? "choice selected" : "choice"}
              key={taste}
              onClick={() => setTastes((current) => (current.includes(taste) ? current.filter((item) => item !== taste) : [...current, taste]))}
              type="button"
            >
              {tasteLabels[taste]}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>你的常用预算是多少？</h2>
        <div className="budget-row">
          <label className="field">
            <span>最低预算</span>
            <input type="number" value={budgetMin} onChange={(event) => setBudgetMin(Number(event.target.value))} />
          </label>
          <label className="field">
            <span>最高预算</span>
            <input type="number" value={budgetMax} onChange={(event) => setBudgetMax(Number(event.target.value))} />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>你愿意尝试没吃过的东西吗？</h2>
        <div className="choice-grid">
          {[
            { value: "conservative", label: "保守：优先推荐熟悉稳妥的" },
            { value: "balanced", label: "平衡：大部分稳妥，偶尔尝新" },
            { value: "exploratory", label: "尝新：更愿意尝试新食物，但要低风险" }
          ].map((option) => (
            <button
              className={novelty === option.value ? "choice selected" : "choice"}
              key={option.value}
              onClick={() => setNovelty(option.value as NoveltyPreference)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>是否参考历史订单和饭后反馈？</h2>
        <p>仅使用当前账号在本设备导入的订单和保存的评价；关闭后只根据本次状态与口味设置推荐。</p>
        <div className="choice-grid compact">
          <button className={allowReadOrders ? "choice selected" : "choice"} onClick={() => setAllowReadOrders(true)} type="button">允许</button>
          <button className={!allowReadOrders ? "choice selected" : "choice"} onClick={() => setAllowReadOrders(false)} type="button">暂不允许</button>
        </div>
        <p className="privacy-note">只读权限；不会读取地址、支付信息、聊天记录；上传前需要审核；本地保留上传日志。</p>
      </section>

      <div className="hero-actions">
        <Button icon={<Check size={17} />} onClick={complete}>{isEdit ? "保存修改" : "完成初始化"}</Button>
        {isEdit && onCancel && <Button onClick={onCancel} variant="secondary">取消</Button>}
      </div>
    </section>
  );
}

function buildInitialBanned(profile?: UserTasteProfile | null): { banned: string[]; otherBanned: string } {
  if (!profile) return { banned: defaultBanned, otherBanned: "" };
  const banned = new Set<string>();
  if (profile.spiceTolerance === "none" || profile.bannedKeywords.some((keyword) => ["麻辣", "香辣", "辣子"].includes(keyword))) {
    banned.add("不吃辣");
  }
  if (profile.bannedKeywords.includes("香菜")) banned.add("不吃香菜");
  if (profile.bannedKeywords.some((keyword) => ["海鲜", "虾", "蟹", "贝"].includes(keyword))) banned.add("不吃海鲜");
  if (profile.bannedKeywords.some((keyword) => ["内脏", "肥肠", "腰花", "猪肝"].includes(keyword))) banned.add("不吃内脏");
  if (profile.bannedFoodNames.includes("螺蛳粉")) banned.add("不吃螺蛳粉");
  if (profile.bannedFoodNames.includes("豆汁")) banned.add("不吃豆汁");
  if (profile.bannedFoodNames.includes("咸豆腐脑")) banned.add("不吃咸豆腐脑");

  const knownFoods = new Set(["螺蛳粉", "豆汁", "咸豆腐脑"]);
  const otherBanned = profile.bannedFoodNames.filter((name) => !knownFoods.has(name)).join("，");
  return { banned: [...banned], otherBanned };
}
