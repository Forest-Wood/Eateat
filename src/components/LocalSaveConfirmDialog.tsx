import type { MealFeedback } from "../domain/types";
import { Button } from "./Button";

type LocalSaveConfirmDialogProps = {
  visible: boolean;
  pendingFeedback: MealFeedback;
  onConfirmSave: () => void;
  onSkipSave: () => void;
  onCancel?: () => void;
};

export function LocalSaveConfirmDialog({
  visible,
  pendingFeedback,
  onConfirmSave,
  onSkipSave,
  onCancel
}: LocalSaveConfirmDialogProps) {
  if (!visible) return null;

  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="local-save-dialog" role="dialog" aria-modal="true" aria-label="本地保存确认">
        <h2>是否保存本次饭后反馈？</h2>
        <div className="save-columns">
          <div>
            <h3>将保存</h3>
            <ul>
              <li>满意程度：{ratingLabel[pendingFeedback.rating]}</li>
              <li>反馈原因和文字备注</li>
              <li>与本次选择的关联</li>
            </ul>
          </div>
          <div>
            <h3>不会保存</h3>
            <ul>
              <li>地址</li>
              <li>支付信息</li>
              <li>手机号</li>
              <li>订单号</li>
            </ul>
          </div>
        </div>
        <p className="privacy-note">本次选择已经保存到历史。这里仅确认是否保存更主观的饭后反馈，不会进行真实云端上传。</p>
        <div className="hero-actions">
          <Button onClick={onConfirmSave}>保存反馈</Button>
          <Button onClick={onSkipSave} variant="secondary">不保存反馈</Button>
          {onCancel && <Button onClick={onCancel} variant="ghost">返回修改</Button>}
        </div>
      </section>
    </div>
  );
}

const ratingLabel: Record<MealFeedback["rating"], string> = {
  satisfied: "满意",
  neutral: "一般",
  unsatisfied: "不满意"
};
