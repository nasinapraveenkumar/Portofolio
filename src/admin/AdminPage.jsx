import { useState } from "react";
import "./admin.css";
import { AdminAuthProvider, useAdminAuth } from "./AdminAuthContext";
import { ToastProvider } from "./components/ToastContext";
import { AdminLoginPage } from "./AdminLoginPage";
import { AdminLayout } from "./AdminLayout";
import { OverviewTab } from "./sections/OverviewTab";
import { HeroManager } from "./sections/HeroManager";
import { AboutManager } from "./sections/AboutManager";
import { CollectionManager } from "./sections/CollectionManager";
import { ContactInfoManager } from "./sections/ContactInfoManager";
import { MessagesManager } from "./sections/MessagesManager";
import { ResumeManager } from "./sections/ResumeManager";
import { ResumeImportManager } from "./sections/ResumeImportManager";
import { SeoManager } from "./sections/SeoManager";
import { AppearanceManager } from "./sections/AppearanceManager";

const COLLECTION_RESOURCES = new Set([
  "skills",
  "projects",
  "experience",
  "education",
  "certifications",
  "achievements",
  "services",
  "testimonials",
  "social-links",
]);

const AdminWorkspace = () => {
  const { admin, loading } = useAdminAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) {
    return (
      <div className="admin-shell min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="w-6 h-6 rounded-full border-2 border-[var(--adm-accent)] border-t-transparent animate-spin" />
        <p className="text-xs text-[var(--adm-text-muted)]">Verifying session…</p>
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginPage />;
  }

  const renderContent = () => {
    if (activeTab === "overview") {
      return (
        <OverviewTab
          onNavigate={(tab) => setActiveTab(tab)}
          onOpenPreview={() => setPreviewOpen(true)}
        />
      );
    }
    if (activeTab === "hero") return <HeroManager />;
    if (activeTab === "about") return <AboutManager />;
    if (activeTab === "contact") return <ContactInfoManager />;
    if (activeTab === "messages") return <MessagesManager />;
    if (activeTab === "resume") return <ResumeManager />;
    if (activeTab === "resume-import") {
      return <ResumeImportManager onNavigate={(tab) => setActiveTab(tab)} />;
    }
    if (activeTab === "seo") return <SeoManager />;
    if (activeTab === "appearance") return <AppearanceManager />;
    if (COLLECTION_RESOURCES.has(activeTab)) {
      return <CollectionManager resource={activeTab} />;
    }
    return (
      <OverviewTab
        onNavigate={(tab) => setActiveTab(tab)}
        onOpenPreview={() => setPreviewOpen(true)}
      />
    );
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      previewOpen={previewOpen}
      onSetPreviewOpen={setPreviewOpen}
    >
      {renderContent()}
    </AdminLayout>
  );
};

export const AdminPage = () => {
  return (
    <div className="admin-shell min-h-screen">
      <ToastProvider>
        <AdminAuthProvider>
          <AdminWorkspace />
        </AdminAuthProvider>
      </ToastProvider>
    </div>
  );
};
