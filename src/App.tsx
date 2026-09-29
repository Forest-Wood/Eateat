import { useMemo, useState } from "react";
import { Layout } from "./components/Layout";
import type {
  AppPage,
  AppetiteDetail,
  MealChoiceHistory,
  MealScenario,
  MoodState,
  RankedCandidate,
  RejectionContext,
  UserAccount,
  UserProfile,
  UserTasteProfile
} from "./domain/types";
import { defaultUserProfile } from "./domain/userProfile";
import { HomePage } from "./pages/HomePage";
import { AccountSettingsPage } from "./pages/AccountSettingsPage";
import { ChoiceHistoryPage } from "./pages/ChoiceHistoryPage";
import { DataImportPage } from "./pages/DataImportPage";
import { LoginPage } from "./pages/LoginPage";
import { MoodPage } from "./pages/MoodPage";
import { PostMealFeedbackPage } from "./pages/PostMealFeedbackPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { RecommendationPage } from "./pages/RecommendationPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ScenarioPage } from "./pages/ScenarioPage";
import { TasteOnboardingPage } from "./pages/TasteOnboardingPage";
import { clearCurrentUser, getCurrentUser, getUserProfile, getUsers, setCurrentUser } from "./storage/accountStorage";
import { getChoiceHistory, saveChoiceHistoryRecord } from "./storage/choiceHistoryStorage";
import { getImportedOrders } from "./integrations/importedOrderStorage";
import { buildRecommendationHistory } from "./services/recommendationHistory";

function getInitialPage(user: UserAccount | null): AppPage {
  if (!user) return "login";
  const storedUser = getUsers().find((item) => item.id === user.id);
  if (!storedUser) return "login";
  const profile = getUserProfile(storedUser.id);
  return storedUser.profileCompleted && profile ? "home" : "tasteOnboarding";
}

function getPageAfterLogin(user: UserAccount): AppPage {
  const profile = getUserProfile(user.id);
  return user.profileCompleted && profile ? "home" : "tasteOnboarding";
}

const emptyRejectionContext: RejectionContext = {
  excludedCandidateIds: [],
  rejectedShopNames: [],
  rejectionReasons: [],
  refreshCount: 0
};

export default function App() {
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(() => {
    const user = getCurrentUser();
    if (!user) return null;
    const storedUser = getUsers().find((item) => item.id === user.id) ?? null;
    if (storedUser) setCurrentUser(storedUser);
    return storedUser;
  });
  const [page, setPage] = useState<AppPage>(() => getInitialPage(getCurrentUser()));
  const [scenario, setScenario] = useState<MealScenario>("delivery");
  const [mood, setMood] = useState<MoodState | undefined>();
  const [appetiteDetail, setAppetiteDetail] = useState<AppetiteDetail | undefined>();
  const [feedbackRecord, setFeedbackRecord] = useState<MealChoiceHistory | null>(null);
  const [newChoiceId, setNewChoiceId] = useState<string | null>(null);
  const [tasteMode, setTasteMode] = useState<"create" | "edit">("create");
  const [returnPage, setReturnPage] = useState<AppPage | null>(null);
  const [rejectionContext, setRejectionContext] = useState<RejectionContext>(emptyRejectionContext);

  const tasteProfile = useMemo(
    () => (currentUser ? getUserProfile(currentUser.id) : null),
    [currentUser, page]
  );
  const recommendationProfile = useMemo(() => buildRecommendationProfile(tasteProfile), [tasteProfile]);
  const allowReadHistory = tasteProfile?.privacySettings.allowReadOrders ?? false;
  const recommendationHistory = useMemo(() => buildRecommendationHistory({
    userId: currentUser?.id ?? "",
    allowReadHistory,
    importedOrders: currentUser && allowReadHistory ? getImportedOrders(currentUser.id) : [],
    choiceHistory: currentUser && allowReadHistory ? getChoiceHistory(currentUser.id) : []
  }), [currentUser, page, allowReadHistory]);

  const goHome = () => {
    setNewChoiceId(null);
    setReturnPage(null);
    setPage(currentUser?.profileCompleted ? "home" : "login");
  };
  const logout = () => {
    clearCurrentUser();
    setCurrentUserState(null);
    setFeedbackRecord(null);
    setNewChoiceId(null);
    setReturnPage(null);
    setRejectionContext(emptyRejectionContext);
    setPage("login");
  };
  const openFromAccountMenu = (targetPage: AppPage) => {
    setReturnPage(page);
    setPage(targetPage);
  };
  const returnFromAccountSubPage = () => {
    setPage(returnPage ?? "home");
    setReturnPage(null);
  };
  const confirmMeal = (candidate: RankedCandidate) => {
    if (!currentUser || !mood) return;
    const historyRecord: MealChoiceHistory = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      candidateId: candidate.id,
      shopName: candidate.shopName,
      dishName: candidate.dishName,
      price: candidate.price,
      scenario,
      mood,
      selectedAt: new Date().toISOString(),
      imageUrl: candidate.imageUrl,
      stapleType: candidate.stapleType,
      tasteTags: candidate.tasteTags,
      feedbackRating: "noFeedback"
    };
    saveChoiceHistoryRecord(historyRecord);
    setNewChoiceId(historyRecord.id);
    setReturnPage("recommendation");
    setPage("choiceHistory");
  };

  return (
    <Layout
      onAccountSettings={() => openFromAccountMenu("accountSettings")}
      onEditProfile={() => {
        setTasteMode("edit");
        openFromAccountMenu("tasteOnboarding");
      }}
      onHome={goHome}
      onLogout={logout}
      onOpenDataImport={() => openFromAccountMenu(currentUser ? "dataImport" : "login")}
      onOpenHistory={() => openFromAccountMenu(currentUser ? "choiceHistory" : "login")}
      onPrivacy={() => openFromAccountMenu(currentUser ? "privacy" : "login")}
      user={currentUser}
    >
      {page === "login" && (
        <LoginPage
          onLogin={(user) => {
            setCurrentUserState(user);
            setTasteMode("create");
            setPage(getPageAfterLogin(user));
          }}
          onRegister={() => setPage("register")}
        />
      )}
      {page === "register" && (
        <RegisterPage
          onLogin={() => setPage("login")}
          onRegistered={(user) => {
            setCurrentUserState(user);
            setTasteMode("create");
            setPage("tasteOnboarding");
          }}
        />
      )}
      {page === "tasteOnboarding" && currentUser && (
        <TasteOnboardingPage
          currentProfile={tasteProfile}
          mode={tasteMode}
          onCancel={tasteMode === "edit" ? returnFromAccountSubPage : goHome}
          user={currentUser}
          onComplete={(user) => {
            setCurrentUserState(user);
            setTasteMode("create");
            if (tasteMode === "edit") returnFromAccountSubPage();
            else setPage("home");
          }}
        />
      )}
      {page === "accountSettings" && currentUser && (
        <AccountSettingsPage
          onBack={returnFromAccountSubPage}
          onSaved={(user) => setCurrentUserState(user)}
          user={currentUser}
        />
      )}
      {page === "home" && currentUser && (
        <HomePage
          onHistory={() => setPage("choiceHistory")}
          onStart={() => setPage("scenario")}
          user={currentUser}
        />
      )}
      {page === "choiceHistory" && currentUser && (
        <ChoiceHistoryPage
          onBackHome={returnPage ? returnFromAccountSubPage : goHome}
          userId={currentUser.id}
          newChoiceId={newChoiceId}
          onFeedback={(record) => {
            setFeedbackRecord(record);
            setNewChoiceId(null);
            setPage("postMealFeedback");
          }}
        />
      )}
      {page === "dataImport" && currentUser && (
        <DataImportPage onBack={returnPage ? returnFromAccountSubPage : goHome} user={currentUser} />
      )}
      {page === "scenario" && (
        <ScenarioPage
          onSelect={(nextScenario) => {
            setScenario(nextScenario);
            setRejectionContext(emptyRejectionContext);
            setPage("mood");
          }}
          onBack={goHome}
        />
      )}
      {page === "mood" && (
        <MoodPage
          appetiteDetail={appetiteDetail}
          mood={mood}
          onAppetiteDetail={setAppetiteDetail}
          onMood={(nextMood) => {
            setMood(nextMood);
            setRejectionContext(emptyRejectionContext);
            if (nextMood !== "lowAppetite") setAppetiteDetail(undefined);
          }}
          onBack={() => setPage("scenario")}
          onNext={() => setPage("recommendation")}
        />
      )}
      {page === "recommendation" && mood && (
        <RecommendationPage
          allowReadOrders={allowReadHistory}
          appetiteDetail={appetiteDetail}
          mood={mood}
          onBack={() => setPage("mood")}
          onConfirmMeal={confirmMeal}
          onHome={goHome}
          onRejectionContextChange={setRejectionContext}
          onReselectMood={() => {
            setRejectionContext(emptyRejectionContext);
            setPage("mood");
          }}
          profile={recommendationProfile}
          importedOrderCount={recommendationHistory.importedOrderCount}
          feedbackCount={recommendationHistory.feedbackCount}
          recentOrders={recommendationHistory.orders}
          rejectionContext={rejectionContext}
          scenario={scenario}
        />
      )}
      {page === "postMealFeedback" && currentUser && feedbackRecord && (
        <PostMealFeedbackPage
          key={feedbackRecord.id}
          record={feedbackRecord}
          onBack={() => setPage("choiceHistory")}
          onHome={goHome}
          onViewHistory={() => setPage("choiceHistory")}
          user={currentUser}
        />
      )}
      {page === "privacy" && <PrivacyPage onBack={returnPage ? returnFromAccountSubPage : undefined} user={currentUser ?? undefined} />}
    </Layout>
  );
}

function buildRecommendationProfile(profile: UserTasteProfile | null): UserProfile {
  if (!profile) return defaultUserProfile;
  return {
    ...defaultUserProfile,
    id: profile.userId,
    budgetMin: profile.budgetMin,
    budgetMax: profile.budgetMax,
    budgetDescription: `${profile.budgetMin}-${profile.budgetMax} 元`,
    spiceTolerance: profile.spiceTolerance,
    bannedFoodNames: profile.bannedFoodNames,
    bannedKeywords: profile.bannedKeywords,
    preferredStapleRanking: profile.preferredStapleRanking,
    preferredTasteTags: profile.preferredTasteTags,
    privacy: {
      readOnly: true,
      requireConfirmBeforeRead: profile.privacySettings.requireConfirmBeforeRead,
      requireReviewBeforeUpload: profile.privacySettings.requireReviewBeforeUpload,
      keepLocalUploadLog: profile.privacySettings.keepLocalUploadLog
    }
  };
}
