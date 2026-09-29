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
  const [error, setError] = useState("");

  const submit = () => {
    if (!username.trim()) {
      setError("请输入本地档案的昵称");
      return;
    }

    const user = findUserByUsername(username);
    if (!user) {
      setError("这台设备上没有找到这个档案，可以先建立一个");
      return;
    }

    setCurrentUser(user);
    onLogin(user);
  };

  return (
    <form className="auth-panel" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      <div className="section-title">
        <h1>让下一餐，<br />更懂你的胃口。</h1>
        <p>打开你的本地口味档案，接着选一顿喜欢的饭。</p>
      </div>
      <label className="field">
        <span>昵称或已有邮箱</span>
        <input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="你在这台设备使用的名字" />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="hero-actions">
        <Button icon={<LogIn size={17} />} type="submit">
          打开我的档案
        </Button>
        <Button onClick={onRegister} variant="secondary" type="button">
          建立新档案
        </Button>
      </div>
      <p className="auth-note">档案保存在当前浏览器，不设密码，暂不支持云端同步。共用这台设备的人也可以切换档案。</p>
    </form>
  );
}
