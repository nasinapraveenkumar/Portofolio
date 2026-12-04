import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  Globe,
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
  Share2,
  Sparkles,
  Trophy,
  UserCircle,
  Wrench,
  X,
} from "lucide-react";
import { authApi } from "@/services/api";
import { useAdminAuth } from "./AdminAuthContext";
import { useToast } from "./components/ToastContext";
import { AdminModal } from "./components/AdminModal";

export const ADMIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "hero", label: "Hero Section", icon: Sparkles },
  { id: "about", label: "About Section", icon: UserCircle },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "achievements", label: "Achievements", icon: Trophy },
  { id: "services", label: "Services", icon: Wrench },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "social-links", label: "Social Media", icon: Share2 },
  { id: "contact", label: "Contact Info", icon: PhoneCall },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "resume", label: "Resume PDF", icon: FileText },
  { id: "resume-import", label: "Resume Auto-Fill", icon: Sparkles },
  { id: "seo", label: "SEO Settings", icon: Search },
  { id: "appearance", label: "Appearance & Order", icon: Palette },
];

export const AdminLayout = ({ activeTab, onTabChange, previewOpen, onSetPreviewOpen, children }) => {
  const { admin, logout } = useAdminAuth();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "" });
  const [changingPwd, setChangingPwd] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out of Admin Dashboard");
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

  const renderSidebarLinks = () => (
    <nav className="space-y-1 p-3 flex-1 overflow-y-auto">
      {ADMIN_NAV_ITEMS.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onTabChange(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-surface"
            }`}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card/70 sticky top-0 h-screen">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <span className="text-xl font-bold tracking-tight">
              NPK<span className="text-primary">.</span>
            </span>
            <p className="text-[11px] text-muted-foreground">Portfolio CMS Admin</p>
          </div>
          <Link
            to="/"
            target="_blank"
            className="p-2 rounded-xl glass hover:text-primary"
            title="Open Public Portfolio"
          >
            <Globe className="w-4 h-4" />
          </Link>
        </div>

        {renderSidebarLinks()}

        <div className="p-3 border-t border-border space-y-1.5">
          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-surface"
          >
            <KeyRound className="w-4 h-4" /> Change Password
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 bg-card border-r border-border h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <span className="text-xl font-bold">
                NPK<span className="text-primary">.</span> Admin
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-xl hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarLinks()}
            <div className="p-3 border-t border-border space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setPasswordModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs text-muted-foreground hover:bg-surface"
              >
                <KeyRound className="w-4 h-4" /> Change Password
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 glass-strong border-b border-border px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl glass"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-semibold text-sm sm:text-base">
                {ADMIN_NAV_ITEMS.find((i) => i.id === activeTab)?.label || "Dashboard"}
              </h1>
              <p className="text-[11px] text-muted-foreground hidden sm:block">
                Signed in as {admin?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSetPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass hover:border-primary/40 text-xs font-medium"
            >
              <Eye className="w-4 h-4 text-primary" />
              <span className="hidden sm:inline">Preview Drafts</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 text-xs font-medium"
            >
              <span className="hidden sm:inline">Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Fullscreen Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex flex-col p-3 sm:p-6">
          <div className="glass-strong rounded-2xl border border-border flex-1 flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Eye className="w-4 h-4 text-primary" />
                Portfolio Live Preview (Includes Drafts)
              </div>
              <button
                type="button"
                onClick={() => onSetPreviewOpen(false)}
                className="p-2 rounded-full hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe
              src={`/?preview=true&t=${Date.now()}`}
              title="Fullscreen Portfolio Preview"
              className="w-full flex-1 bg-background"
            />
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      <AdminModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Admin Password"
        subtitle="Updating your password invalidates older sessions."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Current Password</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) =>
                setPwdForm({ ...pwdForm, currentPassword: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPasswordModalOpen(false)}
              className="px-4 py-2 rounded-xl glass text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={changingPwd}
              className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
            >
              {changingPwd ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};
