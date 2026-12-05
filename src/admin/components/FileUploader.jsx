import { useRef, useState } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { adminApi, resolveAssetUrl } from "@/services/api";
import { useToast } from "./ToastContext";

export const FileUploader = ({
  label = "Certificate / Document (Image or PDF)",
  value = "",
  fileType = "",
  onChange,
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadDocument(file, value);
      onChange?.(res.data.url, res.data.fileType);
      toast.success("File uploaded");
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemove = async () => {
    if (value?.startsWith("/uploads/")) {
      try {
        await adminApi.deleteUploadedFile(value);
      } catch {
        // ignore
      }
    }
    onChange?.("", "");
  };

  const isPdf = fileType === "pdf" || value?.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-1.5">
      <label className="admin-label">{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.pdf"
        onChange={handleFile}
        className="hidden"
      />
      <div className="flex flex-wrap items-center gap-3 p-2.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)]">
        {value ? (
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {isPdf ? (
              <div className="w-8 h-8 rounded bg-[var(--adm-accent-soft)] flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 text-[var(--adm-accent)]" />
              </div>
            ) : (
              <img
                src={resolveAssetUrl(value)}
                alt="Preview"
                className="w-10 h-8 rounded object-cover border border-[var(--adm-border)] flex-shrink-0"
              />
            )}
            <a
              href={resolveAssetUrl(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[var(--adm-accent)] hover:underline truncate"
            >
              {value}
            </a>
          </div>
        ) : (
          <span className="text-xs text-[var(--adm-text-subtle)] flex-1">
            No file attached
          </span>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="admin-btn-secondary text-xs py-1.5 px-2.5"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 rounded bg-[var(--adm-danger-soft)] text-red-400 hover:bg-red-500/20"
              title="Remove file"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
