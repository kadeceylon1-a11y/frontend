import { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
  ChevronRight,
  Package,
  Sparkles,
  RefreshCw,
  FolderTree,
  Sliders
} from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function CategoryManagementView({ onShowToast }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    parent: '',
    order: 0,
    isActive: true,
    attributes: []
  });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listAdminCategories({
        search: searchTerm.trim() || undefined,
        limit: 100
      });
      setCategories(res.data?.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      image: '',
      parent: '',
      order: 0,
      isActive: true,
      attributes: []
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      description: cat.description || '',
      image: cat.image || '',
      parent: cat.parent?._id || cat.parent || '',
      order: cat.order ?? 0,
      isActive: cat.isActive ?? true,
      attributes: Array.isArray(cat.attributes)
        ? cat.attributes.map((a) => ({
            name: a.name || '',
            label: a.label || '',
            type: a.type || 'text',
            optionsStr: Array.isArray(a.options) ? a.options.join(', ') : '',
            isRequired: a.isRequired ?? false,
            placeholder: a.placeholder || '',
            unit: a.unit || ''
          }))
        : []
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleAddAttribute = () => {
    setFormData((prev) => ({
      ...prev,
      attributes: [
        ...prev.attributes,
        {
          name: '',
          label: '',
          type: 'text',
          optionsStr: '',
          isRequired: false,
          placeholder: '',
          unit: ''
        }
      ]
    }));
  };

  const handleRemoveAttribute = (index) => {
    setFormData((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((_, idx) => idx !== index)
    }));
  };

  const handleAttributeChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.attributes];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, attributes: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setModalError('Category name is required.');
      return;
    }

    setModalLoading(true);
    setModalError('');

    try {
      // Format attributes
      const formattedAttributes = formData.attributes.map((attr) => ({
        name: attr.name.trim(),
        label: attr.label.trim() || attr.name.trim(),
        type: attr.type,
        options: attr.type === 'select'
          ? attr.optionsStr.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        isRequired: Boolean(attr.isRequired),
        placeholder: attr.placeholder?.trim() || '',
        unit: attr.unit?.trim() || ''
      }));

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        parent: formData.parent ? formData.parent : null,
        order: Number(formData.order) || 0,
        isActive: Boolean(formData.isActive),
        attributes: formattedAttributes
      };

      if (editingCategory) {
        await adminService.updateAdminCategory(editingCategory._id, payload);
        onShowToast?.(`Category "${payload.name}" updated successfully!`, 'success');
      } else {
        await adminService.createAdminCategory(payload);
        onShowToast?.(`Category "${payload.name}" created successfully!`, 'success');
      }

      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to save category');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
      return;
    }

    try {
      await adminService.deleteAdminCategory(cat._id);
      onShowToast?.(`Category "${cat.name}" deleted successfully.`, 'success');
      fetchCategories();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete category';
      onShowToast?.(msg, 'error');
      alert(`Conflict: ${msg}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#25233A] tracking-tight">
              Marketplace Categories & Dynamic Attributes
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              {categories.length} Categories
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Configure hierarchical departments and specify dynamic attribute schemas that enforce required product fields.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchCategories}
            disabled={loading}
            className="p-2 rounded-xl border border-[#DCD6F5] bg-white text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-all shadow-xs"
            title="Refresh categories"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#6655C8]' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Category</span>
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#747287]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search categories by name..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#DCD6F5] bg-[#F8F8FC] text-[#25233A] placeholder-[#747287] focus:bg-white focus:ring-2 focus:ring-[#6655C8] outline-hidden"
          />
        </div>
      </div>

      {/* Category Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl overflow-hidden shadow-xs">
        {error ? (
          <div className="p-8 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
            <div className="text-sm font-bold text-[#25233A]">{error}</div>
            <button
              onClick={fetchCategories}
              className="px-4 py-1.5 rounded-xl bg-[#6655C8] text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto" />
            <span className="text-xs text-[#747287]">Loading category schemas...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FolderTree className="w-12 h-12 text-[#DCD6F5] mx-auto" />
            <h3 className="font-extrabold text-[#25233A] text-base">No categories found</h3>
            <p className="text-xs text-[#747287]">Get started by creating your first marketplace department.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold text-[#747287] uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-12 text-center">Order</th>
                  <th className="py-3.5 px-4">Category Name & Slug</th>
                  <th className="py-3.5 px-4">Parent Department</th>
                  <th className="py-3.5 px-4">Dynamic Attributes</th>
                  <th className="py-3.5 px-4">Linked Products</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD6F5] text-xs">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#F8F8FC] transition-colors">
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-[#747287]">
                      {cat.order ?? 0}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#25233A] text-sm">{cat.name}</div>
                      <div className="font-mono text-[10px] text-[#747287]">/{cat.slug}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {cat.parent ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#6655C8] font-semibold text-[10px]">
                          {cat.parent.name || 'Subcategory'}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#747287] font-semibold">Root Department</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-[#6655C8] border border-purple-200">
                        <Sliders className="w-3 h-3" />
                        <span>{cat.attributesCount || cat.attributes?.length || 0} Attributes</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#25233A]">
                      <span className="inline-flex items-center space-x-1">
                        <Package className="w-3.5 h-3.5 text-[#747287]" />
                        <span>{cat.productCount ?? 0}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {cat.isActive ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600">
                          Disabled
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(cat)}
                          className="p-1.5 rounded-lg text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                          title="Edit Category & Attributes"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1.5 rounded-lg text-[#747287] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Safe Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT CATEGORY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="bg-white border border-[#DCD6F5] rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#DCD6F5] bg-[#F8F8FC] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#6655C8] text-white flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[#25233A] text-base">
                    {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Category'}
                  </h3>
                  <span className="text-[11px] text-[#747287]">
                    Specify department hierarchy and dynamic product attribute schemas
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {modalError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ceylon Spices & Teas"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">
                    Parent Category (Optional)
                  </label>
                  <select
                    value={formData.parent}
                    onChange={(e) => setFormData({ ...formData, parent: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                  >
                    <option value="">None (Top-Level Category)</option>
                    {categories
                      .filter((c) => !editingCategory || c._id !== editingCategory._id)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Department scope and details..."
                  rows={2}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#25233A] mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="isActiveToggle"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded text-[#6655C8] focus:ring-[#6655C8]"
                  />
                  <label htmlFor="isActiveToggle" className="text-xs font-bold text-[#25233A]">
                    Active on Storefront
                  </label>
                </div>
              </div>

              {/* DYNAMIC ATTRIBUTES BUILDER */}
              <div className="space-y-3 pt-4 border-t border-[#DCD6F5]">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-xs text-[#25233A] uppercase tracking-wider flex items-center space-x-1.5">
                      <Sliders className="w-4 h-4 text-[#6655C8]" />
                      <span>Dynamic Product Attributes Schema</span>
                    </h4>
                    <p className="text-[11px] text-[#747287]">
                      Attributes configured here are required or optional on seller product creation forms.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAttribute}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] hover:bg-[#6655C8] hover:text-white text-xs font-bold transition-all shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Attribute</span>
                  </button>
                </div>

                {formData.attributes.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F8F8FC] border border-[#DCD6F5] text-center text-xs text-[#747287]">
                    No dynamic attributes defined yet. Click &quot;Add Attribute&quot; to require category-specific fields.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formData.attributes.map((attr, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-[#DCD6F5] bg-[#F8F8FC] space-y-3 relative"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-[#747287] uppercase mb-0.5">
                              System Key (e.g. caratWeight)
                            </label>
                            <input
                              type="text"
                              required
                              value={attr.name}
                              onChange={(e) => handleAttributeChange(idx, 'name', e.target.value)}
                              placeholder="attributeKey"
                              className="w-full text-xs p-2 rounded-lg border border-[#DCD6F5] bg-white font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-[#747287] uppercase mb-0.5">
                              Display Label
                            </label>
                            <input
                              type="text"
                              required
                              value={attr.label}
                              onChange={(e) => handleAttributeChange(idx, 'label', e.target.value)}
                              placeholder="e.g. Carat Weight"
                              className="w-full text-xs p-2 rounded-lg border border-[#DCD6F5] bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-[#747287] uppercase mb-0.5">
                              Field Type
                            </label>
                            <select
                              value={attr.type}
                              onChange={(e) => handleAttributeChange(idx, 'type', e.target.value)}
                              className="w-full text-xs p-2 rounded-lg border border-[#DCD6F5] bg-white"
                            >
                              <option value="text">Text (String)</option>
                              <option value="number">Numeric (Number)</option>
                              <option value="select">Dropdown Select (Enum)</option>
                              <option value="boolean">Boolean (True/False)</option>
                            </select>
                          </div>
                        </div>

                        {attr.type === 'select' && (
                          <div>
                            <label className="block text-[10px] font-bold text-[#747287] uppercase mb-0.5">
                              Select Options (Comma-separated)
                            </label>
                            <input
                              type="text"
                              value={attr.optionsStr}
                              onChange={(e) => handleAttributeChange(idx, 'optionsStr', e.target.value)}
                              placeholder="e.g. Alba, C5 Special, M4, Organic"
                              className="w-full text-xs p-2 rounded-lg border border-[#DCD6F5] bg-white"
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between text-xs pt-1">
                          <div className="flex items-center space-x-4">
                            <label className="flex items-center space-x-1.5 font-bold text-[#25233A]">
                              <input
                                type="checkbox"
                                checked={attr.isRequired}
                                onChange={(e) => handleAttributeChange(idx, 'isRequired', e.target.checked)}
                                className="rounded text-[#6655C8]"
                              />
                              <span>Mandatory Requirement</span>
                            </label>
                            {attr.type === 'number' && (
                              <input
                                type="text"
                                value={attr.unit}
                                onChange={(e) => handleAttributeChange(idx, 'unit', e.target.value)}
                                placeholder="Unit (e.g. ct, g)"
                                className="text-xs p-1 rounded border border-[#DCD6F5] bg-white w-20"
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveAttribute(idx)}
                            className="text-xs text-rose-600 hover:text-rose-800 font-bold"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-[#DCD6F5]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={modalLoading}
                  className="px-4 py-2 rounded-xl border border-[#DCD6F5] text-xs font-bold text-[#747287] hover:bg-[#F3F0FF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all"
                >
                  {modalLoading ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
