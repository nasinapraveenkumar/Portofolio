import { useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { adminApi, getResumeDownloadUrl, resolveAssetUrl } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ConfirmDialog } from "../components/ConfirmDialog";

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
      toast.success("Resume PDF uploaded successfully");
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
      toast.success("Resume removed");
    } catch (err) {
      toast.error(err.message || "Failed to delete resume");
    }
  };

  if (loading) {
    return <div className="glass rounded-2xl p-8 h-64 animate-pulse" />;
  }

  const hasFile = Boolean(resume?.fileUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Resume Management</h2>
          <p className="text-xs text-muted-foreground">
            Upload, replace, preview, and control public download access for your PDF resume.
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleUpload}
          className="hidden"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {hasFile ? "Replace Resume PDF" : "Upload Resume PDF"}
          </button>
          {hasFile && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-500/15 text-red-400 hover:bg-red-500/25 text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          )}
        </div>
      </div>

      {hasFile ? (
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5 border border-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{resume.fileName || "Resume.pdf"}</h3>
                <p className="text-xs text-muted-foreground">
                  {resume.fileSize ? `${(resume.fileSize / 1024).toFixed(1)} KB` : ""}{" "}
                  {resume.lastUpdatedAt
                    ? `· Last updated ${new Date(resume.lastUpdatedAt).toLocaleString()}`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={resume.downloadEnabled !== false}
                  onChange={(e) => toggleDownload(e.target.checked)}
                />
                Public Download Enabled
              </label>

              <a
                href={getResumeDownloadUrl()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass hover:border-primary/40 text-xs font-medium"
              >
                <Download className="w-4 h-4 text-primary" />
                Download PDF
              </a>
            </div>
          </div>

          <div className="glass rounded-2xl overflow-hidden border border-border">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Resume PDF Preview</span>
              <a
                href={resolveAssetUrl(resume.fileUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Open PDF in New Tab
              </a>
            </div>
            <iframe
              src={resolveAssetUrl(resume.fileUrl)}
              title="Resume PDF Preview"
              className="w-full h-[560px] bg-white"
            />
          </div>
        </div>
      ) : (
        <div className="glass rounded-2xl p-12 border border-dashed border-border text-center space-y-3">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto opacity-60" />
          <h3 className="font-semibold">No Resume Uploaded</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Upload a PDF resume so visitors can preview and download your CV directly from your portfolio Hero section.
          </p>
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
