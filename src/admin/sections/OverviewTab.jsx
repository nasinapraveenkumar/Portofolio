import { useEffect, useState } from "react";
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Circle,
  Code2,
  Eye,
  FileCheck2,
  FileEdit,
  FolderKanban,
  Mail,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Tablet,
  Upload,
} from "lucide-react";
import { adminApi } from "@/services/api";

export const OverviewTab = ({ onNavigate, onOpenPreview }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewViewport, setPreviewViewport] = useState("desktop");
  const [previewNonce, setPreviewNonce] = useState(0);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getDashboard();
      setData(res.data);
    } catch (err) {
      setError(err.message || "Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass rounded-2xl p-6 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-2xl p-6 border border-red-500/30 text-center space-y-3">
        <p className="text-red-300 text-sm">{error}</p>
        <button
          onClick={loadDashboard}
          className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  const counts = data?.counts || {};
  const completion = data?.profileCompletion || { percentage: 0, checks: [] };
  const activities = data?.recentActivities || [];

  const statCards = [
    {
      label: "Total Projects",
      value: counts.totalProjects ?? 0,
      icon: FolderKanban,
      color: "text-primary bg-primary/15",
      tab: "projects",
    },
    {
      label: "Total Skills",
      value: counts.totalSkills ?? 0,
      icon: Code2,
      color: "text-cyan-400 bg-cyan-500/15",
      tab: "skills",
    },
    {
      label: "Experience Entries",
      value: counts.totalExperience ?? 0,
      icon: Briefcase,
      color: "text-highlight bg-highlight/15",
      tab: "experience",
    },
    {
      label: "Messages",
      value: counts.totalMessages ?? 0,
      badge: counts.unreadMessages > 0 ? `${counts.unreadMessages} unread` : null,
      icon: Mail,
      color: "text-emerald-400 bg-emerald-500/15",
      tab: "messages",
    },
    {
      label: "Published Content",
      value: counts.publishedContent ?? 0,
      icon: FileCheck2,
      color: "text-teal-400 bg-teal-500/15",
      tab: "projects",
    },
    {
      label: "Draft Content",
      value: counts.draftContent ?? 0,
      icon: FileEdit,
      color: "text-amber-400 bg-amber-500/15",
      tab: "projects",
    },
  ];

  const checkTabMap = {
    hero: "hero",
    heroImage: "hero",
    about: "about",
    skills: "skills",
    projects: "projects",
    experience: "experience",
    education: "education",
    contact: "contact",
    social: "social-links",
    resume: "resume",
  };

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            className="glass rounded-2xl p-5 border border-border hover:border-primary/40 transition-all text-left flex items-center justify-between group"
          >
            <div>
              <p className="text-xs text-muted-foreground font-medium">
                {card.label}
              </p>
              <div className="flex items-baseline gap-2.5 mt-1.5">
                <span className="text-3xl font-bold">{card.value}</span>
                {card.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[11px] font-medium">
                    {card.badge}
                  </span>
                )}
              </div>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
          </button>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="glass rounded-2xl p-5 border border-border">
        <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("projects")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" /> Add Project
          </button>
          <button
            type="button"
            onClick={() => onNavigate("skills")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass hover:border-primary/40 text-xs font-medium"
          >
            <Code2 className="w-4 h-4 text-primary" /> Manage Skills
          </button>
          <button
            type="button"
            onClick={() => onNavigate("resume")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass hover:border-primary/40 text-xs font-medium"
          >
            <Upload className="w-4 h-4 text-primary" /> Upload Resume
          </button>
          <button
            type="button"
            onClick={() => onNavigate("resume-import")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 text-xs font-medium"
          >
            <Sparkles className="w-4 h-4" /> Auto-Fill from Resume
          </button>
          <button
            type="button"
            onClick={() => onNavigate("messages")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass hover:border-primary/40 text-xs font-medium"
          >
            <Mail className="w-4 h-4 text-primary" /> View Messages
          </button>
          <button
            type="button"
            onClick={() => onNavigate("appearance")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass hover:border-primary/40 text-xs font-medium"
          >
            <Palette className="w-4 h-4 text-primary" /> Customize Theme &amp; Sections
          </button>
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-highlight/15 text-highlight hover:bg-highlight/25 text-xs font-medium"
          >
            <Eye className="w-4 h-4" /> Fullscreen Preview
          </button>
        </div>
      </div>

      {/* Profile Completion + Recent Activities */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Completion */}
        <div className="glass rounded-2xl p-6 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Profile Completion</h3>
              <p className="text-xs text-muted-foreground">
                {completion.completedCount} of {completion.totalChecks} core areas complete
              </p>
            </div>
            <span className="text-2xl font-bold text-primary">
              {completion.percentage}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-surface overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-highlight transition-all duration-500"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-2 pt-1">
            {(completion.checks || []).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(checkTabMap[item.key] || "hero")}
                className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-surface text-left text-xs transition-colors"
              >
                {item.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                )}
                <span className={item.completed ? "text-foreground" : "text-muted-foreground"}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="glass rounded-2xl p-6 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <h3 className="font-semibold">Recent Activities</h3>
            </div>
            <button
              type="button"
              onClick={loadDashboard}
              className="p-1.5 rounded-lg hover:bg-surface text-muted-foreground"
              title="Refresh activities"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent activity yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {activities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-surface/60 text-xs"
                >
                  <div>
                    <span className="font-medium text-foreground">{act.summary}</span>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {act.entityType} · {act.action}
                    </div>
                  </div>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                    {new Date(act.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Embedded Live Website Preview */}
      <div className="glass rounded-2xl border border-border overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-card/60">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Live Website Preview (Drafts Included)</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewViewport("desktop")}
              className={`p-1.5 rounded-lg text-xs ${
                previewViewport === "desktop" ? "bg-primary/20 text-primary" : "text-muted-foreground"
              }`}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport("tablet")}
              className={`p-1.5 rounded-lg text-xs ${
                previewViewport === "tablet" ? "bg-primary/20 text-primary" : "text-muted-foreground"
              }`}
              title="Tablet View"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport("mobile")}
              className={`p-1.5 rounded-lg text-xs ${
                previewViewport === "mobile" ? "bg-primary/20 text-primary" : "text-muted-foreground"
              }`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewNonce((n) => n + 1)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground"
              title="Reload Preview"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="p-4 bg-background/80 flex justify-center">
          <iframe
            key={previewNonce}
            src={`/?preview=true&v=${previewNonce}`}
            title="Live Portfolio Preview"
            className={`h-[520px] rounded-xl border border-border bg-background transition-all duration-300 ${
              previewViewport === "desktop"
                ? "w-full"
                : previewViewport === "tablet"
                ? "w-[768px] max-w-full"
                : "w-[390px] max-w-full"
            }`}
          />
        </div>
      </div>
    </div>
  );
};
