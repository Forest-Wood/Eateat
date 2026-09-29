import { Bike, MapPin, Utensils } from "lucide-react";
import type { MealScenario } from "../domain/types";

type ScenarioPageProps = {
  onSelect: (scenario: MealScenario) => void;
  onBack: () => void;
};

const options: Array<{ value: MealScenario; label: string; description: string; icon: typeof Bike }> = [
  { value: "delivery", label: "点外卖", description: "重点看评价、配送、价格和风险。", icon: Bike },
  { value: "nearby", label: "附近吃", description: "少折腾，优先轻决策和距离友好。", icon: MapPin },
  { value: "dineOut", label: "出去吃", description: "保留一点新鲜感，但仍然避开高风险。", icon: Utensils }
];

export function ScenarioPage({ onSelect, onBack }: ScenarioPageProps) {
  return (
    <section className="panel">
      <div className="back-row">
        <button className="text-back-button" onClick={onBack} type="button">← 返回首页</button>
      </div>
      <div className="section-title">
        <p className="eyebrow">第一步</p>
        <h1>你现在准备怎么吃？</h1>
      </div>
      <div className="choice-grid">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <button className="choice large" key={option.value} onClick={() => onSelect(option.value)} type="button">
              <Icon size={22} />
              <strong>{option.label}</strong>
              <span>{option.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
