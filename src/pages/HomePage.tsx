import { ArrowRight } from "lucide-react";
import { Button } from "../components/Button";
import type { UserAccount } from "../domain/types";

type HomePageProps = {
  user: UserAccount;
  onStart: () => void;
  onHistory: () => void;
};

export function HomePage({ user, onStart, onHistory }: HomePageProps) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="hero-greeting">你好，{user.username}。到饭点了吗？</p>
        <h1>好好吃饭，<br />少点纠结。</h1>
        <p className="hero-description">
          从今天的胃口出发，找到合适的选择。记下每次吃过的感受，让下一餐更懂你。
        </p>
        <div className="hero-actions">
          <Button icon={<ArrowRight size={18} />} onClick={onStart}>
            帮我选一餐
          </Button>
          <Button onClick={onHistory} variant="secondary">
            历史选择
          </Button>
        </div>
        <p className="hero-disclaimer">当前使用演示菜品，尚未接入实时外卖菜单。</p>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <img
          alt=""
          src="https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=1000&q=80"
        />
        <p className="hero-caption">这一餐，从照顾自己的胃口开始。</p>
      </div>
    </section>
  );
}
