import { useState } from "react";
import { Button } from "./Button";
import type { RejectionFeedback, RejectionReason } from "../domain/types";

type RejectPopoverProps = {
  candidateId: string;
  anchorRect: DOMRect;
  onSubmit: (feedback: RejectionFeedback) => void;
  onCancel: () => void;
};

const rejectionOptions: Array<{ value: RejectionReason; label: string }> = [
  { value: "tooExpensive", label: "太贵" },
  { value: "looksGreasy", label: "看起来油腻" },
  { value: "lowAppetite", label: "没胃口" },
  { value: "tooSimilar", label: "不想吃类似的" },
  { value: "dislikeShop", label: "不想吃这家店" },
  { value: "hygieneConcern", label: "担心卫生" },
  { value: "spicyConcern", label: "担心太辣" },
  { value: "badImage", label: "图片没食欲" }
];

export function RejectPopover({ candidateId, anchorRect, onSubmit, onCancel }: RejectPopoverProps) {
  const [reasons, setReasons] = useState<RejectionReason[]>([]);
  const [note, setNote] = useState("");
  const position = getPopoverPosition(anchorRect);

  return (
    <div className="reject-popover" style={{ left: position.left, top: position.top }}>
      <h4>为什么不想吃？</h4>
      <div className="popover-options">
        {rejectionOptions.map((option) => (
          <button
            className={reasons.includes(option.value) ? "mini-choice selected" : "mini-choice"}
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
      <label className="field compact-field">
        <span>补充说明（可选）</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="比如：今天不想吃饭类"
        />
      </label>
      <div className="popover-actions">
        <Button
          onClick={() =>
            onSubmit({
              candidateId,
              reasons,
              note: note.trim() || undefined,
              createdAt: new Date().toISOString(),
              sessionOnly: true
            })
          }
        >
          提交反馈
        </Button>
        <Button onClick={onCancel} variant="secondary">取消</Button>
      </div>
    </div>
  );
}

function getPopoverPosition(anchorRect: DOMRect): { left: number; top: number } {
  const width = 280;
  const height = 360;
  const margin = 12;
  let left = anchorRect.right + margin;
  let top = anchorRect.top;

  if (left + width > window.innerWidth - margin) {
    left = anchorRect.left - width - margin;
  }
  if (left < margin) {
    left = window.innerWidth - width - margin;
  }
  if (top + height > window.innerHeight - margin) {
    top = window.innerHeight - height - margin;
  }
  if (top < margin) {
    top = margin;
  }

  return { left, top };
}
