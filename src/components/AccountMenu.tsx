import { ChevronDown, Database, History, LogOut, Settings, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { UserAccount } from "../domain/types";

type AccountMenuProps = {
  user: UserAccount;
  onAccountSettings: () => void;
  onEditProfile: () => void;
  onOpenHistory: () => void;
  onOpenDataImport: () => void;
  onOpenPrivacy: () => void;
  onLogout: () => void;
};

export function AccountMenu({
  user,
  onAccountSettings,
  onEditProfile,
  onOpenHistory,
  onOpenDataImport,
  onOpenPrivacy,
  onLogout
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const initial = user.username.trim().slice(0, 1).toUpperCase() || "U";

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);

  const runAction = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <div className="account-menu-wrapper" ref={wrapperRef}>
      <button className="account-menu-trigger" onClick={() => setOpen((current) => !current)} type="button">
        <Avatar user={user} initial={initial} />
        <span className="account-name">{user.username}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="account-dropdown">
          <div className="account-dropdown-header">
            <Avatar user={user} initial={initial} large />
            <div>
              <strong>{user.username}</strong>
              <p>账号状态：本地账号</p>
            </div>
          </div>
          <button className="account-dropdown-item" onClick={() => runAction(onAccountSettings)} type="button">
            <Settings size={16} />
            <span>账号设置</span>
          </button>
          <button className="account-dropdown-item" onClick={() => runAction(onEditProfile)} type="button">
            <SlidersHorizontal size={16} />
            <span>修改口味设定</span>
          </button>
          <button className="account-dropdown-item" onClick={() => runAction(onOpenHistory)} type="button">
            <History size={16} />
            <span>历史选择</span>
          </button>
          <button className="account-dropdown-item" onClick={() => runAction(onOpenDataImport)} type="button">
            <Database size={16} />
            <span>数据导入</span>
          </button>
          <button className="account-dropdown-item" onClick={() => runAction(onOpenPrivacy)} type="button">
            <ShieldCheck size={16} />
            <span>隐私与数据</span>
          </button>
          <button className="account-dropdown-item danger-item" onClick={() => runAction(onLogout)} type="button">
            <LogOut size={16} />
            <span>退出登录</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Avatar({ user, initial, large = false }: { user: UserAccount; initial: string; large?: boolean }) {
  const className = large ? "account-avatar large" : "account-avatar";
  if (user.avatarType === "uploaded" && user.avatarUrl) {
    return (
      <span className={className}>
        <img src={user.avatarUrl} alt={`${user.username} 的头像`} />
      </span>
    );
  }
  return <span className={className}>{initial}</span>;
}
