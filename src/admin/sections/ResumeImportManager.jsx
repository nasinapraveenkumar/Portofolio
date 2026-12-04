import { useRef, useState } from "react";
import {
  CheckCircle2,
  FileSearch,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { TagInput } from "../components/TagInput";

export const ResumeImportManager = ({ onNavigate }) => {
  const toast = useToast();
  const fileRef = useRef(null);

  const [inputMode, setInputMode] = useState("file"); // 'file' | 'text'
  const [selectedFile, setSelectedFile] = useState(null);
  const [rawText, setRawText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [applying, setApplying] = useState(false);

  const [parsedData, setParsedData] = useState(null);
  const [showRawPreview, setShowRawPreview] = useState(false);

  const [applySections, setApplySections] = useState({
    profile: true,
    "social-links": true,
    skills: true,
    projects: true,
    experience: true,
    education: true,
    certifications: true,
    achievements: true,
  });

  const [importModes, setImportModes] = useState({
    "social-links": "merge",
    skills: "merge",
    projects: "merge",
    experience: "merge",
    education: "merge",
    certifications: "merge",
    achievements: "merge",
  });

  const [setAsActiveResume, setSetAsActiveResume] = useState(true);
  const [appliedResult, setAppliedResult] = useState(null);

  const handleParse = async (fileOverride = null) => {
    const fileToParse = fileOverride || selectedFile;
    if (inputMode === "file" && !fileToParse) {
      toast.error("Please select a PDF or TXT resume file first.");
      return;
    }
    if (inputMode === "text" && rawText.trim().length < 20) {
      toast.error("Please paste your resume text (at least 20 characters).");
      return;
    }

    setParsing(true);
    setAppliedResult(null);
    try {
      const res =
        inputMode === "file"
          ? await adminApi.parseResumeFile(fileToParse)
          : await adminApi.parseResumeText(rawText);

      const d = res.data;
      setParsedData(d);
      setApplySections({
        profile: Boolean(d.profile?.fullName || d.profile?.email || d.profile?.shortIntroduction),
        "social-links": (d.socialLinks?.length || 0) > 0,
        skills: (d.skills?.length || 0) > 0,
        projects: (d.projects?.length || 0) > 0,
        experience: (d.experience?.length || 0) > 0,
        education: (d.education?.length || 0) > 0,
        certifications: (d.certifications?.length || 0) > 0,
        achievements: (d.achievements?.length || 0) > 0,
      });
      setSetAsActiveResume(Boolean(d.uploadedFileMeta?.fileUrl));
      toast.success("Resume detected! Review and edit the extracted fields below.");
    } catch (err) {
      toast.error(err.message || "Failed to parse resume");
    } finally {
      setParsing(false);
    }
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    handleParse(file);
    e.target.value = "";
  };

  const handleApply = async () => {
    if (!parsedData) return;
    setApplying(true);
    try {
      const res = await adminApi.applyResumeImport({
        applySections,
        importModes,
        profile: parsedData.profile,
        socialLinks: parsedData.socialLinks,
        skills: parsedData.skills,
        projects: parsedData.projects,
        experience: parsedData.experience,
        education: parsedData.education,
        certifications: parsedData.certifications,
        achievements: parsedData.achievements,
        setAsActiveResume,
        uploadedFileMeta: parsedData.uploadedFileMeta,
      });
      setAppliedResult(res.data);
      toast.success("Reviewed resume data imported into your portfolio!");
    } catch (err) {
      toast.error(err.message || "Failed to apply imported resume data");
    } finally {
      setApplying(false);
    }
  };

  const updateListItem = (sectionKey, idx, patch) => {
    setParsedData((prev) => {
      const list = [...(prev[sectionKey] || [])];
      list[idx] = { ...list[idx], ...patch };
      return { ...prev, [sectionKey]: list };
    });
  };

  const removeListItem = (sectionKey, idx) => {
    setParsedData((prev) => ({
      ...prev,
      [sectionKey]: (prev[sectionKey] || []).filter((_, i) => i !== idx),
    }));
  };

  const addListItem = (sectionKey, template) => {
    setParsedData((prev) => ({
      ...prev,
      [sectionKey]: [...(prev[sectionKey] || []), template],
    }));
    setApplySections((prev) => ({ ...prev, [sectionKey]: true }));
  };

  const stripHtml = (val = "") => val.replace(/<[^>]+>/g, "");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Smart Resume Auto-Fill &amp; Review
          </h2>
          <p className="text-xs text-muted-foreground">
            Upload a resume PDF/TXT or paste text to automatically detect skills, projects, experience, education, and contact info — then review &amp; edit before publishing.
          </p>
        </div>

        {parsedData && (
          <button
            type="button"
            onClick={() => {
              setParsedData(null);
              setAppliedResult(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass text-xs hover:text-primary"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Parse Another Resume
          </button>
        )}
      </div>

      {/* Step 1: Upload / Paste Input */}
      {!parsedData && (
        <div className="glass rounded-2xl p-6 border border-border space-y-5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setInputMode("file")}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                inputMode === "file"
                  ? "bg-primary text-primary-foreground"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              Upload Resume (PDF / TXT)
            </button>
            <button
              type="button"
              onClick={() => setInputMode("text")}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                inputMode === "text"
                  ? "bg-primary text-primary-foreground"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              Paste Resume Text
            </button>
          </div>

          {inputMode === "file" ? (
            <div
              onClick={() => !parsing && fileRef.current?.click()}
              className="border-2 border-dashed border-border hover:border-primary/60 rounded-2xl p-10 text-center cursor-pointer bg-surface/40 transition-colors space-y-3"
            >
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                onChange={handleFilePick}
                className="hidden"
              />
              {parsing ? (
                <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
              ) : (
                <Upload className="w-10 h-10 text-primary mx-auto" />
              )}
              <div>
                <p className="font-semibold text-sm">
                  {parsing
                    ? "Scanning & extracting resume fields..."
                    : "Click to upload your Resume (PDF or TXT)"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Automatically detects name, email, phone, links, skills, projects, experience, education, certifications &amp; achievements.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <textarea
                rows={10}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste your full resume text here..."
                className="w-full p-4 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary resize-y"
              />
              <button
                type="button"
                disabled={parsing}
                onClick={() => handleParse()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
              >
                {parsing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSearch className="w-4 h-4" />
                )}
                {parsing ? "Parsing..." : "Detect Fields for Review"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Applied Banner */}
      {appliedResult && (
        <div className="glass rounded-2xl p-5 border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-emerald-300">
                Resume fields applied to your live portfolio!
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Imported summary: {JSON.stringify(appliedResult)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate?.("overview")}
              className="px-3.5 py-2 rounded-xl glass text-xs font-medium hover:text-primary"
            >
              View Dashboard Preview
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium"
            >
              Open Public Portfolio
            </a>
          </div>
        </div>
      )}

      {/* Step 2: Review & Edit Extracted Fields */}
      {parsedData && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="glass-strong rounded-2xl p-4 border border-primary/30 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20">
            <div className="space-y-1">
              <div className="text-sm font-semibold">
                Review &amp; Edit Detected Fields
              </div>
              {parsedData.uploadedFileMeta?.fileUrl && (
                <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={setAsActiveResume}
                    onChange={(e) => setSetAsActiveResume(e.target.checked)}
                    className="accent-[var(--color-primary)]"
                  />
                  Also set{" "}
                  <strong className="text-foreground">
                    {parsedData.uploadedFileMeta.fileName}
                  </strong>{" "}
                  as my active downloadable CV
                </label>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRawPreview((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass text-xs"
              >
                <FileText className="w-3.5 h-3.5 text-primary" />
                {showRawPreview ? "Hide Extracted Text" : "View Extracted Text"}
              </button>
              <button
                type="button"
                disabled={applying}
                onClick={handleApply}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
              >
                {applying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {applying ? "Applying..." : "Apply Selected to Portfolio"}
              </button>
            </div>
          </div>

          {showRawPreview && (
            <div className="glass rounded-2xl p-4 border border-border">
              <h4 className="text-xs font-semibold text-muted-foreground mb-2">
                Raw Extracted Resume Text
              </h4>
              <pre className="text-xs text-muted-foreground whitespace-pre-wrap max-h-60 overflow-y-auto bg-surface p-3 rounded-xl">
                {parsedData.rawTextPreview}
              </pre>
            </div>
          )}

          {/* 1. Profile & Contact Info */}
          <div className="glass rounded-2xl p-6 border border-border space-y-4">
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={applySections.profile}
                  onChange={(e) =>
                    setApplySections({ ...applySections, profile: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--color-primary)]"
                />
                <span>Profile, Hero &amp; Contact Information</span>
              </label>
            </div>

            {applySections.profile && (
              <div className="space-y-4 pt-2">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Full Name</label>
                    <input
                      type="text"
                      value={parsedData.profile?.fullName || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, fullName: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Professional Title</label>
                    <input
                      type="text"
                      value={parsedData.profile?.professionalTitle || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: {
                            ...parsedData.profile,
                            professionalTitle: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Location</label>
                    <input
                      type="text"
                      value={parsedData.profile?.location || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, location: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={parsedData.profile?.email || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, email: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Phone</label>
                    <input
                      type="text"
                      value={parsedData.profile?.phone || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, phone: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Summary / Short Introduction
                  </label>
                  <textarea
                    rows={3}
                    value={stripHtml(parsedData.profile?.shortIntroduction || "")}
                    onChange={(e) =>
                      setParsedData({
                        ...parsedData,
                        profile: {
                          ...parsedData.profile,
                          shortIntroduction: `<p>${e.target.value}</p>`,
                          careerObjective: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 2. Social Links */}
          <SectionReviewBlock
            title="Detected Social Links"
            sectionKey="social-links"
            items={parsedData.socialLinks || []}
            enabled={applySections["social-links"]}
            mode={importModes["social-links"]}
            onToggle={(v) => setApplySections({ ...applySections, "social-links": v })}
            onModeChange={(m) => setImportModes({ ...importModes, "social-links": m })}
            onAdd={() =>
              addListItem("social-links", {
                platform: "GitHub",
                label: "GitHub",
                url: "https://",
                icon: "Github",
                showInHero: true,
                showInFooter: true,
                showInContact: true,
                isVisible: true,
              })
            }
          >
            {(parsedData.socialLinks || []).map((item, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-surface/60 border border-border">
                <input
                  type="text"
                  placeholder="Platform"
                  value={item.platform || ""}
                  onChange={(e) =>
                    updateListItem("social-links", idx, {
                      platform: e.target.value,
                      label: e.target.value,
                    })
                  }
                  className="w-36 px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                />
                <input
                  type="text"
                  placeholder="URL"
                  value={item.url || ""}
                  onChange={(e) =>
                    updateListItem("social-links", idx, { url: e.target.value })
                  }
                  className="flex-1 min-w-[200px] px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeListItem("social-links", idx)}
                  className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </SectionReviewBlock>

          {/* 3. Skills */}
          <SectionReviewBlock
            title="Detected Skills"
            sectionKey="skills"
            items={parsedData.skills || []}
            enabled={applySections.skills}
            mode={importModes.skills}
            onToggle={(v) => setApplySections({ ...applySections, skills: v })}
            onModeChange={(m) => setImportModes({ ...importModes, skills: m })}
            onAdd={() =>
              addListItem("skills", {
                name: "New Skill",
                category: "General",
                icon: "Code2",
                proficiency: 80,
                experienceLevel: "Intermediate",
                isVisible: true,
                showInMarquee: true,
                status: "published",
              })
            }
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {(parsedData.skills || []).map((sk, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-surface/60 border border-border space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sk.name || ""}
                      onChange={(e) =>
                        updateListItem("skills", idx, { name: e.target.value })
                      }
                      className="flex-1 px-2.5 py-1.5 bg-surface rounded-lg border border-border text-xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem("skills", idx)}
                      className="p-1 text-red-400 hover:bg-red-500/10 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Category"
                      value={sk.category || ""}
                      onChange={(e) =>
                        updateListItem("skills", idx, { category: e.target.value })
                      }
                      className="flex-1 px-2.5 py-1 bg-surface rounded-lg border border-border text-[11px]"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sk.proficiency ?? 80}
                      onChange={(e) =>
                        updateListItem("skills", idx, {
                          proficiency: Number(e.target.value),
                        })
                      }
                      className="w-16 px-2 py-1 bg-surface rounded-lg border border-border text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* 4. Projects */}
          <SectionReviewBlock
            title="Detected Projects"
            sectionKey="projects"
            items={parsedData.projects || []}
            enabled={applySections.projects}
            mode={importModes.projects}
            onToggle={(v) => setApplySections({ ...applySections, projects: v })}
            onModeChange={(m) => setImportModes({ ...importModes, projects: m })}
            onAdd={() =>
              addListItem("projects", {
                title: "New Project",
                category: "Full Stack",
                description: "<p>Project description...</p>",
                technologies: [],
                githubUrl: "",
                liveUrl: "",
                featured: true,
                projectStatus: "Completed",
                status: "published",
              })
            }
          >
            <div className="space-y-3">
              {(parsedData.projects || []).map((proj, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface/60 border border-border space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="grid sm:grid-cols-2 gap-2 flex-1">
                      <input
                        type="text"
                        placeholder="Project Title"
                        value={proj.title || ""}
                        onChange={(e) =>
                          updateListItem("projects", idx, { title: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-sm font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Category"
                        value={proj.category || ""}
                        onChange={(e) =>
                          updateListItem("projects", idx, { category: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListItem("projects", idx)}
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={stripHtml(proj.description || "")}
                    onChange={(e) =>
                      updateListItem("projects", idx, {
                        description: `<p>${e.target.value}</p>`,
                      })
                    }
                    className="w-full px-3 py-2 bg-surface rounded-lg border border-border text-xs resize-none"
                  />
                  <TagInput
                    label="Technologies"
                    values={proj.technologies || []}
                    onChange={(technologies) =>
                      updateListItem("projects", idx, { technologies })
                    }
                  />
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="GitHub URL"
                      value={proj.githubUrl || ""}
                      onChange={(e) =>
                        updateListItem("projects", idx, { githubUrl: e.target.value })
                      }
                      className="px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Live Demo URL"
                      value={proj.liveUrl || ""}
                      onChange={(e) =>
                        updateListItem("projects", idx, { liveUrl: e.target.value })
                      }
                      className="px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* 5. Experience */}
          <SectionReviewBlock
            title="Detected Experience"
            sectionKey="experience"
            items={parsedData.experience || []}
            enabled={applySections.experience}
            mode={importModes.experience}
            onToggle={(v) => setApplySections({ ...applySections, experience: v })}
            onModeChange={(m) => setImportModes({ ...importModes, experience: m })}
            onAdd={() =>
              addListItem("experience", {
                position: "Software Engineer",
                companyName: "Company",
                employmentType: "Full-time",
                location: "",
                startDate: "2024",
                endDate: "Present",
                currentlyWorking: true,
                description: "",
                technologies: [],
                status: "published",
              })
            }
          >
            <div className="space-y-3">
              {(parsedData.experience || []).map((exp, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface/60 border border-border space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 flex-1">
                      <input
                        type="text"
                        placeholder="Position"
                        value={exp.position || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { position: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={exp.companyName || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { companyName: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Start Date"
                        value={exp.startDate || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { startDate: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="End Date"
                        value={exp.endDate || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { endDate: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListItem("experience", idx)}
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <input
                      type="text"
                      placeholder="Location"
                      value={exp.location || ""}
                      onChange={(e) =>
                        updateListItem("experience", idx, { location: e.target.value })
                      }
                      className="px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                    />
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(exp.currentlyWorking)}
                        onChange={(e) =>
                          updateListItem("experience", idx, {
                            currentlyWorking: e.target.checked,
                          })
                        }
                      />
                      Currently Working
                    </label>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Description"
                    value={stripHtml(exp.description || "")}
                    onChange={(e) =>
                      updateListItem("experience", idx, {
                        description: `<p>${e.target.value}</p>`,
                      })
                    }
                    className="w-full px-3 py-2 bg-surface rounded-lg border border-border text-xs resize-none"
                  />

                  <TagInput
                    label="Technologies"
                    values={exp.technologies || []}
                    onChange={(technologies) =>
                      updateListItem("experience", idx, { technologies })
                    }
                  />
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* 6. Education */}
          <SectionReviewBlock
            title="Detected Education"
            sectionKey="education"
            items={parsedData.education || []}
            enabled={applySections.education}
            mode={importModes.education}
            onToggle={(v) => setApplySections({ ...applySections, education: v })}
            onModeChange={(m) => setImportModes({ ...importModes, education: m })}
            onAdd={() =>
              addListItem("education", {
                institutionName: "University",
                degree: "B.Tech",
                branch: "Computer Science",
                startYear: "2024",
                endYear: "2027",
                grade: "",
                description: "",
                status: "published",
              })
            }
          >
            <div className="space-y-3">
              {(parsedData.education || []).map((edu, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface/60 border border-border space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 flex-1">
                      <input
                        type="text"
                        placeholder="Institution Name"
                        value={edu.institutionName || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, {
                            institutionName: e.target.value,
                          })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Degree"
                        value={edu.degree || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { degree: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Branch / Major"
                        value={edu.branch || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { branch: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Start Year"
                        value={edu.startYear || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { startYear: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="End Year"
                        value={edu.endYear || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { endYear: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Grade / CGPA"
                        value={edu.grade || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { grade: e.target.value })
                        }
                        className="px-3 py-2 bg-surface rounded-lg border border-border text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListItem("education", idx)}
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* 7. Certifications */}
          <SectionReviewBlock
            title="Detected Certifications"
            sectionKey="certifications"
            items={parsedData.certifications || []}
            enabled={applySections.certifications}
            mode={importModes.certifications}
            onToggle={(v) => setApplySections({ ...applySections, certifications: v })}
            onModeChange={(m) => setImportModes({ ...importModes, certifications: m })}
            onAdd={() =>
              addListItem("certifications", {
                name: "Certification",
                issuingOrganization: "Issuer",
                issueDate: "",
                verificationUrl: "",
                status: "published",
              })
            }
          >
            <div className="space-y-2.5">
              {(parsedData.certifications || []).map((cert, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-surface/60 border border-border"
                >
                  <input
                    type="text"
                    placeholder="Certification Name"
                    value={cert.name || ""}
                    onChange={(e) =>
                      updateListItem("certifications", idx, { name: e.target.value })
                    }
                    className="flex-1 min-w-[180px] px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Organization"
                    value={cert.issuingOrganization || ""}
                    onChange={(e) =>
                      updateListItem("certifications", idx, {
                        issuingOrganization: e.target.value,
                      })
                    }
                    className="w-44 px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Date"
                    value={cert.issueDate || ""}
                    onChange={(e) =>
                      updateListItem("certifications", idx, { issueDate: e.target.value })
                    }
                    className="w-28 px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem("certifications", idx)}
                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* 8. Achievements */}
          <SectionReviewBlock
            title="Detected Achievements & Activities"
            sectionKey="achievements"
            items={parsedData.achievements || []}
            enabled={applySections.achievements}
            mode={importModes.achievements}
            onToggle={(v) => setApplySections({ ...applySections, achievements: v })}
            onModeChange={(m) => setImportModes({ ...importModes, achievements: m })}
            onAdd={() =>
              addListItem("achievements", {
                title: "Achievement",
                description: "",
                externalUrl: "",
                status: "published",
              })
            }
          >
            <div className="space-y-2.5">
              {(parsedData.achievements || []).map((ach, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-surface/60 border border-border"
                >
                  <input
                    type="text"
                    placeholder="Achievement Title"
                    value={ach.title || ""}
                    onChange={(e) =>
                      updateListItem("achievements", idx, { title: e.target.value })
                    }
                    className="flex-1 min-w-[200px] px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={stripHtml(ach.description || "")}
                    onChange={(e) =>
                      updateListItem("achievements", idx, {
                        description: e.target.value ? `<p>${e.target.value}</p>` : "",
                      })
                    }
                    className="flex-1 min-w-[200px] px-3 py-1.5 bg-surface rounded-lg border border-border text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem("achievements", idx)}
                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </SectionReviewBlock>
        </div>
      )}
    </div>
  );
};

const SectionReviewBlock = ({
  title,
  items,
  enabled,
  mode,
  onToggle,
  onModeChange,
  onAdd,
  children,
}) => {
  return (
    <div className="glass rounded-2xl p-6 border border-border space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2.5 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onToggle(e.target.checked)}
            className="w-4 h-4 accent-[var(--color-primary)]"
          />
          <span>
            {title}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              ({items.length} detected)
            </span>
          </span>
        </label>

        <div className="flex items-center gap-2">
          <select
            value={mode}
            onChange={(e) => onModeChange(e.target.value)}
            className="px-2.5 py-1.5 bg-surface rounded-xl border border-border text-xs outline-none"
            title="Choose whether to append new items or replace existing entries"
          >
            <option value="merge">Merge with Existing</option>
            <option value="replace">Replace Existing</option>
          </select>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {enabled && (
        items.length > 0 ? (
          children
        ) : (
          <p className="text-xs text-muted-foreground">
            None detected automatically. Click &quot;Add&quot; to manually include an entry.
          </p>
        )
      )}
    </div>
  );
};
