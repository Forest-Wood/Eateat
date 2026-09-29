import type { AppetiteDetail, MoodState } from "../domain/types";
import { Button } from "../components/Button";

type MoodPageProps = {
  mood?: MoodState;
  appetiteDetail?: AppetiteDetail;
  onMood: (mood: MoodState) => void;
  onAppetiteDetail: (detail: AppetiteDetail) => void;
  onNext: () => void;
  onBack: () => void;
};

const moodOptions: Array<{ value: MoodState; label: string; description: string }> = [
  { value: "lowAppetite", label: "身体没胃口", description: "想吃少一点，避开油腻重口。" },
  { value: "canEatButNoIdea", label: "懒得想", description: "其实能正常吃，需要低成本决策。" },
  { value: "refreshingComfort", label: "清爽舒服", description: "希望吃完轻松，不想有负担。" },
  { value: "safeAndFamiliar", label: "熟悉不踩雷", description: "今天不想冒险，稳定最重要。" }
];

const appetiteOptions: Array<{ value: AppetiteDetail; label: string }> = [
  { value: "smallLightMeal", label: "小份轻食" },
  { value: "coldDrinkWithSimpleStaple", label: "冰饮 + 简单主食" },
  { value: "normalButNotGreasy", label: "正常一餐，但不要油腻" }
];

export function MoodPage({ mood, appetiteDetail, onMood, onAppetiteDetail, onNext, onBack }: MoodPageProps) {
  return (
    <section className="panel">
      <div className="back-row">
        <button className="text-back-button" onClick={onBack} type="button">← 上一步</button>
      </div>
      <div className="section-title">
        <p className="eyebrow">第二步</p>
        <h1>你现在更接近哪种状态？</h1>
      </div>
      <div className="choice-grid">
        {moodOptions.map((option) => (
          <button
            className={mood === option.value ? "choice large selected" : "choice large"}
            key={option.value}
            onClick={() => onMood(option.value)}
            type="button"
          >
            <strong>{option.label}</strong>
            <span>{option.description}</span>
          </button>
        ))}
      </div>

      {mood === "lowAppetite" && (
        <div className="follow-up">
          <h2>你现在更想要哪种？</h2>
          <div className="choice-grid compact">
            {appetiteOptions.map((option) => (
              <button
                className={appetiteDetail === option.value ? "choice selected" : "choice"}
                key={option.value}
                onClick={() => onAppetiteDetail(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="footer-actions">
        <Button disabled={!mood || (mood === "lowAppetite" && !appetiteDetail)} onClick={onNext}>
          生成推荐
        </Button>
      </div>
    </section>
  );
}
