import { Download, Trash2, Upload } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Button } from "../components/Button";
import { ImportedOrderList } from "../components/ImportedOrderList";
import { ImportPreviewPanel } from "../components/ImportPreviewPanel";
import type { UserAccount } from "../domain/types";
import { appendImportedOrders, clearImportedOrders, deleteImportedOrder, getImportedOrders } from "../integrations/importedOrderStorage";
import { parseImportedCsv, parseImportedJson, type ImportParseResult } from "../integrations/importParser";

type DataImportPageProps = {
  user: UserAccount;
  onBack: () => void;
};

export function DataImportPage({ user, onBack }: DataImportPageProps) {
  const [ordersVersion, setOrdersVersion] = useState(0);
  const [parseResult, setParseResult] = useState<ImportParseResult | null>(null);
  const [message, setMessage] = useState("");
  const orders = getImportedOrders(user.id);

  const uploadFile = (event: ChangeEvent<HTMLInputElement>, type: "json" | "csv") => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const result = type === "json" ? parseImportedJson(text, user.id) : parseImportedCsv(text, user.id);
      setParseResult(result);
      setMessage(
        result.validOrders.length === 0 && result.invalidRows.length > 0
          ? "没有可导入的有效记录，请检查模板格式。"
          : result.validOrders.length === 0
            ? "未读取到可导入的订单记录。"
            : ""
      );
    };
    reader.readAsText(file, "utf-8");
  };

  const confirmImport = () => {
    if (!parseResult) return;
    appendImportedOrders(user.id, parseResult.validOrders);
    setMessage(`已导入 ${parseResult.validOrders.length} 条有效记录。`);
    setParseResult(null);
    setOrdersVersion((current) => current + 1);
  };

  const deleteOrder = (orderId: string) => {
    deleteImportedOrder(user.id, orderId);
    setOrdersVersion((current) => current + 1);
  };

  return (
    <section className="data-import-page">
      <div className="back-row">
        <button className="text-back-button" onClick={onBack} type="button">← 返回</button>
      </div>

      <section className="panel">
        <div className="section-title">
          <p className="eyebrow">本地导入</p>
          <h1>外卖数据导入</h1>
          <p>你可以先通过手动导入外卖历史数据，让推荐系统了解你的真实点餐习惯。当前不会连接真实美团或饿了么账号，数据仅保存在本地。</p>
        </div>
        <div className="hero-actions">
          <label className="upload-button">
            <Upload size={17} />
            <span>上传 JSON</span>
            <input accept=".json,application/json" onChange={(event) => uploadFile(event, "json")} type="file" />
          </label>
          <label className="upload-button">
            <Upload size={17} />
            <span>上传 CSV</span>
            <input accept=".csv,text/csv" onChange={(event) => uploadFile(event, "csv")} type="file" />
          </label>
          <Button icon={<Download size={17} />} onClick={() => downloadTemplate("json")} variant="secondary">下载 JSON 模板</Button>
          <Button icon={<Download size={17} />} onClick={() => downloadTemplate("csv")} variant="secondary">下载 CSV 模板</Button>
          <Button
            disabled={orders.length === 0}
            icon={<Trash2 size={17} />}
            onClick={() => {
              clearImportedOrders(user.id);
              setOrdersVersion((current) => current + 1);
              setMessage("已清空当前账号的导入数据。");
            }}
            variant="danger"
          >
            清空导入数据
          </Button>
        </div>
        {message && <p className="notice">{message}</p>}
      </section>

      {parseResult && (
        <ImportPreviewPanel
          invalidRows={parseResult.invalidRows.map(({ rowIndex, reason }) => ({ rowIndex, reason }))}
          onCancel={() => setParseResult(null)}
          onConfirm={confirmImport}
          validCount={parseResult.validOrders.length}
        />
      )}

      <section className="panel" key={ordersVersion}>
        <div className="section-title">
          <h2>已导入数据</h2>
          <p>仅展示当前账号的本地导入记录，默认不展示原始文件内容。</p>
        </div>
        <ImportedOrderList orders={orders} onDelete={deleteOrder} />
      </section>
    </section>
  );
}

function downloadTemplate(type: "json" | "csv") {
  const content =
    type === "json"
      ? JSON.stringify(
          [
            {
              platform: "meituan",
              shopName: "示例店铺",
              dishName: "番茄牛肉饭",
              price: 32,
              orderedAt: "2026-07-06T18:30:00",
              category: "rice",
              tags: ["tomato", "notGreasy"],
              userFeedback: "satisfied"
            }
          ],
          null,
          2
        )
      : "platform,shopName,dishName,price,orderedAt,category,tags,userFeedback\nmeituan,示例店铺,番茄牛肉饭,32,2026-07-06T18:30:00,rice,tomato;notGreasy,satisfied\n";
  const blob = new Blob([content], { type: type === "json" ? "application/json" : "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = type === "json" ? "meal-orders-template.json" : "meal-orders-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}
