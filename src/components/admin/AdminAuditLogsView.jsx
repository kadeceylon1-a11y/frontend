import { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/adminService.js';
import {
  ShieldCheck,
  Search,
  RefreshCw,
  Eye,
  X,
  Lock,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export default function AdminAuditLogsView() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');
  const [page, setPage] = useState(1);

  // Detail Modal
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (actionFilter) params.action = actionFilter;
      if (resourceFilter) params.resourceType = resourceFilter;

      const res = await adminService.listAuditLogs(params);
      setLogs(res.data?.logs || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to query audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, search, actionFilter, resourceFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-[#DCD6F5] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[#6655C8]" />
            <h2 className="text-base font-bold text-[#25233A]">Immutable Administrative Audit Ledger</h2>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Complete, append-only cryptographic event trail of all administrative operations, logins, approvals, and mutations.
          </p>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shrink-0">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          <span>Append-Only Immutability Enforced</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DCD6F5] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#747287] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search action, resource, or reason..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] placeholder-[#747287] focus:outline-hidden focus:border-[#6655C8]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          >
            <option value="">All Actions</option>
            <option value="USER_LOGIN">USER_LOGIN</option>
            <option value="ADMIN_STAFF_CREATED">ADMIN_STAFF_CREATED</option>
            <option value="ADMIN_STAFF_STATUS_UPDATED">ADMIN_STAFF_STATUS_UPDATED</option>
            <option value="SELLER_APPROVED">SELLER_APPROVED</option>
            <option value="SELLER_REJECTED">SELLER_REJECTED</option>
            <option value="PRODUCT_UPDATED">PRODUCT_UPDATED</option>
            <option value="ORDER_STATUS_UPDATED">ORDER_STATUS_UPDATED</option>
            <option value="PAYOUT_PROCESSED">PAYOUT_PROCESSED</option>
          </select>

          <select
            value={resourceFilter}
            onChange={(e) => {
              setResourceFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl text-xs text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
          >
            <option value="">All Resources</option>
            <option value="User">User</option>
            <option value="Seller">Seller</option>
            <option value="Product">Product</option>
            <option value="Order">Order</option>
            <option value="Settlement">Settlement</option>
            <option value="ReturnRequest">ReturnRequest</option>
          </select>

          <button
            onClick={fetchLogs}
            className="p-2 border border-[#DCD6F5] rounded-xl hover:bg-[#F3F0FF] text-[#747287] hover:text-[#6655C8]"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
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
                <th className="py-3 px-4 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold">Operator</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Resource</th>
                <th className="py-3 px-4 font-semibold">Mandatory Reason / Notes</th>
                <th className="py-3 px-4 font-semibold">IP Address</th>
                <th className="py-3 px-4 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD6F5]/60 text-[#25233A]">
              {loading && logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#747287]">
                    Querying audit records...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#747287]">
                    No audit records match the current query criteria.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-[#F3F0FF]/30 transition-colors">
                    <td className="py-3 px-4 text-[#747287] font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">
                      {log.user?.name || log.user?.email || 'System Operation'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#6655C8] font-semibold text-[10px] border border-[#DCD6F5]">
                        {log.userRole || 'SYSTEM'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] font-bold text-[#25233A]">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-[#747287] whitespace-nowrap">
                      <span className="font-medium text-[#25233A]">{log.resourceType}</span>
                      {log.resourceId && (
                        <span className="font-mono text-[10px] text-[#747287] ml-1">
                          #{log.resourceId.slice(-6)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#747287] max-w-xs truncate" title={log.reason}>
                      {log.reason || '—'}
                    </td>
                    <td className="py-3 px-4 text-[#747287] font-mono text-[11px] whitespace-nowrap">
                      {log.ipAddress || 'Internal'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-1.5 rounded-lg text-[#747287] hover:text-[#6655C8] hover:bg-[#F3F0FF] transition-colors"
                        title="View Detailed Payload"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {meta && meta.totalPages > 1 && (
          <div className="p-4 border-t border-[#DCD6F5] flex items-center justify-between text-xs text-[#747287]">
            <div>
              Showing page <span className="font-bold text-[#25233A]">{meta.page}</span> of{' '}
              <span className="font-bold text-[#25233A]">{meta.totalPages}</span> ({meta.total} records)
            </div>
            <div className="flex items-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1.5 border border-[#DCD6F5] rounded-lg hover:bg-[#F3F0FF] disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-2.5 py-1.5 border border-[#DCD6F5] rounded-lg hover:bg-[#F3F0FF] disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-2xl max-w-2xl w-full overflow-hidden animate-fade-in max-h-[85vh] flex flex-col">
            <div className="p-5 border-b border-[#DCD6F5] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-[#6655C8]" />
                <h3 className="text-sm font-bold text-[#25233A]">
                  Audit Record: {selectedLog.action}
                </h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg text-[#747287] hover:bg-[#F3F0FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto text-xs flex-1">
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#F8F8FC] rounded-xl border border-[#DCD6F5]">
                <div>
                  <span className="text-[#747287] block text-[10px]">Log Record ID:</span>
                  <span className="font-mono text-[#25233A]">{selectedLog._id}</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px]">Timestamp:</span>
                  <span className="text-[#25233A]">{new Date(selectedLog.createdAt).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px]">Operator:</span>
                  <span className="font-semibold text-[#25233A]">{selectedLog.user?.name || selectedLog.user?.email || 'System'}</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px]">Role / Context:</span>
                  <span className="text-[#6655C8] font-bold">{selectedLog.userRole}</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px]">Resource Affected:</span>
                  <span className="text-[#25233A]">{selectedLog.resourceType} (#{selectedLog.resourceId || 'N/A'})</span>
                </div>
                <div>
                  <span className="text-[#747287] block text-[10px]">Client IP / Agent:</span>
                  <span className="font-mono text-[#25233A] truncate block" title={selectedLog.userAgent}>
                    {selectedLog.ipAddress || 'Internal'}
                  </span>
                </div>
              </div>

              {selectedLog.reason && (
                <div>
                  <h4 className="font-bold text-[#25233A] mb-1">Mandatory Operational Reason</h4>
                  <div className="p-3 bg-amber-50/50 border border-amber-200 rounded-xl text-amber-900">
                    {selectedLog.reason}
                  </div>
                </div>
              )}

              {selectedLog.previousState && (
                <div>
                  <h4 className="font-bold text-[#25233A] mb-1">Previous State (Before Mutation)</h4>
                  <pre className="p-3 bg-[#25233A] text-purple-200 rounded-xl overflow-x-auto text-[11px] font-mono">
                    {JSON.stringify(selectedLog.previousState, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.newState && (
                <div>
                  <h4 className="font-bold text-[#25233A] mb-1">New State (After Mutation)</h4>
                  <pre className="p-3 bg-[#25233A] text-emerald-300 rounded-xl overflow-x-auto text-[11px] font-mono">
                    {JSON.stringify(selectedLog.newState, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div>
                  <h4 className="font-bold text-[#25233A] mb-1">Payload Metadata</h4>
                  <pre className="p-3 bg-[#F8F8FC] border border-[#DCD6F5] rounded-xl overflow-x-auto text-[11px] font-mono text-[#25233A]">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#DCD6F5] flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-[#6655C8] hover:bg-[#5846B7] text-white text-xs font-semibold rounded-xl"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
