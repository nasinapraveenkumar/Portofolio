import { useEffect, useRef, useState } from "react";
import {
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { adminApi, getResumeDownloadUrl, resolveAssetUrl } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PageHeader } from "../components/SettingsLayout";

export const ResumeManager = () => {
  const toast = useToast();
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [resume, setResume] = useState(null);

  const loadResume = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getProfile();
      setResume(res.data.resume || {});
    } catch (err) {
      toast.error(err.message || "Failed to load resume details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResume();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadResume(file);
      setResume(res.data);
      toast.success("Resume PDF uploaded");
    } catch (err) {
      toast.error(err.message || "Failed to upload resume");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const toggleDownload = async (enabled) => {
    try {
      const res = await adminApi.updateProfile({
        resume: { downloadEnabled: enabled },
      });
      setResume(res.data.resume);
      toast.success(enabled ? "Resume download enabled" : "Resume download hidden");
    } catch (err) {
      toast.error(err.message || "Failed to update resume setting");
    }
  };

  const handleDelete = async () => {
    try {
      const res = await adminApi.deleteResume();
      setResume(res.data);
      setConfirmDelete(false);
      toast.success("Resume deleted");
    } catch (err) {
      toast.error(err.message || "Failed to delete resume");
    }
  };

  if (loading) {
    return <div className="admin-panel h-64 animate-pulse" />;
  }

  const hasFile = Boolean(resume?.fileUrl);

  return (
    <div className="space-y-5">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleUpload}
        className="hidden"
      />

      <PageHeader
        title="Resume PDF"
        description="Upload, replace, preview, and manage public download access for your CV."
        actions={
          <>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="admin-btn-primary"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {hasFile ? "Replace PDF" : "Upload PDF"}
            </button>
            {hasFile && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="admin-btn-danger"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )}
          </>
        }
      />

      {hasFile ? (
        <div className="admin-panel overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--adm-border)] bg-[var(--adm-surface)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[var(--adm-accent-soft)] flex items-center justify-center">
                <FileText className="w-4 h-4 text-[var(--adm-accent)]" />
              </div>
              <div>
                <div className="text-sm font-medium text-[var(--adm-text)]">
                  {resume.fileName || "Resume.pdf"}
                </div>
                <div className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                  {resume.fileSize ? `${(resume.fileSize / 1024).toFixed(1)} KB` : ""}
                  {resume.lastUpdatedAt
                    ? ` · Updated ${new Date(resume.lastUpdatedAt).toLocaleString()}`
                    : ""}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--adm-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={resume.downloadEnabled !== false}
                  onChange={(e) => toggleDownload(e.target.checked)}
                  className="accent-[#C6FF4D]"
                />
                Public download enabled
              </label>

              <a
                href={getResumeDownloadUrl()}
                className="admin-btn-secondary text-xs py-1.5 px-3"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </a>

              <a
                href={resolveAssetUrl(resume.fileUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-btn-secondary text-xs py-1.5 px-3"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open in tab
              </a>
            </div>
          </div>

          <iframe
            src={resolveAssetUrl(resume.fileUrl)}
            title="Resume PDF Preview"
            className="w-full h-[580px] bg-white"
          />
        </div>
      ) : (
        <div className="admin-panel p-12 text-center space-y-3">
          <FileText className="w-8 h-8 text-[var(--adm-text-subtle)] mx-auto" />
          <h3 className="text-sm font-semibold">No resume PDF uploaded</h3>
          <p className="text-xs text-[var(--adm-text-muted)] max-w-md mx-auto">
            Upload a PDF resume so visitors can preview and download your CV directly from your Hero section.
          </p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="admin-btn-secondary mt-1"
          >
            <Upload className="w-3.5 h-3.5" /> Upload PDF resume
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Resume?"
        message="This will remove the uploaded resume PDF from your portfolio and server storage."
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};
