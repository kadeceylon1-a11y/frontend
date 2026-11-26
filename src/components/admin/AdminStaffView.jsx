import { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Users,
  UserPlus,
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  X,
  Lock,
  Mail,
  User,
  Phone
} from 'lucide-react';

const STAFF_ROLES = [
  { value: 'ADMIN', label: 'Admin (Operations Manager)' },
  { value: 'FINANCE_MANAGER', label: 'Finance Manager (Ledger & Settlements)' },
  { value: 'SELLER_VERIFICATION_OFFICER', label: 'Seller Verification Officer (KYC)' },
  { value: 'ORDER_MANAGER', label: 'Order Manager (Fulfillment & Shipping)' },
  { value: 'CUSTOMER_SUPPORT_OFFICER', label: 'Customer Support Officer (Disputes)' },
  { value: 'MARKETPLACE_STAFF', label: 'Marketplace Staff (General Operations)' }
];

export default function AdminStaffView() {
  const { user: currentAdmin, isSuperAdmin } = useAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal States
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'ADMIN'
  });

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [targetStaff, setTargetStaff] = useState(null);
  const [newStatus, setNewStatus] = useState('ACTIVE');
  const [statusReason, setStatusReason] = useState('');

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await adminService.listStaff(params);
      setStaff(res.data?.staff || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to load staff list');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');
    try {
      await adminService.createStaff(createForm);
      setCreateModalOpen(false);
      setCreateForm({ name: '', email: '', password: '', phone: '', role: 'ADMIN' });
      await fetchStaff();
    } catch (err) {
      setCreateError(err?.response?.data?.message || err.message || 'Failed to create staff account');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenStatusModal = (member) => {
    setTargetStaff(member);
    setNewStatus(member.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE');
    setStatusReason('');
    setStatusError('');
    setStatusModalOpen(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusReason.trim() || statusReason.trim().length < 5) {
      setStatusError('A mandatory reason of at least 5 characters is required.');
      return;
    }

    setStatusLoading(true);
    setStatusError('');
    try {
      await adminService.updateStaffStatus(targetStaff._id, {
        status: newStatus,
        reason: statusReason
      });
      setStatusModalOpen(false);
      await fetchStaff();
    } catch (err) {
      setStatusError(err?.response?.data?.message || err.message || 'Failed to update status');
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-[#DCD6F5] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-[#6655C8]" />
            <h2 className="text-base font-bold text-[#25233A]">Staff & Administrative RBAC</h2>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Manage administrative officers, departmental permissions, and account statuses.
          </p>
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl shadow-xs transition-all shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Provision Staff Account</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] placeholder-[#747287] focus:outline-hidden focus:border-[#6655C8]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          >
            <option value="">All Roles</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            {STAFF_ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <button
            onClick={fetchStaff}
            className="p-2 border border-[#DCD6F5] rounded-xl hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8]"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-xs overflow-hidden">
        {error && (
          <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F8FC] border-b border-[#DCD6F5] text-[#747287]">
              <tr>
                <th className="py-3 px-4 font-semibold">Staff Member</th>
                <th className="py-3 px-4 font-semibold">Email & Phone</th>
                <th className="py-3 px-4 font-semibold">Role & Permissions</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Last Login</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD6F5]/60 text-[#25233A]">
              {loading && staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#747287]">
                    Loading staff directory...
                  </td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#747287]">
                    No staff accounts match the selected filters.
                  </td>
                </tr>
              ) : (
                staff.map((member) => {
                  const isSelf = member._id === currentAdmin?._id;
                  const isPrimarySuperAdmin = member.role === 'SUPER_ADMIN';

                  return (
                    <tr key={member._id} className="hover:bg-[#F3F0FF]/30 transition-colors">
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center space-x-2">
                          <div className="w-7 h-7 rounded-lg bg-[#F3F0FF] text-[#6655C8] font-bold flex items-center justify-center text-xs">
                            {member.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-[#25233A] flex items-center gap-1.5">
                              <span>{member.name}</span>
                              {isSelf && (
                                <span className="text-[10px] bg-purple-100 text-[#6655C8] px-1.5 py-0.2 rounded font-mono">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[#747287]">
                              Added {new Date(member.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-[#25233A] font-mono text-[11px]">{member.email}</div>
                        <div className="text-[#747287] text-[10px]">{member.phone || 'No phone'}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#6655C8] font-semibold text-[10px] border border-[#DCD6F5]">
                          {member.role.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {member.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-semibold border border-rose-200">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>Suspended</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-[#747287] font-mono text-[11px]">
                        {member.lastLoginAt ? (
                          new Date(member.lastLoginAt).toLocaleString()
                        ) : (
                          <span className="flex items-center gap-1 text-[#747287]/60">
                            <Clock className="w-3 h-3" />
                            <span>Never</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isSuperAdmin && !isSelf && !isPrimarySuperAdmin ? (
                          <button
                            onClick={() => handleOpenStatusModal(member)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                              member.status === 'ACTIVE'
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            }`}
                          >
                            {member.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#747287]/50 italic">Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision Staff Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-[#DCD6F5] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-[#6655C8]" />
                <h3 className="text-sm font-bold text-[#25233A]">Provision Staff Account</h3>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 rounded-lg text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              {createError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Full Legal Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kasun Jayawardena"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Official Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder="officer@kadeceylon.lk"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Initial Password (min 8 chars)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="••••••••"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Contact Mobile Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="0771234567"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">Departmental RBAC Role</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                >
                  {STAFF_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2 border-t border-[#DCD6F5]">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-3 py-2 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#747287] hover:bg-[#F3F0FF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl shadow-xs transition-all disabled:opacity-50"
                >
                  {createLoading ? 'Provisioning...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status Modification Modal (Mandatory Reason) */}
      {statusModalOpen && targetStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-[#DCD6F5] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-[#6655C8]" />
                <h3 className="text-sm font-bold text-[#25233A]">Modify Staff Account Status</h3>
              </div>
              <button
                onClick={() => setStatusModalOpen(false)}
                className="p-1 rounded-lg text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="p-5 space-y-4">
              {statusError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                  {statusError}
                </div>
              )}

              <div className="p-3 bg-[#F8F8FC] rounded-xl border border-[#DCD6F5] text-xs space-y-1">
                <div>
                  <span className="font-semibold text-[#25233A]">Staff: </span>
                  <span>{targetStaff.name} ({targetStaff.email})</span>
                </div>
                <div>
                  <span className="font-semibold text-[#25233A]">Current Status: </span>
                  <span className={targetStaff.status === 'ACTIVE' ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                    {targetStaff.status}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#25233A]">Target New Status: </span>
                  <span className="font-bold text-[#6655C8]">{newStatus}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#25233A] mb-1">
                  Mandatory Audit Reason (min 5 characters) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Provide explicit operational or security justification..."
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                />
                <p className="text-[10px] text-[#747287] mt-1">
                  This action is permanent and recorded into the immutable append-only audit ledger.
                </p>
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2 border-t border-[#DCD6F5]">
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="px-3 py-2 rounded-xl border border-[#DCD6F5] text-xs font-semibold text-[#747287] hover:bg-[#F3F0FF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusLoading}
                  className={`px-4 py-2 text-white text-xs font-semibold rounded-xl shadow-xs transition-all disabled:opacity-50 ${
                    newStatus === 'SUSPENDED'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-[#6655C8] hover:bg-[#5846B7]'
                  }`}
                >
                  {statusLoading ? 'Updating...' : `Confirm ${newStatus}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
