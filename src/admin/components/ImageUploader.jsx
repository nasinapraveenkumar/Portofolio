import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { adminApi, resolveAssetUrl } from "@/services/api";
import { useToast } from "./ToastContext";

export const ImageUploader = ({
  label = "Image",
  value = "",
  onChange,
  aspectClass = "h-32",
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file, value);
      onChange?.(res.data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.message || "Image upload failed");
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
        // Ignore cleanup failure
      }
    }
    onChange?.("");
  };

  return (
    <div className="space-y-1.5">
      <label className="admin-label">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start p-3 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)]">
        <div
          className={`relative w-full sm:w-36 ${aspectClass} rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] overflow-hidden flex items-center justify-center flex-shrink-0`}
        >
          {value ? (
            <img
              src={resolveAssetUrl(value)}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-2 text-[var(--adm-text-subtle)]">
              <ImagePlus className="w-5 h-5 mx-auto mb-1" />
              <span className="text-[11px]">No image</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-[var(--adm-accent)]" />
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="admin-btn-secondary text-xs py-1.5 px-3"
            >
              <Upload className="w-3.5 h-3.5" />
              {value ? "Replace" : "Upload file"}
            </button>
            {value && (
              <button
                type="button"
                onClick={handleRemove}
                className="admin-btn-danger text-xs py-1.5 px-3"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder="Or paste image URL (/profile-photo.png or https://...)"
            className="admin-input text-xs py-1.5"
          />
        </div>
      </div>
    </div>
  );
};
