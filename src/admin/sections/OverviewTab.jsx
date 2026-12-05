import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Circle,
  Code2,
  Eye,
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

const Sparkline = ({ points = [4, 7, 5, 11, 9, 13, 10], stroke = "#F5F5F0" }) => {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = max - min || 1;
  const width = 108;
  const height = 38;

  const coords = points.map((p, idx) => {
    const x = (idx / Math.max(points.length - 1, 1)) * width;
    const y = height - ((p - min) / span) * (height - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const pathD = coords.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt}`;
    const [px, py] = coords[i - 1].split(",").map(Number);
    const [cx, cy] = pt.split(",").map(Number);
    const mx = ((px + cx) / 2).toFixed(1);
    return `${acc} C ${mx},${py} ${mx},${cy} ${cx},${cy}`;
  }, "");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <path d={pathD} fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
};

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

  const counts = data?.counts || {};
  const completion = data?.profileCompletion || { percentage: 0, checks: [] };
  const activities = data?.recentActivities || [];

  // Build real portfolio distribution points for the area chart
  const chartSeries = useMemo(() => {
    const raw = [
      { label: "Skills", value: counts.totalSkills ?? 0 },
      { label: "Projects", value: counts.totalProjects ?? 0 },
      { label: "Experience", value: counts.totalExperience ?? 0 },
      { label: "Education", value: counts.totalEducation ?? 0 },
      { label: "Certs", value: counts.totalCertifications ?? 0 },
      { label: "Awards", value: counts.totalAchievements ?? 0 },
      { label: "Services", value: counts.totalServices ?? 0 },
      { label: "Reviews", value: counts.totalTestimonials ?? 0 },
      { label: "Inbox", value: counts.totalMessages ?? 0 },
    ];
    return raw;
  }, [counts]);

  const areaChart = useMemo(() => {
    const W = 680;
    const H = 180;
    const maxVal = Math.max(...chartSeries.map((s) => s.value), 5);
    const pts = chartSeries.map((s, idx) => {
      const x = (idx / Math.max(chartSeries.length - 1, 1)) * W;
      const y = H - (s.value / maxVal) * (H - 28) - 12;
      return { x, y, ...s };
    });

    const linePath = pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      const prev = pts[i - 1];
      const mx = ((prev.x + pt.x) / 2).toFixed(1);
      return `${acc} C ${mx},${prev.y.toFixed(1)} ${mx},${pt.y.toFixed(1)} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }, "");

    const areaPath = `${linePath} L ${W},${H} L 0,${H} Z`;
    return { W, H, pts, linePath, areaPath };
  }, [chartSeries]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="admin-panel h-28 animate-pulse" />
          ))}
        </div>
        <div className="admin-panel h-64 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-panel p-8 text-center space-y-3">
        <p className="text-red-300 text-sm">{error}</p>
        <button onClick={loadDashboard} className="admin-btn-primary">
          Retry
        </button>
      </div>
    );
  }

  const metricCards = [
    {
      label: "Projects",
      value: counts.totalProjects ?? 0,
      meta: `${counts.publishedContent ?? 0} published`,
      icon: FolderKanban,
      tab: "projects",
      points: [2, 3, 2, 5, 4, 6, Math.max(2, counts.totalProjects ?? 2)],
    },
    {
      label: "Skills",
      value: counts.totalSkills ?? 0,
      meta: `${counts.draftContent ?? 0} drafts`,
      icon: Code2,
      tab: "skills",
      points: [6, 9, 8, 13, 12, 16, Math.max(4, counts.totalSkills ?? 8)],
    },
    {
      label: "Inbox Messages",
      value: counts.totalMessages ?? 0,
      meta: counts.unreadMessages > 0 ? `${counts.unreadMessages} unread` : "All read",
      highlight: counts.unreadMessages > 0,
      icon: Mail,
      tab: "messages",
      points: [1, 4, 2, 5, 3, 6, Math.max(2, counts.totalMessages ?? 3)],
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
      {/* Top Sparkline KPI Cards (Image 2 style) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metricCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            className="admin-panel p-5 text-left hover:border-[var(--adm-border-strong)] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--adm-text)]">
                <span className="w-7 h-7 rounded-md bg-[var(--adm-surface)] border border-[var(--adm-border)] flex items-center justify-center">
                  <card.icon className="w-3.5 h-3.5 text-[var(--adm-text-muted)]" />
                </span>
                <span>{card.label}</span>
              </div>

              <span
                className={`font-mono text-[11px] flex items-center gap-1 ${
                  card.highlight ? "text-[var(--adm-accent)]" : "text-[var(--adm-text-muted)]"
                }`}
              >
                <ArrowUpRight className="w-3 h-3" />
                {card.meta}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <Sparkline
                points={card.points}
                stroke={card.highlight ? "#C6FF4D" : "#F5F5F0"}
              />
              <span className="font-display text-3xl font-semibold tabular-nums text-white leading-none">
                {card.value}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Portfolio Content Distribution Chart ("Revenue over time" style) */}
      <div className="admin-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-medium text-white">
              Portfolio content distribution
            </h2>
            <p className="text-xs text-[var(--adm-text-muted)]">
              Live database counts across all portfolio sections ({counts.publishedContent ?? 0} published · {counts.draftContent ?? 0} drafts)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="admin-btn-primary text-xs py-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> New project
            </button>
            <button
              type="button"
              onClick={() => onNavigate("resume-import")}
              className="admin-btn-secondary text-xs py-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--adm-accent)]" /> Auto-fill resume
            </button>
          </div>
        </div>

        <div className="relative pt-2">
          <svg
            viewBox={`0 0 ${areaChart.W} ${areaChart.H}`}
            className="w-full h-44 overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="admChartFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5F5F0" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#F5F5F0" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Subtle Gridlines */}
            {[0.25, 0.5, 0.75, 1].map((r, i) => (
              <line
                key={i}
                x1="0"
                y1={areaChart.H * r}
                x2={areaChart.W}
                y2={areaChart.H * r}
                stroke="#1B1E24"
                strokeWidth="1"
              />
            ))}
            {areaChart.pts.map((pt, i) => (
              <line
                key={i}
                x1={pt.x}
                y1="0"
                x2={pt.x}
                y2={areaChart.H}
                stroke="#1B1E24"
                strokeWidth="1"
              />
            ))}

            {/* Secondary dotted baseline curve */}
            <path
              d={`M 0,${areaChart.H * 0.65} Q ${areaChart.W * 0.35},${areaChart.H * 0.25} ${areaChart.W * 0.68},${areaChart.H * 0.55} T ${areaChart.W},${areaChart.H * 0.35}`}
              fill="none"
              stroke="#3A404B"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />

            {/* Primary Area & Curve */}
            <path d={areaChart.areaPath} fill="url(#admChartFill)" />
            <path
              d={areaChart.linePath}
              fill="none"
              stroke="#F5F5F0"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Data Points */}
            {areaChart.pts.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r="3"
                fill="#0B0D0F"
                stroke={pt.value > 0 ? "#C6FF4D" : "#525866"}
                strokeWidth="1.75"
              />
            ))}
          </svg>

          <div className="grid grid-cols-9 gap-1 pt-2 border-t border-[var(--adm-border)]">
            {chartSeries.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-mono text-[10px] text-[var(--adm-text-muted)] truncate">
                  {s.label}
                </div>
                <div className="font-mono text-[11px] font-medium text-white tabular-nums">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Shortcuts Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--adm-text-subtle)] mr-1">
          Quick jump:
        </span>
        <button
          type="button"
          onClick={() => onNavigate("experience")}
          className="admin-btn-secondary text-xs py-1.5"
        >
          <Briefcase className="w-3.5 h-3.5" /> Experience ({counts.totalExperience ?? 0})
        </button>
        <button
          type="button"
          onClick={() => onNavigate("resume")}
          className="admin-btn-secondary text-xs py-1.5"
        >
          <Upload className="w-3.5 h-3.5" /> Resume PDF
        </button>
        <button
          type="button"
          onClick={() => onNavigate("appearance")}
          className="admin-btn-secondary text-xs py-1.5"
        >
          <Palette className="w-3.5 h-3.5" /> Theme &amp; Section Order
        </button>
        <button
          type="button"
          onClick={onOpenPreview}
          className="admin-btn-secondary text-xs py-1.5"
        >
          <Eye className="w-3.5 h-3.5 text-[var(--adm-accent)]" /> Fullscreen Preview
        </button>
      </div>

      {/* Bottom Split: Live Preview Frame + Profile Readiness & Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="admin-panel overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--adm-border)] bg-[var(--adm-surface)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--adm-accent)]" />
              <span className="text-xs font-medium text-[var(--adm-text)]">
                Live Preview (Drafts Visible)
              </span>
            </div>

            <div className="flex items-center gap-1">
              <div className="inline-flex rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] p-0.5">
                {[
                  { id: "desktop", icon: Monitor, title: "Desktop" },
                  { id: "tablet", icon: Tablet, title: "Tablet" },
                  { id: "mobile", icon: Smartphone, title: "Mobile" },
                ].map((vp) => (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => setPreviewViewport(vp.id)}
                    title={vp.title}
                    className={`p-1.5 rounded ${
                      previewViewport === vp.id
                        ? "bg-[var(--adm-surface-hover)] text-[var(--adm-accent)]"
                        : "text-[var(--adm-text-muted)] hover:text-white"
                    }`}
                  >
                    <vp.icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPreviewNonce((n) => n + 1)}
                className="p-1.5 rounded-md text-[var(--adm-text-muted)] hover:text-white hover:bg-[var(--adm-surface-hover)]"
                title="Reload preview"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3 bg-[var(--adm-bg)] flex justify-center">
            <iframe
              key={previewNonce}
              src={`/?preview=true&v=${previewNonce}`}
              title="Live Portfolio Preview"
              className={`h-[500px] rounded border border-[var(--adm-border)] bg-[#0B0D0F] transition-all duration-200 ${
                previewViewport === "desktop"
                  ? "w-full"
                  : previewViewport === "tablet"
                  ? "w-[768px] max-w-full"
                  : "w-[390px] max-w-full"
              }`}
            />
          </div>
        </div>

        <div className="space-y-5">
          {/* Profile Readiness */}
          <div className="admin-panel p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-white">Profile Readiness</h3>
                <p className="text-[11px] text-[var(--adm-text-muted)]">
                  {completion.completedCount} of {completion.totalChecks} items completed
                </p>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-[var(--adm-accent)]">
                {completion.percentage}%
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[var(--adm-surface)] overflow-hidden">
              <div
                className="h-full bg-[var(--adm-accent)] transition-all duration-300"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>

            <div className="divide-y divide-[var(--adm-border)]">
              {(completion.checks || []).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(checkTabMap[item.key] || "hero")}
                  className="w-full flex items-center gap-2.5 py-2 text-left text-xs hover:bg-[var(--adm-surface)] px-1.5 rounded transition-colors"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--adm-accent)] flex-shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-[var(--adm-text-subtle)] flex-shrink-0" />
                  )}
                  <span
                    className={
                      item.completed
                        ? "text-[var(--adm-text)]"
                        : "text-[var(--adm-text-muted)]"
                    }
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Activity Log */}
          <div className="admin-panel overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--adm-border)] flex items-center justify-between">
              <h3 className="text-sm font-medium text-white">Event Log</h3>
              <button
                type="button"
                onClick={loadDashboard}
                className="p-1 rounded text-[var(--adm-text-muted)] hover:text-white"
                title="Refresh activity"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {activities.length === 0 ? (
              <p className="p-4 text-xs text-[var(--adm-text-muted)]">
                No recent events recorded.
              </p>
            ) : (
              <div className="divide-y divide-[var(--adm-border)] max-h-64 overflow-y-auto admin-scroll">
                {activities.map((act) => (
                  <div key={act._id} className="px-4 py-2.5 space-y-0.5">
                    <div className="text-xs text-[var(--adm-text)] leading-snug">
                      {act.summary}
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[var(--adm-text-subtle)]">
                      <span>
                        {act.entityType} · {act.action}
                      </span>
                      <span>{new Date(act.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
