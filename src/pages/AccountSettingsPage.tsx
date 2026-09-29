import { Save, Upload } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Button } from "../components/Button";
import type { UserAccount } from "../domain/types";
import { updateUser } from "../storage/accountStorage";

type AccountSettingsPageProps = {
  user: UserAccount;
  onSaved: (user: UserAccount) => void;
  onBack: () => void;
};

export function AccountSettingsPage({ user, onSaved, onBack }: AccountSettingsPageProps) {
  const [draftUser, setDraftUser] = useState<UserAccount>({
    ...user,
    avatarType: user.avatarType ?? "default"
  });
  const [message, setMessage] = useState("");
  const initial = draftUser.username.trim().slice(0, 1).toUpperCase() || "U";

  const uploadAvatar = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftUser((current) => ({
          ...current,
          avatarUrl: reader.result as string,
          avatarType: "uploaded"
        }));
        setMessage("头像已读取，点击保存设置后生效。");
      }
    };
    reader.readAsDataURL(file);
  };

  const restoreDefault = () => {
    setDraftUser((current) => ({
      ...current,
      avatarUrl: undefined,
      avatarType: "default"
    }));
    setMessage("已切换为默认头像，点击保存设置后生效。");
  };

  const save = () => {
    updateUser(draftUser);
    setMessage("账号设置已保存。");
    onSaved(draftUser);
  };

  return (
    <section className="account-settings-page">
      <div className="back-row">
        <button className="text-back-button" onClick={onBack} type="button">← 返回</button>
      </div>
      <section className="panel">
        <div className="section-title">
          <p className="eyebrow">本地账号</p>
          <h1>账号设置</h1>
        </div>

        <div className="account-settings-layout">
          <div className="avatar-preview large-preview">
            {draftUser.avatarType === "uploaded" && draftUser.avatarUrl ? (
              <img src={draftUser.avatarUrl} alt={`${draftUser.username} 的头像`} />
            ) : (
              <span>{initial}</span>
            )}
          </div>
          <div>
            <p><strong>用户名：</strong>{draftUser.username}</p>
            <p className="privacy-note">头像只保存在当前浏览器的 LocalStorage 中，不会上传云端。</p>
            <div className="hero-actions">
              <label className="upload-button">
                <Upload size={17} />
                <span>上传头像</span>
                <input accept="image/*" onChange={uploadAvatar} type="file" />
              </label>
              <Button onClick={restoreDefault} variant="secondary">恢复默认头像</Button>
              <Button icon={<Save size={17} />} onClick={save}>保存设置</Button>
            </div>
          </div>
        </div>
        {message && <p className="notice">{message}</p>}
      </section>
    </section>
  );
}
