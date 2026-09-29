import { Check, X } from "lucide-react";
import type { RankedCandidate } from "../domain/types";
import { Button } from "./Button";

type SelectionConfirmOverlayProps = {
  candidate: RankedCandidate;
  onConfirm: () => void;
  onCancel: () => void;
};

export function SelectionConfirmOverlay({ candidate, onConfirm, onCancel }: SelectionConfirmOverlayProps) {
  return (
    <div className="confirm-overlay">
      <div className="confirm-panel">
        <h3>确定今天吃这个？</h3>
        <dl>
          <div>
            <dd>{candidate.dishName}</dd>
          </div>
          <div>
            <dd>{candidate.shopName} · ¥{candidate.price}</dd>
          </div>
        </dl>
        <p>先保存到历史选择，吃过后再补充反馈。这一步不会下单。</p>
        <div className="card-actions">
          <Button icon={<Check size={17} />} onClick={onConfirm}>确定选这个</Button>
          <Button icon={<X size={17} />} onClick={onCancel} variant="secondary">还是再想想</Button>
        </div>
      </div>
    </div>
  );
}
