import { Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { UploadPreviewPanel } from "../components/UploadPreviewPanel";
import type { UploadAuditLog, UserAccount } from "../domain/types";
import {
  addUploadAuditLog,
  clearUploadAuditLogs,
  createMockUploadLog,
  deleteUploadAuditLog,
  getUploadAuditLogs
} from "../privacy/uploadAuditLog";

export function PrivacyPage({ user, onBack }: { user?: UserAccount; onBack?: () => void }) {
  const [logs, setLogs] = useState<UploadAuditLog[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setLogs(getUploadAuditLogs());
  }, []);

  const confirmUpload = () => {
    setLogs(addUploadAuditLog(createMockUploadLog(user?.id)));
    setShowPreview(false);
  };

  return (
    <section className="privacy-page">
      {onBack && (
        <div className="back-row">
          <button className="text-back-button" onClick={onBack} type="button">← 返回</button>
        </div>
      )}
      <div className="section-title row-title">
        <div>
          <p className="eyebrow">隐私与数据</p>
          <h1>本地可审计，不做真实上传</h1>
        </div>
        <Button icon={<Upload size={17} />} onClick={() => setShowPreview(true)}>
          模拟上传前审核
        </Button>
      </div>

      <div className="privacy-grid">
        <section className="info-block">
          <h2>当前状态</h2>
          <p>当前数据以本地保存为主。云端上传功能暂未实现，仅保留接口，未来开启前需要用户确认。</p>
        </section>
        <section className="info-block">
          <h2>允许读取</h2>
          <p>菜品名、店铺名、下单时间、价格、用户评分、菜品分类、评价摘要。</p>
        </section>
        <section className="info-block">
          <h2>不会读取</h2>
          <p>详细地址、支付信息、聊天记录、手机号、订单号、完整备注隐私内容。</p>
        </section>
        <section className="info-block">
          <h2>隐私原则</h2>
          <p>只读权限、最小化读取、上传前审核、本地保留上传日志、可删除可撤销、本地优先。</p>
        </section>
        <section className="info-block">
          <h2>上传日志说明</h2>
          <p>当前上传日志为模拟日志或预留日志，不会进行真实云端上传。</p>
        </section>
        <section className="info-block">
          <h2>外卖数据导入</h2>
          <p>当前支持手动导入 JSON / CSV、本地保存、导入前预览和随时删除。当前不支持自动登录美团、自动登录饿了么、自动读取平台订单或真实云端上传。导入数据仅保存在当前浏览器 LocalStorage 中。</p>
        </section>
      </div>

      {showPreview && <UploadPreviewPanel onCancel={() => setShowPreview(false)} onConfirm={confirmUpload} />}

      <section className="log-section">
        <div className="section-title row-title">
          <div>
            <h2>本地上传日志</h2>
            <p>刷新页面后仍会保留，直到你删除。</p>
          </div>
          <Button
            disabled={logs.length === 0}
            icon={<Trash2 size={17} />}
            onClick={() => {
              clearUploadAuditLogs();
              setLogs([]);
            }}
            variant="danger"
          >
            清空全部
          </Button>
        </div>

        {logs.length === 0 ? (
          <p className="empty">还没有上传日志。</p>
        ) : (
          <div className="log-list">
            {logs.map((log) => (
              <article className="log-item" key={log.id}>
                <div>
                  <strong>{new Date(log.uploadedAt).toLocaleString()}</strong>
                  <p>{log.purpose}</p>
                </div>
                <dl>
                  <div>
                    <dt>字段</dt>
                    <dd>{log.uploadedFields.join("、")}</dd>
                  </div>
                  <div>
                    <dt>脱敏</dt>
                    <dd>{log.desensitizationStatus}</dd>
                  </div>
                  <div>
                    <dt>确认</dt>
                    <dd>{log.userConfirmed ? "是" : "否"}</dd>
                  </div>
                  <div>
                    <dt>结果</dt>
                    <dd>{log.uploadResult}</dd>
                  </div>
                  <div>
                    <dt>云端处理</dt>
                    <dd>{log.cloudProcessingStatus}</dd>
                  </div>
                </dl>
                <Button
                  icon={<Trash2 size={17} />}
                  onClick={() => setLogs(deleteUploadAuditLog(log.id))}
                  variant="secondary"
                >
                  删除
                </Button>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
