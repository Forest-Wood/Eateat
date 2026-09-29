import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/Button";
import type { UserAccount } from "../domain/types";
import { findUserByUsername, saveUser, setCurrentUser } from "../storage/accountStorage";

type RegisterPageProps = {
  onRegistered: (user: UserAccount) => void;
  onLogin: () => void;
};

export function RegisterPage({ onRegistered, onLogin }: RegisterPageProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!username.trim()) {
      setError("用户名不能为空");
      return;
    }
    if (!password.trim()) {
      setError("密码不能为空");
      return;
    }
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }
    if (findUserByUsername(username)) {
      setError("该用户名已存在，请直接登录");
      return;
    }

    const user: UserAccount = {
      id: crypto.randomUUID(),
      username: username.trim(),
      email: email.trim() || undefined,
      avatarType: "default",
      createdAt: new Date().toISOString(),
      profileCompleted: false
    };
    saveUser(user);
    setCurrentUser(user);
    onRegistered(user);
  };

  return (
    <section className="auth-panel">
      <div className="section-title">
        <p className="eyebrow">新账户</p>
        <h1>注册并初始化口味</h1>
      </div>
      <label className="field">
        <span>用户名</span>
        <input value={username} onChange={(event) => setUsername(event.target.value)} />
      </label>
      <label className="field">
        <span>邮箱（可选）</span>
        <input value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className="field">
        <span>密码</span>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      <label className="field">
        <span>确认密码</span>
        <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="hero-actions">
        <Button icon={<UserPlus size={17} />} onClick={submit}>
          注册并开始口味初始化
        </Button>
        <Button onClick={onLogin} variant="secondary">
          已有账户？去登录
        </Button>
      </div>
    </section>
  );
}
