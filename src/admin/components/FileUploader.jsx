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
      toast.success("File uploaded successfully");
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
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.pdf"
        onChange={handleFile}
        className="hidden"
      />
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border bg-surface">
        {value ? (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {isPdf ? (
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
            ) : (
              <img
                src={resolveAssetUrl(value)}
                alt="Preview"
                className="w-12 h-10 rounded-lg object-cover border border-border flex-shrink-0"
              />
            )}
            <a
              href={resolveAssetUrl(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline truncate"
            >
              {value}
            </a>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground flex-1">
            No file uploaded
          </span>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary hover:bg-primary/25 text-xs font-medium"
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
              className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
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
