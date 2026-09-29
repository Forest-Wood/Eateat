import type { RiskTag } from "../domain/types";

const riskLabel: Record<RiskTag["type"], string> = {
  spicy: "辣味",
  hygiene: "卫生",
  portion: "份量",
  photoMismatch: "图文",
  delivery: "配送",
  value: "价格"
};

export function RiskTagList({ risks }: { risks: RiskTag[] }) {
  return (
    <div className="risk-list">
      {risks.map((risk) => (
        <span className={`risk-tag risk-${risk.level}`} key={`${risk.type}-${risk.message}`}>
          {riskLabel[risk.type]}：{risk.message}
        </span>
      ))}
    </div>
  );
}
