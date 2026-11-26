import { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
  ExternalLink,
  Package,
  Layers,
  RefreshCw,
  Globe
} from 'lucide-react';
import adminService from '../../services/adminService.js';

export default function BrandManagementView({ onShowToast }) {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    logo: '',
    website: '',
    categories: [],
    isActive: true
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [brandRes, catRes] = await Promise.all([
        adminService.listAdminBrands({
          search: searchTerm.trim() || undefined,
          limit: 100
        }),
        adminService.listAdminCategories({ limit: 100 })
      ]);
      setBrands(brandRes.data?.brands || []);
      setCategories(catRes.data?.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch brands');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenCreateModal = () => {
    setEditingBrand(null);
    setFormData({
      name: '',
      description: '',
      logo: '',
      website: '',
      categories: [],
      isActive: true
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (b) => {
    setEditingBrand(b);
    setFormData({
      name: b.name || '',
      description: b.description || '',
      logo: b.logo || '',
      website: b.website || '',
      categories: Array.isArray(b.categories) ? b.categories.map((c) => (c._id || c)) : [],
      isActive: b.isActive ?? true
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleCategoryToggle = (catId) => {
    setFormData((prev) => {
      const current = prev.categories || [];
      if (current.includes(catId)) {
        return { ...prev, categories: current.filter((id) => id !== catId) };
      } else {
        return { ...prev, categories: [...current, catId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setModalError('Brand name is required.');
      return;
    }

    setModalLoading(true);
    setModalError('');

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        logo: formData.logo.trim(),
        website: formData.website.trim(),
        categories: formData.categories,
        isActive: Boolean(formData.isActive)
      };

      if (editingBrand) {
        await adminService.updateAdminBrand(editingBrand._id, payload);
        onShowToast?.(`Brand "${payload.name}" updated successfully!`, 'success');
      } else {
        await adminService.createAdminBrand(payload);
        onShowToast?.(`Brand "${payload.name}" registered successfully!`, 'success');
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to save brand');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteBrand = async (b) => {
    if (!window.confirm(`Are you sure you want to delete brand "${b.name}"?`)) {
      return;
    }

    try {
      await adminService.deleteAdminBrand(b._id);
      onShowToast?.(`Brand "${b.name}" deleted successfully.`, 'success');
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete brand';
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
              Curated Brands & Artisan Houses
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              {brands.length} Brands
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Manage authenticated brands, verify provenance trademarks, and associate brands with approved departments.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 rounded-xl border border-[#DCD6F5] bg-white text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-all shadow-xs"
            title="Refresh brands"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#6655C8]' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Brand</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl p-4 shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#747287]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search brands by name..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#DCD6F5] bg-[#F8F8FC] text-[#25233A] placeholder-[#747287] focus:bg-white focus:ring-2 focus:ring-[#6655C8] outline-hidden"
          />
        </div>
      </div>

      {/* Brands Grid / Table */}
      <div className="bg-white border border-[#DCD6F5] rounded-3xl overflow-hidden shadow-xs">
        {error ? (
          <div className="p-8 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
            <div className="text-sm font-bold text-[#25233A]">{error}</div>
            <button
              onClick={fetchData}
              className="px-4 py-1.5 rounded-xl bg-[#6655C8] text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#6655C8] border-t-transparent rounded-full animate-spin mx-auto" />
            <span className="text-xs text-[#747287]">Loading verified brands...</span>
          </div>
        ) : brands.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Sparkles className="w-12 h-12 text-[#DCD6F5] mx-auto" />
            <h3 className="font-extrabold text-[#25233A] text-base">No brands found</h3>
            <p className="text-xs text-[#747287]">Register verified artisan brands and manufacturer houses.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCD6F5] bg-[#F8F8FC] text-[11px] font-bold text-[#747287] uppercase tracking-wider">
                  <th className="py-3.5 px-4">Brand & Logo</th>
                  <th className="py-3.5 px-4">Associated Departments</th>
                  <th className="py-3.5 px-4">Website</th>
                  <th className="py-3.5 px-4">Catalog Products</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD6F5] text-xs">
                {brands.map((b) => (
                  <tr key={b._id} className="hover:bg-[#F8F8FC] transition-colors">
                    {/* Brand Logo & Name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        {b.logo ? (
                          <img
                            src={b.logo}
                            alt=""
                            className="w-10 h-10 rounded-xl object-contain border border-[#DCD6F5] p-1 bg-white shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold flex items-center justify-center text-sm shrink-0 border border-[#DCD6F5]">
                            {b.name?.[0]?.toUpperCase() || 'B'}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-[#25233A] text-sm">{b.name}</div>
                          <div className="font-mono text-[10px] text-[#747287]">/{b.slug}</div>
                        </div>
                      </div>
                    </td>

                    {/* Associated Categories */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {Array.isArray(b.categories) && b.categories.length > 0 ? (
                          b.categories.map((cat, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#6655C8] font-semibold text-[10px]"
                            >
                              {cat.name || 'Category'}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-[#747287]">Universal / All</span>
                        )}
                      </div>
                    </td>

                    {/* Website */}
                    <td className="py-3.5 px-4">
                      {b.website ? (
                        <a
                          href={b.website.startsWith('http') ? b.website : `https://${b.website}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 text-[#6655C8] hover:underline font-mono text-[11px]"
                        >
                          <span>Website</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[#747287]">—</span>
                      )}
                    </td>

                    {/* Catalog Products */}
                    <td className="py-3.5 px-4 font-bold text-[#25233A]">
                      <span className="inline-flex items-center space-x-1">
                        <Package className="w-3.5 h-3.5 text-[#747287]" />
                        <span>{b.productCount ?? 0}</span>
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {b.isActive ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600">
                          Disabled
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(b)}
                          className="p-1.5 rounded-lg text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                          title="Edit Brand"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBrand(b)}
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

      {/* CREATE / EDIT BRAND MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="bg-white border border-[#DCD6F5] rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#DCD6F5] bg-[#F8F8FC] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#6655C8] text-white flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[#25233A] text-base">
                    {editingBrand ? `Edit Brand: ${editingBrand.name}` : 'Register New Brand'}
                  </h3>
                  <span className="text-[11px] text-[#747287]">
                    Associate brand with approved marketplace categories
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
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {modalError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Brand Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Royal Ruhuna"
                  className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">Brand Logo URL</label>
                <input
                  type="text"
                  value={formData.logo}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  placeholder="https://.../brand-logo.png"
                  className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">Official Website</label>
                <input
                  type="text"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://brand.lk"
                  className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">Brand Story & Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Heritage, craftsmanship, authenticity notes..."
                  rows={3}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#DCD6F5] focus:ring-2 focus:ring-[#6655C8] outline-hidden"
                />
              </div>

              {/* Category Association Multi-Select */}
              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1.5">
                  Associated Departments
                </label>
                <div className="max-h-36 overflow-y-auto p-3 rounded-xl border border-[#DCD6F5] bg-[#F8F8FC] space-y-1.5">
                  {categories.map((c) => (
                    <label key={c._id} className="flex items-center space-x-2 text-xs font-semibold text-[#25233A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.categories.includes(c._id)}
                        onChange={() => handleCategoryToggle(c._id)}
                        className="rounded text-[#6655C8] focus:ring-[#6655C8]"
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="brandActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#6655C8] focus:ring-[#6655C8]"
                />
                <label htmlFor="brandActiveToggle" className="text-xs font-bold text-[#25233A]">
                  Active & Enabled for Listing
                </label>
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
                  {modalLoading ? 'Saving...' : editingBrand ? 'Update Brand' : 'Register Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
