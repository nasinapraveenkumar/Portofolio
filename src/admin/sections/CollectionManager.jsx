import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { adminApi, resolveAssetUrl } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { AdminModal } from "../components/AdminModal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { RichTextEditor } from "../components/RichTextEditor";
import { ImageUploader } from "../components/ImageUploader";
import { MultiImageUploader } from "../components/MultiImageUploader";
import { FileUploader } from "../components/FileUploader";
import { TagInput } from "../components/TagInput";
import { ListInput } from "../components/ListInput";
import { IconPicker } from "../components/IconPicker";
import { RESOURCE_SCHEMAS } from "./resourceSchemas";

export const CollectionManager = ({ resource }) => {
  const schema = RESOURCE_SCHEMAS[resource];
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("displayOrder");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formValues, setFormValues] = useState(schema.defaultValues);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [dragIdx, setDragIdx] = useState(null);

  const draftKey = `admin_modal_draft_${resource}`;

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await adminApi.listResource(resource, { sort: sortBy });
      setItems(res.data || []);
    } catch (err) {
      toast.error(err.message || `Failed to load ${schema.title}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSortBy("displayOrder");
    fetchItems();
  }, [resource]);

  // Auto-save modal draft while creating a new item
  useEffect(() => {
    if (modalOpen && !editingItem) {
      localStorage.setItem(draftKey, JSON.stringify(formValues));
    }
  }, [formValues, modalOpen, editingItem, draftKey]);

  const filterOptions = useMemo(() => {
    if (!schema.filterKey) return [];
    const vals = new Set(items.map((i) => i[schema.filterKey]).filter(Boolean));
    return ["all", ...Array.from(vals)];
  }, [items, schema.filterKey]);

  const displayedItems = useMemo(() => {
    return items
      .filter((item) => {
        if (schema.supportsStatus && statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }
        if (schema.filterKey && categoryFilter !== "all" && item[schema.filterKey] !== categoryFilter) {
          return false;
        }
        if (search.trim()) {
          const q = search.toLowerCase();
          const title = (schema.getPrimaryTitle(item) || "").toLowerCase();
          const sub = (schema.getSecondaryText(item) || "").toLowerCase();
          return title.includes(q) || sub.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "createdAt") return new Date(b.createdAt) - new Date(a.createdAt);
        if (sortBy === "name") return (schema.getPrimaryTitle(a) || "").localeCompare(schema.getPrimaryTitle(b) || "");
        return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      });
  }, [items, search, statusFilter, categoryFilter, sortBy, schema]);

  const openCreateModal = () => {
    setEditingItem(null);
    const saved = localStorage.getItem(draftKey);
    if (saved) {
      try {
        setFormValues({ ...schema.defaultValues, ...JSON.parse(saved) });
      } catch {
        setFormValues({ ...schema.defaultValues });
      }
    } else {
      setFormValues({ ...schema.defaultValues });
    }
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormValues({ ...schema.defaultValues, ...item });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (const field of schema.fields) {
      if (field.required) {
        const val = formValues[field.name];
        const stripped = typeof val === "string" ? val.replace(/<[^>]+>/g, "").trim() : val;
        if (!stripped) {
          toast.error(`${field.label} is required`);
          return;
        }
      }
    }

    setSaving(true);
    try {
      if (editingItem) {
        const res = await adminApi.updateResource(resource, editingItem._id, formValues);
        setItems((prev) =>
          prev.map((i) => (i._id === editingItem._id ? res.data : i))
        );
        toast.success(`${schema.singular} updated successfully`);
      } else {
        const res = await adminApi.createResource(resource, formValues);
        setItems((prev) => [...prev, res.data]);
        localStorage.removeItem(draftKey);
        toast.success(`${schema.singular} created successfully`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || `Failed to save ${schema.singular}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await adminApi.toggleResourceStatus(resource, item._id);
      setItems((prev) => prev.map((i) => (i._id === item._id ? res.data : i)));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteResource(resource, deleteTarget._id);
      setItems((prev) => prev.filter((i) => i._id !== deleteTarget._id));
      toast.success(`${schema.singular} deleted`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const persistOrder = async (newList) => {
    setItems(newList);
    try {
      const orderedIds = newList.map((i) => i._id);
      const res = await adminApi.reorderResource(resource, orderedIds);
      setItems(res.data || newList);
      toast.success("Display order saved");
    } catch (err) {
      toast.error(err.message || "Failed to save order");
      fetchItems();
    }
  };

  const moveItem = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    persistOrder(copy);
  };

  const handleDrop = (dropIdx) => {
    if (dragIdx === null || dragIdx === dropIdx) {
      setDragIdx(null);
      return;
    }
    const copy = [...items];
    const [dragged] = copy.splice(dragIdx, 1);
    copy.splice(dropIdx, 0, dragged);
    setDragIdx(null);
    persistOrder(copy);
  };

  const canReorder =
    schema.supportsReorder &&
    !search.trim() &&
    statusFilter === "all" &&
    categoryFilter === "all" &&
    sortBy === "displayOrder";

  const renderField = (field) => {
    const val = formValues[field.name];
    const updateVal = (next) =>
      setFormValues((prev) => ({ ...prev, [field.name]: next }));

    switch (field.type) {
      case "text":
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-1.5">
              {field.label} {field.required && "*"}
            </label>
            <input
              type="text"
              required={field.required}
              placeholder={field.placeholder || ""}
              value={val || ""}
              onChange={(e) => updateVal(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
        );

      case "combobox": {
        const listId = `datalist-${resource}-${field.name}`;
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-1.5">
              {field.label} {field.required && "*"}
            </label>
            <input
              type="text"
              list={listId}
              required={field.required}
              value={val || ""}
              onChange={(e) => updateVal(e.target.value)}
              placeholder="Select or type custom value..."
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
            <datalist id={listId}>
              {(field.suggestions || []).map((opt) => (
                <option key={opt} value={opt} />
              ))}
            </datalist>
          </div>
        );
      }

      case "textarea":
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-1.5">
              {field.label} {field.required && "*"}
            </label>
            <textarea
              rows={3}
              required={field.required}
              value={val || ""}
              onChange={(e) => updateVal(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none resize-none"
            />
          </div>
        );

      case "richtext":
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-1.5">
              {field.label} {field.required && "*"}
            </label>
            <RichTextEditor value={val || ""} onChange={updateVal} />
          </div>
        );

      case "select":
        return (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-1.5">{field.label}</label>
            <select
              value={val ?? field.options[0]}
              onChange={(e) =>
                updateVal(
                  typeof field.options[0] === "number"
                    ? Number(e.target.value)
                    : e.target.value
                )
              }
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            >
              {field.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        );

      case "range":
        return (
          <div key={field.name}>
            <div className="flex justify-between text-sm font-medium mb-1.5">
              <label>{field.label}</label>
              <span className="text-primary">{val ?? 0}%</span>
            </div>
            <input
              type="range"
              min={field.min ?? 0}
              max={field.max ?? 100}
              value={val ?? 0}
              onChange={(e) => updateVal(Number(e.target.value))}
              className="w-full accent-[var(--color-primary)]"
            />
          </div>
        );

      case "checkbox":
        return (
          <label key={field.name} className="inline-flex items-center gap-2.5 text-sm py-1 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(val)}
              onChange={(e) => updateVal(e.target.checked)}
              className="w-4 h-4 accent-[var(--color-primary)]"
            />
            <span>{field.label}</span>
          </label>
        );

      case "image":
        return (
          <ImageUploader
            key={field.name}
            label={field.label}
            value={val || ""}
            onChange={updateVal}
          />
        );

      case "multi-image":
        return (
          <MultiImageUploader
            key={field.name}
            label={field.label}
            values={val || []}
            onChange={updateVal}
          />
        );

      case "document":
        return (
          <FileUploader
            key={field.name}
            label={field.label}
            value={val || ""}
            fileType={field.fileTypeField ? formValues[field.fileTypeField] : ""}
            onChange={(url, fType) => {
              setFormValues((prev) => ({
                ...prev,
                [field.name]: url,
                ...(field.fileTypeField ? { [field.fileTypeField]: fType } : {}),
              }));
            }}
          />
        );

      case "tags":
        return (
          <TagInput
            key={field.name}
            label={field.label}
            values={val || []}
            onChange={updateVal}
            placeholder={field.placeholder}
          />
        );

      case "list":
        return (
          <ListInput
            key={field.name}
            label={field.label}
            values={val || []}
            onChange={updateVal}
            placeholder={field.placeholder}
          />
        );

      case "icon":
        return (
          <IconPicker
            key={field.name}
            label={field.label}
            value={val || "Code2"}
            onChange={updateVal}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{schema.title}</h2>
          <p className="text-xs text-muted-foreground">{schema.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" /> Add {schema.singular}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="glass rounded-2xl p-4 border border-border flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${schema.title.toLowerCase()}...`}
            className="w-full pl-9 pr-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
          />
        </div>

        {schema.supportsStatus && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        )}

        {schema.filterKey && filterOptions.length > 1 && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
          >
            {filterOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? `All ${schema.filterLabel || "Filters"}` : opt}
              </option>
            ))}
          </select>
        )}

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
        >
          <option value="displayOrder">Custom Order (Drag &amp; Drop)</option>
          <option value="createdAt">Newest First</option>
          <option value="name">Alphabetical</option>
        </select>
      </div>

      {/* Items List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5 h-20 animate-pulse" />
          ))}
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="glass rounded-2xl p-12 border border-dashed border-border text-center space-y-3">
          <p className="text-muted-foreground text-sm">
            No {schema.singular.toLowerCase()} entries found.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/15 text-primary text-xs font-medium"
          >
            <Plus className="w-4 h-4" /> Create your first {schema.singular}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {canReorder && (
            <p className="text-[11px] text-muted-foreground px-1">
              Tip: Drag rows or use arrows to reorder how items appear on your live portfolio.
            </p>
          )}
          {displayedItems.map((item, idx) => {
            const thumb = schema.getThumbnail?.(item);
            return (
              <div
                key={item._id}
                draggable={canReorder}
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => {
                  if (canReorder) e.preventDefault();
                }}
                onDrop={() => canReorder && handleDrop(idx)}
                className={`glass rounded-2xl p-4 border transition-all flex flex-wrap items-center justify-between gap-4 ${
                  dragIdx === idx
                    ? "border-primary opacity-60"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  {canReorder && (
                    <span
                      className="cursor-grab text-muted-foreground hover:text-foreground"
                      title="Drag to reorder"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                  )}

                  {thumb && (
                    <img
                      src={resolveAssetUrl(thumb)}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-border flex-shrink-0"
                    />
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-sm truncate">
                        {schema.getPrimaryTitle(item)}
                      </h4>
                      {schema.supportsStatus && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            item.status === "published"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {item.status}
                        </span>
                      )}
                      {item.isVisible === false && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-surface text-muted-foreground">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {schema.getSecondaryText(item)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {canReorder && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        className="p-2 rounded-xl hover:bg-surface text-muted-foreground disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === displayedItems.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        className="p-2 rounded-xl hover:bg-surface text-muted-foreground disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {schema.supportsStatus && (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      className="p-2 rounded-xl hover:bg-surface text-muted-foreground hover:text-primary"
                      title={
                        item.status === "published"
                          ? "Switch to Draft"
                          : "Publish Live"
                      }
                    >
                      {item.status === "published" ? (
                        <Eye className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-amber-400" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="p-2 rounded-xl hover:bg-surface text-muted-foreground hover:text-primary"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 rounded-xl hover:bg-red-500/10 text-muted-foreground hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${schema.singular}` : `Add ${schema.singular}`}
        subtitle={
          editingItem
            ? "Update fields and save changes immediately."
            : "Form auto-saves draft locally until submitted."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {schema.fields.map(renderField)}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            {!editingItem && (
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(draftKey);
                  setFormValues({ ...schema.defaultValues });
                }}
                className="px-3.5 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground mr-auto"
              >
                Reset Form
              </button>
            )}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl glass text-sm hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingItem ? "Save Changes" : `Create ${schema.singular}`}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${schema.singular}?`}
        message={`Are you sure you want to delete "${
          deleteTarget ? schema.getPrimaryTitle(deleteTarget) : ""
        }"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
