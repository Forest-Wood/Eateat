import { Home, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "../components/Button";
import type { MealChoiceHistory } from "../domain/types";
import { deleteChoiceHistoryRecord, getChoiceHistory } from "../storage/choiceHistoryStorage";

type ChoiceHistoryPageProps = {
  userId: string;
  onBackHome: () => void;
  onFeedback: (record: MealChoiceHistory) => void;
  newChoiceId?: string | null;
};

type HistoryFilter = "7d" | "30d" | "all";

const filterLabels: Record<HistoryFilter, string> = {
  "7d": "最近 7 天",
  "30d": "最近 30 天",
  all: "全部"
};

const scenarioLabel: Record<MealChoiceHistory["scenario"], string> = {
  delivery: "点外卖",
  nearby: "附近吃",
  dineOut: "出去吃"
};

const ratingLabel = {
  satisfied: "满意",
  neutral: "一般",
  unsatisfied: "不满意",
  noFeedback: "未反馈"
} as const;

export function ChoiceHistoryPage({ userId, onBackHome, onFeedback, newChoiceId }: ChoiceHistoryPageProps) {
  const [filter, setFilter] = useState<HistoryFilter>("30d");
  const [expandedId, setExpandedId] = useState<string | undefined>();
  const [version, setVersion] = useState(0);

  const records = useMemo(() => filterRecords(getChoiceHistory(userId), filter), [userId, filter, version]);

  return (
    <section className="history-page">
      <div className="section-title row-title">
        <div>
          <p className="eyebrow">账号历史</p>
          <h1>历史选择</h1>
          <p>记下想吃的，吃过后再告诉我们感受。</p>
        </div>
        <Button icon={<Home size={17} />} onClick={onBackHome} variant="secondary">返回</Button>
      </div>

      {records.some((record) => record.id === newChoiceId) && (
        <p className="notice" role="status">已保存这次选择。完成购买和用餐后，可以在这里补充反馈。</p>
      )}

      <div className="segmented-control">
        {(Object.keys(filterLabels) as HistoryFilter[]).map((key) => (
          <button className={filter === key ? "segment active" : "segment"} key={key} onClick={() => setFilter(key)} type="button">
            {filterLabels[key]}
          </button>
        ))}
      </div>

      {records.length === 0 ? (
        <section className="panel">
          <p className="empty">还没有本地保存的历史选择。</p>
        </section>
      ) : (
        <div className="history-list">
          {records.map((record) => (
            <article className="history-item" key={record.id}>
              <div className="history-main">
                <div>
                  <strong>{formatDate(record.selectedAt)} · {scenarioLabel[record.scenario]}</strong>
                  <p>{record.dishName} · {record.shopName} · ¥{record.price}</p>
                  <span>反馈：{record.feedbackRating ? ratingLabel[record.feedbackRating] : "未记录"}</span>
                </div>
                <div className="history-actions">
                  <Button onClick={() => onFeedback(record)} variant="secondary">
                    {record.feedbackRating && record.feedbackRating !== "noFeedback" ? "修改反馈" : "吃过了，去反馈"}
                  </Button>
                  <Button onClick={() => setExpandedId(expandedId === record.id ? undefined : record.id)} variant="secondary">
                    {expandedId === record.id ? "收起" : "展开"}
                  </Button>
                  <Button
                    icon={<Trash2 size={17} />}
                    onClick={() => {
                      deleteChoiceHistoryRecord(record.id);
                      setVersion((current) => current + 1);
                    }}
                    variant="secondary"
                  >
                    删除
                  </Button>
                </div>
              </div>
              {expandedId === record.id && (
                <dl className="history-detail">
                  <div>
                    <dt>反馈原因</dt>
                    <dd>{record.feedbackReasons?.join("、") || "无"}</dd>
                  </div>
                  <div>
                    <dt>文字备注</dt>
                    <dd>{record.feedbackNote || "无"}</dd>
                  </div>
                  <div>
                    <dt>当时心情</dt>
                    <dd>{record.mood}</dd>
                  </div>
                  <div>
                    <dt>场景</dt>
                    <dd>{scenarioLabel[record.scenario]}</dd>
                  </div>
                </dl>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function filterRecords(records: MealChoiceHistory[], filter: HistoryFilter): MealChoiceHistory[] {
  if (filter === "all") return records;
  const days = filter === "7d" ? 7 : 30;
  const threshold = Date.now() - days * 24 * 60 * 60 * 1000;
  return records.filter((record) => new Date(record.selectedAt).getTime() >= threshold);
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}
