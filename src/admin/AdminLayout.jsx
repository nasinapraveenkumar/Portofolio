import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Briefcase,
  ChevronDown,
  ChevronLeft,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Palette,
  PhoneCall,
  Search,
  Settings,
  Share2,
  Sparkles,
  Sun,
  Trophy,
  UserCircle,
  Wrench,
  X,
} from "lucide-react";
import { adminApi, authApi } from "@/services/api";
import { useAdminAuth } from "./AdminAuthContext";
import { useToast } from "./components/ToastContext";
import { AdminModal } from "./components/AdminModal";

export const ADMIN_NAV_GROUPS = [
  {
    id: "workspace",
    group: "Portfolio CMS",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "projects", label: "Projects", icon: FolderKanban, countKey: "totalProjects" },
      { id: "skills", label: "Skills", icon: Code2, countKey: "totalSkills" },
      { id: "experience", label: "Experience", icon: Briefcase, countKey: "totalExperience" },
      { id: "education", label: "Education", icon: GraduationCap, countKey: "totalEducation" },
    ],
  },
  {
    id: "profile",
    group: "Profile & Showcase",
    items: [
      { id: "hero", label: "Hero Section", icon: Sparkles },
      { id: "about", label: "About Section", icon: UserCircle },
      { id: "certifications", label: "Certifications", icon: Award, countKey: "totalCertifications" },
      { id: "achievements", label: "Achievements", icon: Trophy, countKey: "totalAchievements" },
      { id: "services", label: "Services", icon: Wrench, countKey: "totalServices" },
      { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote, countKey: "totalTestimonials" },
    ],
  },
  {
    id: "data",
    group: "Data & Inbox",
    items: [
      { id: "messages", label: "Messages", icon: Mail, countKey: "totalMessages" },
      { id: "resume", label: "Resume PDF", icon: FileText },
      { id: "resume-import", label: "Resume Auto-Fill", icon: Sparkles },
      { id: "contact", label: "Contact Info", icon: PhoneCall },
      { id: "social-links", label: "Social Links", icon: Share2, countKey: "totalSocialLinks" },
    ],
  },
  {
    id: "config",
    group: "Configuration",
    items: [
      { id: "seo", label: "SEO & Metadata", icon: Search },
      { id: "appearance", label: "Appearance & Order", icon: Palette },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

const RAIL_SHORTCUTS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "resume-import", label: "Resume Auto-Fill", icon: FileText },
  { id: "hero", label: "Hero & Profile", icon: UserCircle },
  { id: "appearance", label: "Appearance", icon: Settings },
];

export const AdminLayout = ({
  activeTab,
  onTabChange,
  previewOpen,
  onSetPreviewOpen,
  children,
}) => {
  const { admin, logout } = useAdminAuth();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [counts, setCounts] = useState({});
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "" });
  const [changingPwd, setChangingPwd] = useState(false);

  const activeNav = ADMIN_NAV_ITEMS.find((i) => i.id === activeTab);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setCounts(res.data?.counts || {}))
      .catch(() => {});
  }, [activeTab]);

  const toggleGroup = (id) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out of Admin Console");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    setChangingPwd(true);
    try {
      await authApi.changePassword(pwdForm);
      toast.success("Admin password updated successfully");
      setPasswordModalOpen(false);
      setPwdForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.message || "Failed to update password");
    } finally {
      setChangingPwd(false);
    }
  };

  const renderDrawerNav = () => (
    <nav className="flex-1 overflow-y-auto admin-scroll px-3 py-3 space-y-5">
      {ADMIN_NAV_GROUPS.map((section) => {
        const isGroupClosed = Boolean(collapsedGroups[section.id]);
        return (
          <div key={section.id}>
            <button
              type="button"
              onClick={() => toggleGroup(section.id)}
              className="w-full flex items-center justify-between px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--adm-text-subtle)] hover:text-[var(--adm-text-muted)]"
            >
              <span>{section.group}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${
                  isGroupClosed ? "-rotate-90" : ""
                }`}
              />
            </button>

            {!isGroupClosed && (
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = activeTab === item.id;
                  const countVal = item.countKey ? counts[item.countKey] : undefined;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onTabChange(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-all ${
                        active
                          ? "admin-nav-active font-medium"
                          : "text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface)] border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <item.icon
                          className={`w-4 h-4 flex-shrink-0 ${
                            active ? "text-white" : "opacity-70"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {typeof countVal === "number" && (
                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                            active
                              ? "bg-[#31353e] text-white"
                              : "bg-[var(--adm-surface)] text-[var(--adm-text-muted)]"
                          }`}
                        >
                          {countVal}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  const renderAccountFooter = (closeMobile = false) => (
    <div className="p-3 border-t border-[var(--adm-border)] space-y-1">
      <div className="px-2 py-1.5">
        <div className="text-xs font-medium text-[var(--adm-text)] truncate">
          {admin?.name || "Praveen Kumar"}
        </div>
        <div className="text-[11px] text-[var(--adm-text-subtle)] truncate">
          {admin?.email}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (closeMobile) setSidebarOpen(false);
          setPasswordModalOpen(true);
        }}
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface)]"
      >
        <KeyRound className="w-3.5 h-3.5" />
        <span>Change password</span>
      </button>
      <button
        type="button"
        onClick={handleLogout}
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-red-400 hover:bg-[var(--adm-danger-soft)]"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Sign out</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--adm-bg)] text-[var(--adm-text)]">
      {/* Dual-Rail Desktop Sidebar */}
      <div className="hidden lg:flex sticky top-0 h-screen select-none">
        {/* Far-left 54px Icon Rail */}
        <aside className="w-[54px] flex flex-col items-center py-3.5 bg-[var(--adm-rail)] border-r border-[var(--adm-border)] justify-between">
          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => onTabChange("overview")}
              className="w-8 h-8 rounded-lg bg-[var(--adm-surface)] border border-[var(--adm-border-strong)] flex items-center justify-center text-[var(--adm-accent)] hover:brightness-110 transition-all"
              title="NPK Admin Overview"
            >
              <Sun className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center gap-1.5 pt-2">
              {RAIL_SHORTCUTS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    title={item.label}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-[var(--adm-surface-hover)] text-white border border-[var(--adm-border-strong)]"
                        : "text-[var(--adm-text-muted)] hover:text-white hover:bg-[var(--adm-surface)]"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Link
              to="/"
              target="_blank"
              title="Open Public Portfolio"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--adm-text-muted)] hover:text-[var(--adm-accent)] hover:bg-[var(--adm-surface)]"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </aside>

        {/* Inner 228px Navigation Drawer */}
        {!sidebarCollapsed && (
          <aside className="w-[228px] flex flex-col bg-[var(--adm-panel)] border-r border-[var(--adm-border)]">
            <div className="h-14 px-4 border-b border-[var(--adm-border)] flex items-center">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-medium text-[var(--adm-text)] hover:text-[var(--adm-accent)] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Public portfolio</span>
              </Link>
            </div>
            {renderDrawerNav()}
            {renderAccountFooter(false)}
          </aside>
        )}
      </div>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[var(--adm-panel)] border-r border-[var(--adm-border)] h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 border-b border-[var(--adm-border)] flex items-center justify-between">
              <span className="font-display text-sm font-semibold">NPK Console</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-md text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderDrawerNav()}
            {renderAccountFooter(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-[var(--adm-bg)]/95 backdrop-blur-sm border-b border-[var(--adm-border)] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-panel)] text-[var(--adm-text)]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:inline-flex w-7 h-7 rounded-md border border-[var(--adm-border)] bg-[var(--adm-panel)] items-center justify-center text-[var(--adm-text-muted)] hover:text-white"
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronLeft
                className={`w-3.5 h-3.5 transition-transform ${
                  sidebarCollapsed ? "rotate-180" : ""
                }`}
              />
            </button>

            <span className="font-display text-sm sm:text-base font-medium text-[var(--adm-text)] truncate">
              {activeNav?.label || "Overview"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSetPreviewOpen(true)}
              className="admin-btn-secondary"
            >
              <Eye className="w-3.5 h-3.5 text-[var(--adm-accent)]" />
              <span className="hidden sm:inline">Preview drafts</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn-primary"
            >
              <span className="hidden sm:inline">Live site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Fullscreen Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[70] bg-black/80 flex flex-col p-3 sm:p-5">
          <div className="admin-panel flex-1 flex flex-col overflow-hidden">
            <div className="h-12 px-4 border-b border-[var(--adm-border)] bg-[var(--adm-surface)] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium">
                <Eye className="w-4 h-4 text-[var(--adm-accent)]" />
                <span>Portfolio Draft Preview</span>
              </div>
              <button
                type="button"
                onClick={() => onSetPreviewOpen(false)}
                className="p-1.5 rounded-md text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-panel)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <iframe
              src={`/?preview=true&t=${Date.now()}`}
              title="Fullscreen Portfolio Preview"
              className="w-full flex-1 bg-[#0B0D0F]"
            />
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      <AdminModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Admin Password"
        subtitle="Updating your password invalidates all older sessions."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="admin-label">Current Password</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) =>
                setPwdForm({ ...pwdForm, currentPassword: e.target.value })
              }
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">New Password (min 8 characters)</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="admin-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--adm-border)]">
            <button
              type="button"
              onClick={() => setPasswordModalOpen(false)}
              className="admin-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={changingPwd}
              className="admin-btn-primary"
            >
              {changingPwd ? "Updating…" : "Update password"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};
