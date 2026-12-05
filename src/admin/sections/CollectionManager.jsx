import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit2,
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
import { PageHeader } from "../components/SettingsLayout";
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
        if (
          schema.filterKey &&
          categoryFilter !== "all" &&
          item[schema.filterKey] !== categoryFilter
        ) {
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
        if (sortBy === "name") {
          return (schema.getPrimaryTitle(a) || "").localeCompare(
            schema.getPrimaryTitle(b) || ""
          );
        }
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
        toast.success(`${schema.singular} updated`);
      } else {
        const res = await adminApi.createResource(resource, formValues);
        setItems((prev) => [...prev, res.data]);
        localStorage.removeItem(draftKey);
        toast.success(`${schema.singular} created`);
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
      toast.success("Display order updated");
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
            <label className="admin-label">
              {field.label} {field.required && "*"}
            </label>
            <input
              type="text"
              required={field.required}
              placeholder={field.placeholder || ""}
              value={val || ""}
              onChange={(e) => updateVal(e.target.value)}
              className="admin-input"
            />
          </div>
        );

      case "combobox": {
        const listId = `datalist-${resource}-${field.name}`;
        return (
          <div key={field.name}>
            <label className="admin-label">
              {field.label} {field.required && "*"}
            </label>
            <input
              type="text"
              list={listId}
              required={field.required}
              value={val || ""}
              onChange={(e) => updateVal(e.target.value)}
              placeholder="Select or type custom value..."
              className="admin-input"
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
            <label className="admin-label">
              {field.label} {field.required && "*"}
            </label>
            <textarea
              rows={3}
              required={field.required}
              value={val || ""}
              onChange={(e) => updateVal(e.target.value)}
              className="admin-input resize-none"
            />
          </div>
        );

      case "richtext":
        return (
          <div key={field.name}>
            <label className="admin-label">
              {field.label} {field.required && "*"}
            </label>
            <RichTextEditor value={val || ""} onChange={updateVal} />
          </div>
        );

      case "select":
        return (
          <div key={field.name}>
            <label className="admin-label">{field.label}</label>
            <select
              value={val ?? field.options[0]}
              onChange={(e) =>
                updateVal(
                  typeof field.options[0] === "number"
                    ? Number(e.target.value)
                    : e.target.value
                )
              }
              className="admin-input"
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
            <div className="flex justify-between items-center mb-1.5">
              <label className="admin-label mb-0">{field.label}</label>
              <span className="text-xs font-semibold tabular-nums text-[var(--adm-accent)]">
                {val ?? 0}%
              </span>
            </div>
            <input
              type="range"
              min={field.min ?? 0}
              max={field.max ?? 100}
              value={val ?? 0}
              onChange={(e) => updateVal(Number(e.target.value))}
              className="w-full accent-[#C6FF4D]"
            />
          </div>
        );

      case "checkbox":
        return (
          <label
            key={field.name}
            className="inline-flex items-center gap-2.5 text-xs text-[var(--adm-text)] py-1 cursor-pointer select-none"
          >
            <input
              type="checkbox"
              checked={Boolean(val)}
              onChange={(e) => updateVal(e.target.checked)}
              className="w-4 h-4 accent-[#C6FF4D] rounded"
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
    <div className="space-y-5">
      <PageHeader
        title={schema.title}
        description={schema.subtitle}
        actions={
          <button type="button" onClick={openCreateModal} className="admin-btn-primary">
            <Plus className="w-3.5 h-3.5" /> Add {schema.singular}
          </button>
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[210px]">
          <Search className="w-3.5 h-3.5 text-[var(--adm-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Filter ${schema.title.toLowerCase()}…`}
            className="admin-input pl-8 py-1.5 text-xs"
          />
        </div>

        {schema.supportsStatus && (
          <div className="inline-flex rounded-md border border-[var(--adm-border)] bg-[var(--adm-panel)] p-0.5">
            {["all", "published", "draft"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs capitalize transition-colors ${
                  statusFilter === st
                    ? "bg-[var(--adm-surface-hover)] text-[var(--adm-text)] font-medium"
                    : "text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {schema.filterKey && filterOptions.length > 1 && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-input w-auto py-1.5 text-xs"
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
          className="admin-input w-auto py-1.5 text-xs"
        >
          <option value="displayOrder">Custom order</option>
          <option value="createdAt">Newest first</option>
          <option value="name">Alphabetical</option>
        </select>
      </div>

      {/* Data Table */}
      {loading ? (
        <div className="admin-panel p-6 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 bg-[var(--adm-surface)] rounded animate-pulse" />
          ))}
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="admin-panel p-12 text-center space-y-3">
          <p className="text-sm font-medium text-[var(--adm-text)]">
            No {schema.singular.toLowerCase()} entries found
          </p>
          <p className="text-xs text-[var(--adm-text-muted)]">
            Create a new entry or adjust your search and filter settings.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="admin-btn-secondary mt-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add {schema.singular}
          </button>
        </div>
      ) : (
        <div className="admin-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--adm-border)] bg-[var(--adm-surface)] text-[11px] font-medium uppercase tracking-wider text-[var(--adm-text-muted)]">
                  {canReorder && <th className="w-10 py-2.5 pl-3 pr-1">#</th>}
                  <th className="py-2.5 px-4">{schema.singular}</th>
                  <th className="py-2.5 px-4 hidden md:table-cell">Details</th>
                  {schema.supportsStatus && <th className="py-2.5 px-4 w-32">Status</th>}
                  <th className="py-2.5 px-4 text-right w-40">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)] text-sm">
                {displayedItems.map((item, idx) => {
                  const thumb = schema.getThumbnail?.(item);
                  return (
                    <tr
                      key={item._id}
                      draggable={canReorder}
                      onDragStart={() => setDragIdx(idx)}
                      onDragOver={(e) => {
                        if (canReorder) e.preventDefault();
                      }}
                      onDrop={() => canReorder && handleDrop(idx)}
                      className={`group transition-colors hover:bg-[var(--adm-surface)]/65 ${
                        dragIdx === idx ? "opacity-50" : ""
                      }`}
                    >
                      {canReorder && (
                        <td className="py-3 pl-3 pr-1 text-[var(--adm-text-subtle)]">
                          <span className="cursor-grab inline-flex" title="Drag to reorder">
                            <GripVertical className="w-4 h-4" />
                          </span>
                        </td>
                      )}

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {thumb && (
                            <img
                              src={resolveAssetUrl(thumb)}
                              alt=""
                              className="w-9 h-9 rounded object-cover border border-[var(--adm-border)] flex-shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-sm text-[var(--adm-text)] truncate">
                              {schema.getPrimaryTitle(item)}
                            </div>
                            <div className="text-xs text-[var(--adm-text-muted)] truncate md:hidden">
                              {schema.getSecondaryText(item)}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs text-[var(--adm-text-muted)] hidden md:table-cell">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="truncate max-w-md">
                            {schema.getSecondaryText(item)}
                          </span>
                          {item.isVisible === false && (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--adm-surface)] border border-[var(--adm-border)] text-[10px]">
                              Hidden
                            </span>
                          )}
                        </div>
                      </td>

                      {schema.supportsStatus && (
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border transition-colors ${
                              item.status === "published"
                                ? "bg-[var(--adm-success-soft)] border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/20"
                                : "bg-[var(--adm-warning-soft)] border-amber-500/25 text-amber-300 hover:bg-amber-500/20"
                            }`}
                            title="Click to toggle publish status"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.status === "published"
                                  ? "bg-emerald-400"
                                  : "bg-amber-400"
                              }`}
                            />
                            {item.status === "published" ? "Published" : "Draft"}
                          </button>
                        </td>
                      )}

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          {canReorder && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveItem(idx, -1)}
                                className="p-1.5 rounded text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] disabled:opacity-25"
                                title="Move up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === displayedItems.length - 1}
                                onClick={() => moveItem(idx, 1)}
                                className="p-1.5 rounded text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] disabled:opacity-25"
                                title="Move down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded text-[var(--adm-text-muted)] hover:text-red-400 hover:bg-[var(--adm-danger-soft)]"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-[var(--adm-border)] bg-[var(--adm-surface)]/50 flex items-center justify-between text-[11px] text-[var(--adm-text-muted)]">
            <span>
              Showing {displayedItems.length} of {items.length} entries
            </span>
            {canReorder && (
              <span className="hidden sm:inline">
                Drag rows or use arrows to change display order
              </span>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${schema.singular}` : `New ${schema.singular}`}
        subtitle={
          editingItem
            ? "Update fields and save changes to MongoDB."
            : "Unsaved entries auto-save locally until submitted."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {schema.fields.map(renderField)}

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[var(--adm-border)]">
            {!editingItem && (
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(draftKey);
                  setFormValues({ ...schema.defaultValues });
                }}
                className="admin-btn-ghost text-xs mr-auto"
              >
                Reset form
              </button>
            )}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="admin-btn-primary">
              {saving
                ? "Saving…"
                : editingItem
                ? "Save changes"
                : `Create ${schema.singular}`}
            </button>
          </div>
        </form>
      </AdminModal>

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
