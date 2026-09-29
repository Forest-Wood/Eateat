import { Home, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import { LocalSaveConfirmDialog } from "../components/LocalSaveConfirmDialog";
import type {
  MealFeedback,
  MealFeedbackRating,
  MealChoiceHistory,
  SatisfiedReason,
  NeutralReason,
  UnsatisfiedReason,
  UserAccount
} from "../domain/types";
import { saveMealFeedback } from "../storage/feedbackStorage";
import { updateChoiceHistoryFeedback } from "../storage/choiceHistoryStorage";

type PostMealFeedbackPageProps = {
  user: UserAccount;
  record: MealChoiceHistory;
  onHome: () => void;
  onViewHistory: () => void;
  onBack: () => void;
};

type ReasonOption = { value: string; label: string };

const satisfiedOptions: Array<{ value: SatisfiedReason; label: string }> = [
  { value: "goodTaste", label: "味道不错" },
  { value: "comfortableAfterEating", label: "吃完很舒服" },
  { value: "goodPrice", label: "价格合适" },
  { value: "goodPortion", label: "分量合适" },
  { value: "matchesPhoto", label: "和图片差不多" },
  { value: "notSpicy", label: "不辣，很适合" },
  { value: "matchesMood", label: "符合当前心情" },
  { value: "wantAgain", label: "以后还想吃" },
  { value: "newFoodSuccess", label: "尝新成功" }
];

const neutralOptions: Array<{ value: NeutralReason; label: string }> = [
  { value: "ordinaryTaste", label: "味道普通" },
  { value: "belowExpectation", label: "没有想象中好吃" },
  { value: "averagePortion", label: "分量一般" },
  { value: "averagePrice", label: "价格一般" },
  { value: "notWantAgain", label: "不会特别想复购" },
  { value: "moodNotPerfect", label: "和当前心情不太匹配" },
  { value: "photoLooksBetter", label: "图片看起来比实物好" },
  { value: "acceptableButNotFirstChoice", label: "可以接受，但不是首选" }
];

const unsatisfiedOptions: Array<{ value: UnsatisfiedReason; label: string }> = [
  { value: "badTaste", label: "不好吃" },
  { value: "tooGreasy", label: "太油 / 太腻" },
  { value: "feltUncomfortable", label: "吃完不舒服" },
  { value: "photoMismatch", label: "图片和实物不符" },
  { value: "tooSpicy", label: "太辣" },
  { value: "badHygiene", label: "卫生差" },
  { value: "smallPortion", label: "分量少" },
  { value: "notWorthPrice", label: "价格不值" },
  { value: "slowDelivery", label: "等待太久" },
  { value: "moodMismatch", label: "不适合当时心情" }
];

export function PostMealFeedbackPage({
  user,
  record,
  onHome,
  onViewHistory,
  onBack
}: PostMealFeedbackPageProps) {
  const [rating, setRating] = useState<MealFeedbackRating | undefined>(
    record.feedbackRating === "noFeedback" ? undefined : record.feedbackRating
  );
  const [reasons, setReasons] = useState<string[]>(record.feedbackReasons ?? []);
  const [note, setNote] = useState(record.feedbackNote ?? "");
  const [saved, setSaved] = useState(false);
  const [skippedSave, setSkippedSave] = useState(false);
  const [noFeedback, setNoFeedback] = useState(false);
  const [pendingFeedback, setPendingFeedback] = useState<MealFeedback | null>(null);

  const options = getOptions(rating);
  const title = rating === "satisfied" ? "为什么满意？（可选）" : rating === "neutral" ? "感觉一般的原因？（可选）" : "哪里不满意？";
  const noteLabel =
    rating === "satisfied" ? "还有什么想补充的吗？（可选）" : rating === "neutral" ? "补充说明（可选）" : "具体哪里不满意？（可选）";

  const chooseRating = (nextRating: MealFeedbackRating) => {
    setRating(nextRating);
    setReasons([]);
    setNote("");
    setSaved(false);
  };

  const submit = () => {
    if (!rating || record.userId !== user.id) return;
    const createdAt = new Date().toISOString();
    const feedback: MealFeedback = {
      id: crypto.randomUUID(),
      userId: user.id,
      historyId: record.id,
      candidateId: record.candidateId,
      rating,
      reasons,
      note: note.trim() || undefined,
      createdAt
    };
    setPendingFeedback(feedback);
  };

  const skip = () => {
    onHome();
  };

  const confirmSave = () => {
    if (!pendingFeedback) return;
    saveMealFeedback(pendingFeedback);
    updateChoiceHistoryFeedback(record.id, user.id, {
        rating: pendingFeedback.rating,
        reasons: pendingFeedback.reasons,
        note: pendingFeedback.note
    });
    setPendingFeedback(null);
    setSkippedSave(false);
    setNoFeedback(false);
    setSaved(true);
  };

  const skipSave = () => {
    setPendingFeedback(null);
    setSaved(false);
    setSkippedSave(true);
    setNoFeedback(false);
  };

  const chooseNoFeedback = () => {
    setRating(undefined);
    setReasons([]);
    setNote("");
    setPendingFeedback(null);
    setSaved(false);
    setSkippedSave(false);
    setNoFeedback(true);
  };

  return (
    <section className="post-feedback-page">
      {!saved && !skippedSave && !noFeedback && !pendingFeedback && (
        <div className="back-row">
          <button className="text-back-button" onClick={onBack} type="button">← 返回历史选择</button>
        </div>
      )}
      <article className="selected-meal">
        {record.imageUrl && <img src={record.imageUrl} alt={record.dishName} />}
        <div>
          <p className="eyebrow">饭后反馈</p>
          <h1>这顿吃得怎么样？</h1>
          <h2>{record.dishName}</h2>
          <p>{record.shopName} · ¥{record.price}</p>
          <p>吃过后再记录感受。启用历史参考时，保存的评价会影响之后的推荐。</p>
        </div>
      </article>

      <section className="panel">
        {!saved && !skippedSave && !noFeedback && <div className="feedback-actions">
          <Button onClick={() => chooseRating("satisfied")} variant={rating === "satisfied" ? "primary" : "secondary"}>满意</Button>
          <Button onClick={() => chooseRating("neutral")} variant={rating === "neutral" ? "primary" : "secondary"}>一般</Button>
          <Button onClick={() => chooseRating("unsatisfied")} variant={rating === "unsatisfied" ? "primary" : "secondary"}>不满意</Button>
          <Button onClick={chooseNoFeedback} variant="secondary">稍后再说</Button>
        </div>}

        {rating && !saved && !skippedSave && !noFeedback && (
          <div className="feedback-form">
            <h2>{title}</h2>
            <div className="choice-grid compact">
              {options.map((option) => (
                <button
                  className={reasons.includes(option.value) ? "choice selected" : "choice"}
                  key={option.value}
                  onClick={() =>
                    setReasons((current) =>
                      current.includes(option.value) ? current.filter((item) => item !== option.value) : [...current, option.value]
                    )
                  }
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
            <label className="field">
              <span>{noteLabel}</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={rating === "unsatisfied" ? "比如：图片看起来很清爽，实际很油" : undefined}
              />
            </label>
            <div className="hero-actions">
              <Button icon={<Send size={17} />} onClick={submit}>提交反馈</Button>
              <Button onClick={skip} variant="secondary">跳过</Button>
            </div>
          </div>
        )}

        {saved && (
          <div className="saved-panel">
            <p className="notice">反馈已保存。</p>
            <div className="hero-actions">
              <Button icon={<Home size={17} />} onClick={onHome}>返回首页</Button>
              <Button onClick={onViewHistory} variant="secondary">查看历史选择</Button>
            </div>
          </div>
        )}

        {skippedSave && (
          <div className="saved-panel">
            <p className="notice">这次修改未保存，已有历史记录保持不变。</p>
            <div className="hero-actions">
              <Button icon={<Home size={17} />} onClick={onHome}>返回首页</Button>
              <Button onClick={onViewHistory} variant="secondary">查看历史选择</Button>
            </div>
          </div>
        )}

        {noFeedback && (
          <div className="saved-panel">
            <p className="notice">本次未保存新的反馈，之后仍可从历史选择中补充。</p>
            <div className="hero-actions">
              <Button icon={<Home size={17} />} onClick={onHome}>返回首页</Button>
              <Button onClick={onViewHistory} variant="secondary">查看历史选择</Button>
            </div>
          </div>
        )}
      </section>

      {pendingFeedback && (
        <LocalSaveConfirmDialog
          pendingFeedback={pendingFeedback}
          onCancel={() => {
            setPendingFeedback(null);
          }}
          onConfirmSave={confirmSave}
          onSkipSave={skipSave}
          visible
        />
      )}
    </section>
  );
}

function getOptions(rating?: MealFeedbackRating): ReasonOption[] {
  if (rating === "satisfied") return satisfiedOptions;
  if (rating === "neutral") return neutralOptions;
  if (rating === "unsatisfied") return unsatisfiedOptions;
  return [];
}
