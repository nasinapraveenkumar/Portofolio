import { useRef, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { adminApi, resolveAssetUrl } from "@/services/api";
import { useToast } from "./ToastContext";

export const MultiImageUploader = ({
  label = "Gallery Images",
  values = [],
  onChange,
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const handleFiles = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadImages(files);
      const urls = res.data.map((item) => item.url);
      onChange?.([...(values || []), ...urls]);
      toast.success(`Uploaded ${urls.length} image(s)`);
    } catch (err) {
      toast.error(err.message || "Failed to upload images");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeAt = async (idx) => {
    const target = values[idx];
    if (target?.startsWith("/uploads/")) {
      try {
        await adminApi.deleteUploadedFile(target);
      } catch {
        // ignore
      }
    }
    onChange?.(values.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium">{label}</label>
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary hover:bg-primary/25 text-xs font-medium"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          Add Images
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      {values && values.length > 0 ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {values.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative group aspect-video rounded-xl overflow-hidden border border-border bg-surface"
            >
              <img
                src={resolveAssetUrl(url)}
                alt=""
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          No additional gallery images uploaded yet.
        </p>
      )}
    </div>
  );
};
