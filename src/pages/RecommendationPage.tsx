import { RefreshCw, RotateCcw } from "lucide-react";
import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "../components/Button";
import { CandidateCard } from "../components/CandidateCard";
import { RecommendationExplanation } from "../components/RecommendationExplanation";
import { RejectPopover } from "../components/RejectPopover";
import { getRecommendations } from "../domain/recommendationEngine";
import type {
  AppetiteDetail,
  MealScenario,
  MoodState,
  OrderRecord,
  RankedCandidate,
  RejectionContext,
  RejectionFeedback,
  UserProfile
} from "../domain/types";
import { mockCandidates } from "../data/mockCandidates";

const SHOW_DEBUG_DETAILS = false;

type RecommendationPageProps = {
  scenario: MealScenario;
  mood: MoodState;
  appetiteDetail?: AppetiteDetail;
  profile: UserProfile;
  allowReadOrders: boolean;
  recentOrders: OrderRecord[];
  importedOrderCount: number;
  feedbackCount: number;
  rejectionContext: RejectionContext;
  onRejectionContextChange: Dispatch<SetStateAction<RejectionContext>>;
  onHome: () => void;
  onBack: () => void;
  onReselectMood: () => void;
  onConfirmMeal: (candidate: RankedCandidate) => void;
};

export function RecommendationPage({
  scenario,
  mood,
  appetiteDetail,
  profile,
  allowReadOrders,
  recentOrders,
  importedOrderCount,
  feedbackCount,
  rejectionContext,
  onRejectionContextChange,
  onHome,
  onBack,
  onReselectMood,
  onConfirmMeal
}: RecommendationPageProps) {
  const [rejectPopover, setRejectPopover] = useState<{ candidateId: string; anchorRect: DOMRect } | null>(null);
  const [activeConfirmCandidateId, setActiveConfirmCandidateId] = useState<string | undefined>();

  const result = useMemo(
    () =>
      getRecommendations({
        profile,
        scenario,
        mood,
        appetiteDetail,
        currentContext: { mealTime: getCurrentMealTime() },
        recentOrders: allowReadOrders ? recentOrders : [],
        candidates: mockCandidates,
        rejectionContext
      }),
    [scenario, mood, appetiteDetail, profile, allowReadOrders, recentOrders, rejectionContext]
  );

  const refresh = () => {
    setRejectPopover(null);
    setActiveConfirmCandidateId(undefined);
    onRejectionContextChange((current) => ({
      ...current,
      excludedCandidateIds: [...new Set([...current.excludedCandidateIds, ...result.candidates.map((candidate) => candidate.id)])],
      refreshCount: Math.min(3, current.refreshCount + 1)
    }));
  };

  const rejectCandidate = (candidate: RankedCandidate, feedback: RejectionFeedback) => {
    onRejectionContextChange((current) => ({
      excludedCandidateIds: [...new Set([...current.excludedCandidateIds, candidate.id])],
      rejectedShopNames: feedback.reasons.includes("dislikeShop")
        ? [...current.rejectedShopNames, candidate.shopName]
        : current.rejectedShopNames,
      rejectionReasons: [...current.rejectionReasons, ...feedback.reasons].slice(-8),
      refreshCount: Math.min(3, current.refreshCount + 1)
    }));
    setRejectPopover(null);
  };

  const activeRejectCandidate = rejectPopover
    ? result.candidates.find((candidate) => candidate.id === rejectPopover.candidateId)
    : undefined;

  const historySummary = !allowReadOrders
    ? "你已关闭历史参考，本次只使用口味设置与当前状态。"
    : importedOrderCount + feedbackCount === 0
      ? "还没有可参考的历史订单或饭后反馈，本次从你的口味设置开始推荐。"
      : `本次参考了当前账号的 ${importedOrderCount} 条导入订单和 ${feedbackCount} 条饭后反馈。`;

  return (
    <section className="recommendation-page">
      {rejectPopover && (
        <button className="popover-scrim" onClick={() => setRejectPopover(null)} type="button" aria-label="关闭拒绝反馈" />
      )}
      {rejectPopover && activeRejectCandidate && (
        <RejectPopover
          anchorRect={rejectPopover.anchorRect}
          candidateId={activeRejectCandidate.id}
          onCancel={() => setRejectPopover(null)}
          onSubmit={(feedback) => rejectCandidate(activeRejectCandidate, feedback)}
        />
      )}
      <div className="section-title row-title">
        <div>
          <p className="eyebrow">推荐结果</p>
          <h1>{result.candidates.length > 0 ? `今天推荐这 ${result.candidates.length} 个` : "暂时没有合适的选择"}</h1>
          <p>根据你当前选择的状态：{moodLabel[mood]}</p>
        </div>
        <div className="hero-actions">
          <Button onClick={onBack} variant="secondary">← 上一步</Button>
          <Button onClick={onReselectMood} variant="secondary">重新选择当前状态</Button>
          <Button icon={<RefreshCw size={17} />} onClick={refresh} variant="secondary">
            换一批
          </Button>
        </div>
      </div>

      <aside className="recommendation-source" aria-label="推荐数据来源">
        <span className="recommendation-source-badge">演示菜品</span>
        <div>
          <p>菜品、价格和评价为示例，尚未接入外卖平台实时数据。</p>
          <p>{historySummary}</p>
        </div>
      </aside>

      {result.candidates.length === 0 && (
        <section className="panel">
          <p className="empty">当前候选已被筛除或看过了。可以重新选择当前状态开始一轮推荐，也可以在口味设置中调整条件。</p>
        </section>
      )}

      <div className="candidate-list">
        {result.candidates.map((candidate) => (
          <CandidateCard
            candidate={candidate}
            key={candidate.id}
            onCancelConfirm={() => setActiveConfirmCandidateId(undefined)}
            onConfirmSelect={() => onConfirmMeal(candidate)}
            onOpenReject={(event) => {
              setActiveConfirmCandidateId(undefined);
              const rect = event.currentTarget.getBoundingClientRect();
              setRejectPopover((current) =>
                current?.candidateId === candidate.id ? null : { candidateId: candidate.id, anchorRect: rect }
              );
            }}
            onSelect={() => {
              setRejectPopover(null);
              setActiveConfirmCandidateId(candidate.id);
            }}
            showConfirmOverlay={activeConfirmCandidateId === candidate.id}
          />
        ))}
      </div>

      <RecommendationExplanation
        budgetLabel={profile.budgetDescription}
        debugSummary={result.debugSummary}
        downgradedSummary={["历史反馈不满意的同店同名菜品", "近 7 天记录中重复的菜品或主食类型", "示例评价中标记信息不足或存在争议的候选"]}
        filteredSummary={["明显辣味且无法备注不辣的菜", "出现严重卫生差评的店", "你明确不吃的食物"]}
        historySummary={historySummary}
        moodLabel={moodLabel[mood]}
        scenarioLabel={scenarioLabel[scenario]}
        showDebug={SHOW_DEBUG_DETAILS}
      />

      <div className="footer-actions">
        <Button icon={<RotateCcw size={17} />} onClick={onHome} variant="secondary">
          返回首页
        </Button>
      </div>
    </section>
  );
}

const moodLabel: Record<MoodState, string> = {
  lowAppetite: "身体没胃口，想吃少一点",
  canEatButNoIdea: "能正常吃，但懒得想",
  refreshingComfort: "想吃清爽舒服的",
  safeAndFamiliar: "想吃熟悉、不踩雷的"
};

const scenarioLabel: Record<MealScenario, string> = {
  delivery: "点外卖",
  nearby: "附近吃",
  dineOut: "出去吃"
};

function getCurrentMealTime() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 10) return "breakfast" as const;
  if (hour >= 10 && hour < 15) return "lunch" as const;
  if (hour >= 15 && hour < 21) return "dinner" as const;
  return "lateNight" as const;
}
