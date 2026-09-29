import type { ReactNode } from "react";
import type { UserAccount } from "../domain/types";
import { AccountMenu } from "./AccountMenu";

type LayoutProps = {
  children: ReactNode;
  onHome?: () => void;
  onPrivacy?: () => void;
  onLogout?: () => void;
  onAccountSettings?: () => void;
  onEditProfile?: () => void;
  onOpenHistory?: () => void;
  onOpenDataImport?: () => void;
  user?: UserAccount | null;
};

export function Layout({
  children,
  onHome,
  onPrivacy,
  onLogout,
  onAccountSettings,
  onEditProfile,
  onOpenHistory,
  onOpenDataImport,
  user
}: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={onHome} type="button">
          Eateat <small>饭选助手</small>
        </button>
        {user && onAccountSettings && onEditProfile && onOpenHistory && onOpenDataImport && onPrivacy && onLogout && (
          <AccountMenu
            onAccountSettings={onAccountSettings}
            onEditProfile={onEditProfile}
            onLogout={onLogout}
            onOpenDataImport={onOpenDataImport}
            onOpenHistory={onOpenHistory}
            onOpenPrivacy={onPrivacy}
            user={user}
          />
        )}
      </header>
      <main className="page-wrap">{children}</main>
    </div>
  );
}
