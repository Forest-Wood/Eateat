import { useState } from "react";
import { Button } from "./Button";

type RecommendationExplanationProps = {
  moodLabel: string;
  scenarioLabel: string;
  budgetLabel: string;
  filteredSummary: string[];
  downgradedSummary: string[];
  showDebug?: boolean;
  debugSummary?: string[];
  hasImportedOrders?: boolean;
};

export function RecommendationExplanation({
  moodLabel,
  scenarioLabel,
  budgetLabel,
  filteredSummary,
  downgradedSummary,
  showDebug = false,
  debugSummary = [],
  hasImportedOrders = false
}: RecommendationExplanationProps) {
  const [showBasis, setShowBasis] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section className="recommendation-explanation">
      <button
        className="explanation-toggle"
        onClick={() => {
          setShowBasis((current) => {
            if (current) setShowDetails(false);
            return !current;
          });
        }}
        type="button"
      >
        <span>本次推荐依据</span>
        <span>{showBasis ? "▲" : "▼"}</span>
      </button>
      {showBasis && (
        <>
          <p className="privacy-note">本次推荐主要考虑了你刚才选择的场景、状态、预算和避雷规则。</p>
          <ul className="summary-list">
            <li>当前场景是“{scenarioLabel}”，当前状态是“{moodLabel}”。</li>
            <li>优先选择 {budgetLabel} 范围内的菜品。</li>
            <li>已避开明显辣味、严重卫生风险和你明确不吃的食物。</li>
            <li>三个候选尽量保持差异，避免都像同一种选择。</li>
            <li>{hasImportedOrders ? "已参考你导入的外卖历史记录。" : "当前未导入外卖历史，主要使用本地偏好和模拟候选进行推荐。"}</li>
          </ul>
          <Button onClick={() => setShowDetails((current) => !current)} variant="secondary">
            {showDetails ? "收起筛选细节" : "查看筛选细节"}
          </Button>
          {showDetails && (
            <div className="explanation-detail">
              <div>
                <h3>已过滤</h3>
                <ul>
                  {filteredSummary.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>已降权</h3>
                <ul>
                  {downgradedSummary.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </>
      )}
      {showDebug && debugSummary.length > 0 && (
        <details className="debug-box">
          <summary>开发调试信息</summary>
          <ul>
            {debugSummary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
