import { Button } from "./Button";

type ImportPreviewPanelProps = {
  validCount: number;
  invalidRows: {
    rowIndex: number;
    reason: string;
  }[];
  onConfirm: () => void;
  onCancel: () => void;
};

export function ImportPreviewPanel({ validCount, invalidRows, onConfirm, onCancel }: ImportPreviewPanelProps) {
  return (
    <section className="import-preview panel">
      <h2>即将导入的数据</h2>
      <div className="import-counts">
        <strong>有效记录：{validCount} 条</strong>
        <strong>无效记录：{invalidRows.length} 条</strong>
      </div>
      <div className="save-columns">
        <div>
          <h3>将保存</h3>
          <ul>
            <li>店铺名、菜品名、价格、下单时间</li>
            <li>平台、标签、用户反馈状态</li>
            <li>导入时间与当前本地账号关联</li>
          </ul>
        </div>
        <div>
          <h3>不会保存</h3>
          <ul>
            <li>地址</li>
            <li>支付信息</li>
            <li>手机号</li>
            <li>订单号</li>
            <li>聊天记录</li>
          </ul>
        </div>
      </div>
      {invalidRows.length > 0 && (
        <div className="invalid-list">
          <h3>无效记录</h3>
          <ul>
            {invalidRows.slice(0, 8).map((row) => (
              <li key={`${row.rowIndex}-${row.reason}`}>第 {row.rowIndex} 行：{row.reason}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="hero-actions">
        <Button disabled={validCount === 0} onClick={onConfirm}>确认导入</Button>
        <Button onClick={onCancel} variant="secondary">取消</Button>
      </div>
    </section>
  );
}
