import { useRef, useState } from "react";
import {
  CheckCircle2,
  FileSearch,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { TagInput } from "../components/TagInput";
import { PageHeader } from "../components/SettingsLayout";

export const ResumeImportManager = ({ onNavigate }) => {
  const toast = useToast();
  const fileRef = useRef(null);

  const [inputMode, setInputMode] = useState("file");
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
        profile: Boolean(
          d.profile?.fullName || d.profile?.email || d.profile?.shortIntroduction
        ),
        "social-links": (d.socialLinks?.length || 0) > 0,
        skills: (d.skills?.length || 0) > 0,
        projects: (d.projects?.length || 0) > 0,
        experience: (d.experience?.length || 0) > 0,
        education: (d.education?.length || 0) > 0,
        certifications: (d.certifications?.length || 0) > 0,
        achievements: (d.achievements?.length || 0) > 0,
      });
      setSetAsActiveResume(Boolean(d.uploadedFileMeta?.fileUrl));
      toast.success("Resume parsed — review and edit extracted fields below");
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
      toast.success("Reviewed resume fields imported into your portfolio");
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
      <PageHeader
        title="Resume Auto-Fill & Review"
        description="Extract profile info, skills, projects, experience, education, and certifications from a PDF or text resume, then review and edit before applying."
        actions={
          parsedData && (
            <button
              type="button"
              onClick={() => {
                setParsedData(null);
                setAppliedResult(null);
              }}
              className="admin-btn-secondary"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Parse another file
            </button>
          )
        }
      />

      {/* Step 1: Upload or Paste */}
      {!parsedData && (
        <div className="admin-panel p-6 space-y-5">
          <div className="inline-flex rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] p-0.5">
            <button
              type="button"
              onClick={() => setInputMode("file")}
              className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors ${
                inputMode === "file"
                  ? "bg-[var(--adm-surface-hover)] text-[var(--adm-text)]"
                  : "text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]"
              }`}
            >
              Upload PDF / TXT
            </button>
            <button
              type="button"
              onClick={() => setInputMode("text")}
              className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors ${
                inputMode === "text"
                  ? "bg-[var(--adm-surface-hover)] text-[var(--adm-text)]"
                  : "text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]"
              }`}
            >
              Paste Resume Text
            </button>
          </div>

          {inputMode === "file" ? (
            <div
              onClick={() => !parsing && fileRef.current?.click()}
              className="border border-dashed border-[var(--adm-border-strong)] hover:border-[var(--adm-accent)] rounded-md p-10 text-center cursor-pointer bg-[var(--adm-bg)] transition-colors space-y-2.5"
            >
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                onChange={handleFilePick}
                className="hidden"
              />
              {parsing ? (
                <Loader2 className="w-7 h-7 text-[var(--adm-accent)] animate-spin mx-auto" />
              ) : (
                <Upload className="w-7 h-7 text-[var(--adm-text-muted)] mx-auto" />
              )}
              <div>
                <p className="text-sm font-medium text-[var(--adm-text)]">
                  {parsing
                    ? "Extracting resume fields…"
                    : "Select a resume file (PDF, TXT, or MD)"}
                </p>
                <p className="text-xs text-[var(--adm-text-muted)] mt-1">
                  Detects contact info, links, skills, projects, experience, education, certifications, and achievements for review.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                rows={10}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste your full resume text here…"
                className="admin-input resize-y font-mono text-xs"
              />
              <button
                type="button"
                disabled={parsing}
                onClick={() => handleParse()}
                className="admin-btn-primary"
              >
                {parsing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileSearch className="w-3.5 h-3.5" />
                )}
                {parsing ? "Parsing…" : "Detect fields for review"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Applied Banner */}
      {appliedResult && (
        <div className="admin-panel p-4 border-emerald-500/35 bg-[var(--adm-success-soft)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-emerald-300">
                Reviewed resume fields applied to your portfolio
              </div>
              <div className="text-[11px] text-[var(--adm-text-muted)] mt-0.5 font-mono">
                {JSON.stringify(appliedResult)}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate?.("overview")}
              className="admin-btn-secondary text-xs py-1.5"
            >
              Open Overview
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn-primary text-xs py-1.5"
            >
              View Live Portfolio
            </a>
          </div>
        </div>
      )}

      {/* Step 2: Review & Edit */}
      {parsedData && (
        <div className="space-y-5">
          {/* Sticky Action Bar */}
          <div className="admin-panel p-4 bg-[var(--adm-surface)] flex flex-wrap items-center justify-between gap-3 sticky top-16 z-20">
            <div className="space-y-1">
              <div className="text-sm font-medium text-[var(--adm-text)]">
                Review &amp; Edit Detected Fields
              </div>
              {parsedData.uploadedFileMeta?.fileUrl && (
                <label className="inline-flex items-center gap-2 text-xs text-[var(--adm-text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={setAsActiveResume}
                    onChange={(e) => setSetAsActiveResume(e.target.checked)}
                    className="accent-[#C6FF4D]"
                  />
                  Also set{" "}
                  <strong className="text-[var(--adm-text)]">
                    {parsedData.uploadedFileMeta.fileName}
                  </strong>{" "}
                  as downloadable CV
                </label>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRawPreview((p) => !p)}
                className="admin-btn-secondary"
              >
                <FileText className="w-3.5 h-3.5" />
                {showRawPreview ? "Hide extracted text" : "Show extracted text"}
              </button>
              <button
                type="button"
                disabled={applying}
                onClick={handleApply}
                className="admin-btn-primary"
              >
                {applying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                {applying ? "Applying…" : "Apply selected to portfolio"}
              </button>
            </div>
          </div>

          {showRawPreview && (
            <div className="admin-panel p-4">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--adm-text-muted)] mb-2">
                Extracted Raw Text
              </div>
              <pre className="text-xs text-[var(--adm-text-muted)] whitespace-pre-wrap max-h-60 overflow-y-auto admin-scroll bg-[var(--adm-bg)] p-3 rounded border border-[var(--adm-border)]">
                {parsedData.rawTextPreview}
              </pre>
            </div>
          )}

          {/* Profile & Contact */}
          <div className="admin-panel overflow-hidden">
            <div className="px-5 py-3 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]/60">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={applySections.profile}
                  onChange={(e) =>
                    setApplySections({ ...applySections, profile: e.target.checked })
                  }
                  className="accent-[#C6FF4D]"
                />
                <span>Profile, Hero &amp; Contact Info</span>
              </label>
            </div>

            {applySections.profile && (
              <div className="p-5 space-y-4">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="admin-label">Full Name</label>
                    <input
                      type="text"
                      value={parsedData.profile?.fullName || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, fullName: e.target.value },
                        })
                      }
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Professional Title</label>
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
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Location</label>
                    <input
                      type="text"
                      value={parsedData.profile?.location || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, location: e.target.value },
                        })
                      }
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Email</label>
                    <input
                      type="email"
                      value={parsedData.profile?.email || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, email: e.target.value },
                        })
                      }
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Phone</label>
                    <input
                      type="text"
                      value={parsedData.profile?.phone || ""}
                      onChange={(e) =>
                        setParsedData({
                          ...parsedData,
                          profile: { ...parsedData.profile, phone: e.target.value },
                        })
                      }
                      className="admin-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label">Summary / Short Introduction</label>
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
                    className="admin-input resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Social Links */}
          <SectionReviewBlock
            title="Detected Social Links"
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
            <div className="space-y-2">
              {(parsedData.socialLinks || []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)]"
                >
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
                    className="admin-input w-36 text-xs py-1.5"
                  />
                  <input
                    type="text"
                    placeholder="URL"
                    value={item.url || ""}
                    onChange={(e) =>
                      updateListItem("social-links", idx, { url: e.target.value })
                    }
                    className="admin-input flex-1 min-w-[200px] text-xs py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem("social-links", idx)}
                    className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* Skills */}
          <SectionReviewBlock
            title="Detected Skills"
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
                  className="p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-2"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={sk.name || ""}
                      onChange={(e) =>
                        updateListItem("skills", idx, { name: e.target.value })
                      }
                      className="admin-input flex-1 text-xs py-1 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem("skills", idx)}
                      className="p-1 text-[var(--adm-text-muted)] hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Category"
                      value={sk.category || ""}
                      onChange={(e) =>
                        updateListItem("skills", idx, { category: e.target.value })
                      }
                      className="admin-input flex-1 text-[11px] py-1"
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
                      className="admin-input w-16 text-[11px] py-1 tabular-nums"
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* Projects */}
          <SectionReviewBlock
            title="Detected Projects"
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
                  className="p-3.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-3"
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
                        className="admin-input text-sm font-medium py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Category"
                        value={proj.category || ""}
                        onChange={(e) =>
                          updateListItem("projects", idx, { category: e.target.value })
                        }
                        className="admin-input text-sm py-1.5"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListItem("projects", idx)}
                      className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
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
                    className="admin-input text-xs resize-none"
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
                      className="admin-input text-xs py-1.5"
                    />
                    <input
                      type="text"
                      placeholder="Live Demo URL"
                      value={proj.liveUrl || ""}
                      onChange={(e) =>
                        updateListItem("projects", idx, { liveUrl: e.target.value })
                      }
                      className="admin-input text-xs py-1.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* Experience */}
          <SectionReviewBlock
            title="Detected Experience"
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
                  className="p-3.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-3"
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
                        className="admin-input text-xs font-medium py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={exp.companyName || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { companyName: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Start Date"
                        value={exp.startDate || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { startDate: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="End Date"
                        value={exp.endDate || ""}
                        onChange={(e) =>
                          updateListItem("experience", idx, { endDate: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListItem("experience", idx)}
                      className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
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
                      className="admin-input w-56 text-xs py-1.5"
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
                        className="accent-[#C6FF4D]"
                      />
                      Currently working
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
                    className="admin-input text-xs resize-none"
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

          {/* Education */}
          <SectionReviewBlock
            title="Detected Education"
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
            <div className="space-y-2.5">
              {(parsedData.education || []).map((edu, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)]"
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
                        className="admin-input text-xs font-medium py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Degree"
                        value={edu.degree || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { degree: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Branch / Major"
                        value={edu.branch || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { branch: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Start Year"
                        value={edu.startYear || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { startYear: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="End Year"
                        value={edu.endYear || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { endYear: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Grade / CGPA"
                        value={edu.grade || ""}
                        onChange={(e) =>
                          updateListItem("education", idx, { grade: e.target.value })
                        }
                        className="admin-input text-xs py-1.5"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListItem("education", idx)}
                      className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* Certifications */}
          <SectionReviewBlock
            title="Detected Certifications"
            items={parsedData.certifications || []}
            enabled={applySections.certifications}
            mode={importModes.certifications}
            onToggle={(v) =>
              setApplySections({ ...applySections, certifications: v })
            }
            onModeChange={(m) =>
              setImportModes({ ...importModes, certifications: m })
            }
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
            <div className="space-y-2">
              {(parsedData.certifications || []).map((cert, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)]"
                >
                  <input
                    type="text"
                    placeholder="Certification Name"
                    value={cert.name || ""}
                    onChange={(e) =>
                      updateListItem("certifications", idx, { name: e.target.value })
                    }
                    className="admin-input flex-1 min-w-[180px] text-xs py-1.5"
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
                    className="admin-input w-44 text-xs py-1.5"
                  />
                  <input
                    type="text"
                    placeholder="Date"
                    value={cert.issueDate || ""}
                    onChange={(e) =>
                      updateListItem("certifications", idx, { issueDate: e.target.value })
                    }
                    className="admin-input w-28 text-xs py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem("certifications", idx)}
                    className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </SectionReviewBlock>

          {/* Achievements */}
          <SectionReviewBlock
            title="Detected Achievements & Activities"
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
            <div className="space-y-2">
              {(parsedData.achievements || []).map((ach, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-bg)]"
                >
                  <input
                    type="text"
                    placeholder="Achievement Title"
                    value={ach.title || ""}
                    onChange={(e) =>
                      updateListItem("achievements", idx, { title: e.target.value })
                    }
                    className="admin-input flex-1 min-w-[200px] text-xs py-1.5"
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
                    className="admin-input flex-1 min-w-[200px] text-xs py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem("achievements", idx)}
                    className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
    <div className="admin-panel overflow-hidden">
      <div className="px-5 py-3 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]/60 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onToggle(e.target.checked)}
            className="accent-[#C6FF4D]"
          />
          <span>
            {title}{" "}
            <span className="text-xs font-normal text-[var(--adm-text-muted)] tabular-nums">
              ({items.length} detected)
            </span>
          </span>
        </label>

        <div className="flex items-center gap-2">
          <select
            value={mode}
            onChange={(e) => onModeChange(e.target.value)}
            className="admin-input w-auto text-xs py-1 px-2.5"
          >
            <option value="merge">Merge with existing</option>
            <option value="replace">Replace existing</option>
          </select>
          <button
            type="button"
            onClick={onAdd}
            className="admin-btn-secondary text-xs py-1 px-2.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {enabled && (
        <div className="p-5">
          {items.length > 0 ? (
            children
          ) : (
            <p className="text-xs text-[var(--adm-text-muted)]">
              None detected automatically. Click &quot;Add&quot; to manually include an entry.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
