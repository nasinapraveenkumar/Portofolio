import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { adminApi, resolveAssetUrl } from "@/services/api";
import { useToast } from "./ToastContext";

export const ImageUploader = ({
  label = "Image",
  value = "",
  onChange,
  aspectClass = "h-40",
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
      toast.success("Image uploaded successfully");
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
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`relative w-full sm:w-44 ${aspectClass} rounded-xl border border-dashed border-border bg-surface overflow-hidden flex items-center justify-center flex-shrink-0`}
        >
          {value ? (
            <img
              src={resolveAssetUrl(value)}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center p-3 text-muted-foreground">
              <ImagePlus className="w-7 h-7 mx-auto mb-1 opacity-60" />
              <span className="text-xs">No image</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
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
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 text-xs font-medium transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              {value ? "Replace Image" : "Upload Image"}
            </button>
            {value && (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium transition-colors"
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
            className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-xs focus:border-primary outline-none"
          />
        </div>
      </div>
    </div>
  );
};
