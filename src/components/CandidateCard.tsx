import { Check, X } from "lucide-react";
import { useEffect, type MouseEvent } from "react";
import type { RankedCandidate } from "../domain/types";
import { Button } from "./Button";
import { RiskTagList } from "./RiskTagList";
import { SelectionConfirmOverlay } from "./SelectionConfirmOverlay";

type CandidateCardProps = {
  candidate: RankedCandidate;
  onSelect: () => void;
  onConfirmSelect: () => void;
  onOpenReject: (event: MouseEvent<HTMLButtonElement>) => void;
  onCancelConfirm: () => void;
  showConfirmOverlay: boolean;
};

export function CandidateCard({
  candidate,
  onSelect,
  onConfirmSelect,
  onOpenReject,
  onCancelConfirm,
  showConfirmOverlay
}: CandidateCardProps) {
  useEffect(() => {
    if (!showConfirmOverlay) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancelConfirm();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [showConfirmOverlay, onCancelConfirm]);

  return (
    <article className={showConfirmOverlay ? "candidate-card confirming" : "candidate-card"}>
      <div className={showConfirmOverlay ? "candidate-content confirming" : "candidate-content"}>
        <img className="candidate-image" src={candidate.imageUrl} alt={candidate.dishName} />
        <div className="candidate-body">
          <div className="candidate-heading">
            <div>
              <h3>{candidate.dishName}</h3>
              <p>{candidate.shopName}</p>
            </div>
            <strong>¥{candidate.price}</strong>
          </div>

          <section>
            <h4>推荐理由</h4>
            <ul>
              {candidate.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </section>

          <section>
            <h4>风险提示</h4>
            <RiskTagList risks={candidate.riskTags} />
          </section>

          <section className="review-grid">
            <div>
              <h4>好评摘要</h4>
              <p>{candidate.reviewSummary.positiveSnippets[0] ?? "暂无明显好评摘要"}</p>
            </div>
            <div>
              <h4>中/差评摘要</h4>
              <p>
                {[...candidate.reviewSummary.neutralSnippets, ...candidate.reviewSummary.negativeSnippets]
                  .slice(0, 2)
                  .join("；") || "暂未发现集中差评"}
              </p>
            </div>
          </section>

          <div className="card-actions action-row">
            <Button icon={<Check size={17} />} onClick={onSelect}>
              选这个
            </Button>
            <div className="reject-anchor">
              <Button icon={<X size={17} />} onClick={onOpenReject} variant="secondary">
                不想吃这个
              </Button>
            </div>
          </div>
        </div>
      </div>
      {showConfirmOverlay && (
        <SelectionConfirmOverlay candidate={candidate} onCancel={onCancelConfirm} onConfirm={onConfirmSelect} />
      )}
    </article>
  );
}
