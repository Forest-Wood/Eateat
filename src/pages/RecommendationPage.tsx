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
  hasImportedOrders: boolean;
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
  hasImportedOrders,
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
        currentContext: { mealTime: "dinner", weather: "mild" },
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
      excludedCandidateIds: [...current.excludedCandidateIds, ...result.candidates.map((candidate) => candidate.id)].slice(-9),
      refreshCount: Math.min(3, current.refreshCount + 1)
    }));
  };

  const rejectCandidate = (candidate: RankedCandidate, feedback: RejectionFeedback) => {
    onRejectionContextChange((current) => ({
      excludedCandidateIds: [...current.excludedCandidateIds, candidate.id].slice(-9),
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
          <h1>今天推荐这 3 个</h1>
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
        downgradedSummary={["卫生信息不足的候选", "近期重复度较高的候选", "图文不符或分量争议较多的候选"]}
        filteredSummary={["明显辣味且无法备注不辣的菜", "出现严重卫生差评的店", "你明确不吃的食物"]}
        hasImportedOrders={hasImportedOrders}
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
