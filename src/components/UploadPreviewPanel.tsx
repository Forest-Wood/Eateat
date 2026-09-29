import { Check, X } from "lucide-react";
import { Button } from "./Button";

type UploadPreviewPanelProps = {
  onConfirm: () => void;
  onCancel: () => void;
};

export function UploadPreviewPanel({ onConfirm, onCancel }: UploadPreviewPanelProps) {
  return (
    <section className="upload-preview">
      <h2>即将上传的数据</h2>
      <dl className="preview-list">
        <div>
          <dt>菜品特征</dt>
          <dd>饭类、轻食、三明治、口味标签</dd>
        </div>
        <div>
          <dt>店铺名称</dt>
          <dd>已脱敏为店铺类型</dd>
        </div>
        <div>
          <dt>价格区间</dt>
          <dd>20-50 元</dd>
        </div>
        <div>
          <dt>时间段</dt>
          <dd>晚餐</dd>
        </div>
        <div>
          <dt>用户反馈</dt>
          <dd>满意 / 一般 / 不满意</dd>
        </div>
        <div>
          <dt>不会上传</dt>
          <dd>地址、支付信息、订单号、完整备注</dd>
        </div>
      </dl>
      <div className="card-actions">
        <Button icon={<Check size={17} />} onClick={onConfirm}>
          确认上传
        </Button>
        <Button icon={<X size={17} />} onClick={onCancel} variant="secondary">
          取消
        </Button>
      </div>
    </section>
  );
}
