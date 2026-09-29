import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "../components/Button";
import type { UserAccount } from "../domain/types";

type HomePageProps = {
  user: UserAccount;
  onStart: () => void;
  onHistory: () => void;
  onPrivacy: () => void;
  onLogout: () => void;
};

export function HomePage({ user, onStart, onHistory, onPrivacy, onLogout }: HomePageProps) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">本地 Web MVP · {user.username}</p>
        <h1>饭选助手</h1>
        <p>
          根据场景、心情、预算、不辣限制、历史订单和差评风险，快速生成 3 个今天可以吃的低踩雷候选。
        </p>
        <div className="hero-actions">
          <Button icon={<ArrowRight size={18} />} onClick={onStart}>
            今天吃什么？
          </Button>
          <Button onClick={onHistory} variant="secondary">
            历史选择
          </Button>
          <Button icon={<ShieldCheck size={18} />} onClick={onPrivacy} variant="secondary">
            隐私与数据日志
          </Button>
          <Button onClick={onLogout} variant="ghost">
            退出登录
          </Button>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <img
          alt=""
          src="https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=1000&q=80"
        />
      </div>
    </section>
  );
}
