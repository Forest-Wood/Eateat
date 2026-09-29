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
  const [error, setError] = useState("");

  const submit = () => {
    if (!username.trim()) {
      setError("请给你的口味档案起个名字");
      return;
    }
    if (findUserByUsername(username)) {
      setError("本地已有同名档案，可以返回打开它，或换一个名字");
      return;
    }

    const user: UserAccount = {
      id: crypto.randomUUID(),
      username: username.trim(),
      avatarType: "default",
      createdAt: new Date().toISOString(),
      profileCompleted: false
    };
    saveUser(user);
    setCurrentUser(user);
    onRegistered(user);
  };

  return (
    <form className="auth-panel" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      <div className="section-title">
        <h1>从认识你的<br />口味开始。</h1>
        <p>留下一个昵称，再选一选喜欢的口味。</p>
      </div>
      <label className="field">
        <span>昵称</span>
        <input autoComplete="nickname" maxLength={40} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="比如：小林" />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="hero-actions">
        <Button icon={<UserPlus size={17} />} type="submit">
          建立档案，选择口味
        </Button>
        <Button onClick={onLogin} variant="secondary" type="button">
          返回已有档案
        </Button>
      </div>
      <p className="auth-note">无需密码。档案只保存在当前浏览器，清除浏览器数据会移除它；共用设备的人也可以访问。</p>
    </form>
  );
}
