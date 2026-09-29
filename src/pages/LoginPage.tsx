import { LogIn } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import type { UserAccount } from "../domain/types";
import { findUserByUsername, setCurrentUser } from "../storage/accountStorage";

type LoginPageProps = {
  onLogin: (user: UserAccount) => void;
  onRegister: () => void;
};

export function LoginPage({ onLogin, onRegister }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!username.trim() || !password.trim()) {
      setError("用户名和密码不能为空");
      return;
    }

    const user = findUserByUsername(username);
    if (!user) {
      setError("账号不存在，请先注册");
      return;
    }

    setCurrentUser(user);
    onLogin(user);
  };

  return (
    <section className="auth-panel">
      <div className="section-title">
        <p className="eyebrow">欢迎回来</p>
        <h1>登录饭选助手</h1>
      </div>
      <label className="field">
        <span>用户名 / 邮箱</span>
        <input value={username} onChange={(event) => setUsername(event.target.value)} />
      </label>
      <label className="field">
        <span>密码</span>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="hero-actions">
        <Button icon={<LogIn size={17} />} onClick={submit}>
          登录
        </Button>
        <Button onClick={onRegister} variant="secondary">
          没有账户？去注册
        </Button>
      </div>
    </section>
  );
}
