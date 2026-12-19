import React, { useState, useEffect, useCallback } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  User, 
  Building, 
  Package, 
  Scale, 
  Loader2, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import adminService from '../../services/adminService';
import AdminSupportTicketDetails from './AdminSupportTicketDetails';

const STATUS_CONFIG = {
  OPEN: { label: 'Open', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  WAITING_FOR_CUSTOMER: { label: 'Awaiting Customer', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  WAITING_FOR_SELLER: { label: 'Awaiting Seller', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  RESOLVED: { label: 'Resolved', bg: 'bg-gray-100 text-gray-700 border-gray-300' },
  CLOSED: { label: 'Closed', bg: 'bg-gray-200 text-gray-600 border-gray-300' }
};

const DISPUTE_STATUS_CONFIG = {
  OPEN: { label: 'Open', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
  UNDER_REVIEW: { label: 'Under Review', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  SELLER_RESPONSE_PENDING: { label: 'Seller Pending', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  RESOLVED: { label: 'Resolved', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Rejected', bg: 'bg-gray-100 text-gray-700 border-gray-300' }
};

const CATEGORIES = [
  'ORDER_INQUIRY',
  'PAYMENT_ISSUE',
  'DELIVERY_DELAY',
  'DAMAGED_ITEM',
  'RETURN_REQUEST',
  'REFUND_STATUS',
  'ACCOUNT_ACCESS',
  'OTHER'
];

export default function AdminSupportTicketsView() {
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' or 'disputes'

  // Tickets state
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketPagination, setTicketPagination] = useState({ page: 1, limit: 10, totalPages: 1, totalTickets: 0 });
  const [ticketFilters, setTicketFilters] = useState({
    search: '',
    status: '',
    category: '',
    priority: '',
    assignedTo: ''
  });

  // Disputes state
  const [disputes, setDisputes] = useState([]);
  const [disputesLoading, setDisputesLoading] = useState(false);
  const [disputePagination, setDisputePagination] = useState({ page: 1, limit: 10, totalPages: 1, totalDisputes: 0 });
  const [disputeFilters, setDisputeFilters] = useState({
    search: '',
    status: '',
    reason: ''
  });

  // Support Analytics for KPI header
  const [analytics, setAnalytics] = useState(null);

  // Staff list for filter
  const [staffList, setStaffList] = useState([]);

  // Detail Modal
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Dispute resolution modal state
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [disputeResolutionDecision, setDisputeResolutionDecision] = useState('REFUND_CUSTOMER');
  const [disputeResolutionNotes, setDisputeResolutionNotes] = useState('');
  const [disputeRefundAmount, setDisputeRefundAmount] = useState('');
  const [disputeActionLoading, setDisputeActionLoading] = useState(false);

  // Fetch staff
  useEffect(() => {
    adminService.listStaff({ limit: 100 }).then(res => {
      const staff = res?.data?.staff || res?.staff || [];
      setStaffList(staff);
    }).catch(console.error);
  }, []);

  // Fetch KPI Analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const data = await adminService.getSupportAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load support analytics', err);
    }
  }, []);

  // Fetch Tickets
  const fetchTickets = useCallback(async (page = 1) => {
    try {
      setTicketsLoading(true);
      const params = {
        page,
        limit: ticketPagination.limit,
        search: ticketFilters.search || undefined,
        status: ticketFilters.status || undefined,
        category: ticketFilters.category || undefined,
        priority: ticketFilters.priority || undefined,
        assignedTo: ticketFilters.assignedTo || undefined
      };
      const res = await adminService.listAdminTickets(params);
      const items = res?.data?.tickets || res?.tickets || [];
      const meta = res?.data?.pagination || res?.pagination || { page: 1, totalPages: 1, total: items.length };
      setTickets(items);
      setTicketPagination(prev => ({
        ...prev,
        page: meta.page,
        totalPages: meta.totalPages || 1,
        totalTickets: meta.total || items.length
      }));
    } catch (err) {
      console.error('Failed to load tickets', err);
    } finally {
      setTicketsLoading(false);
    }
  }, [ticketFilters, ticketPagination.limit]);

  // Fetch Disputes
  const fetchDisputes = useCallback(async (page = 1) => {
    try {
      setDisputesLoading(true);
      const params = {
        page,
        limit: disputePagination.limit,
        search: disputeFilters.search || undefined,
        status: disputeFilters.status || undefined,
        reason: disputeFilters.reason || undefined
      };
      const res = await adminService.listAdminDisputes(params);
      const items = res?.data?.disputes || res?.disputes || [];
      const meta = res?.data?.pagination || res?.pagination || { page: 1, totalPages: 1, total: items.length };
      setDisputes(items);
      setDisputePagination(prev => ({
        ...prev,
        page: meta.page,
        totalPages: meta.totalPages || 1,
        totalDisputes: meta.total || items.length
      }));
    } catch (err) {
      console.error('Failed to load disputes', err);
    } finally {
      setDisputesLoading(false);
    }
  }, [disputeFilters, disputePagination.limit]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    if (activeTab === 'tickets') {
      fetchTickets(1);
    } else {
      fetchDisputes(1);
    }
  }, [activeTab, fetchTickets, fetchDisputes]);

  const handleTicketFilterChange = (key, value) => {
    setTicketFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleDisputeFilterChange = (key, value) => {
    setDisputeFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResolveDispute = async (e) => {
    e.preventDefault();
    if (!selectedDispute) return;
    try {
      setDisputeActionLoading(true);
      await adminService.resolveDispute(selectedDispute._id, {
        decision: disputeResolutionDecision,
        resolutionNotes: disputeResolutionNotes,
        refundAmountLKR: disputeRefundAmount ? parseFloat(disputeRefundAmount) : undefined
      });
      setSelectedDispute(null);
      setDisputeResolutionNotes('');
      setDisputeRefundAmount('');
      fetchDisputes(disputePagination.page);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to resolve dispute');
    } finally {
      setDisputeActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#25233A]">Customer Support Command</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
              Phase 4.5
            </span>
          </div>
          <p className="text-xs text-[#747287] mt-1">
            Resolve customer inquiries, coordinate vendor support escalations, and adjudicate marketplace disputes.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-[#DCD6F5] shadow-xs">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'tickets'
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'text-[#747287] hover:text-[#25233A]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Support Tickets
            {analytics?.totalTickets !== undefined && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'tickets' ? 'bg-white/20' : 'bg-gray-100 text-gray-700'}`}>
                {analytics.totalTickets}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('disputes')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'disputes'
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'text-[#747287] hover:text-[#25233A]'
            }`}
          >
            <Scale className="w-4 h-4" />
            Marketplace Disputes
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-[#747287] uppercase tracking-wider block">Total Inquiries</span>
          <p className="text-xl font-bold text-[#25233A] mt-1">
            {analytics?.totalTickets ?? '...'}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider block">Open Inquiries</span>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {analytics?.byStatus?.OPEN ?? '0'}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6655C8] uppercase tracking-wider block">In Progress</span>
          <p className="text-xl font-bold text-[#6655C8] mt-1">
            {analytics?.byStatus?.IN_PROGRESS ?? '0'}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider block">Awaiting Action</span>
          <p className="text-xl font-bold text-amber-600 mt-1">
            {(analytics?.byStatus?.WAITING_FOR_CUSTOMER || 0) + (analytics?.byStatus?.WAITING_FOR_SELLER || 0)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#DCD6F5] shadow-xs">
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block">Resolved Cases</span>
          <p className="text-xl font-bold text-gray-800 mt-1">
            {analytics?.byStatus?.RESOLVED ?? '0'}
          </p>
        </div>
      </div>

      {/* TAB 1: SUPPORT TICKETS */}
      {activeTab === 'tickets' && (
        <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-xs overflow-hidden">
          {/* Filter Toolbar */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap gap-2.5 items-center justify-between">
            <div className="flex flex-wrap gap-2.5 items-center flex-1 min-w-[280px]">
              {/* Search */}
              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-[#747287] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Ticket ID, Customer, Order..."
                  value={ticketFilters.search}
                  onChange={(e) => handleTicketFilterChange('search', e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-gray-200 focus:outline-hidden focus:border-[#6655C8] bg-white text-[#25233A]"
                />
              </div>

              {/* Status */}
              <select
                value={ticketFilters.status}
                onChange={(e) => handleTicketFilterChange('status', e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="">All Statuses</option>
                {Object.keys(STATUS_CONFIG).map(st => (
                  <option key={st} value={st}>{STATUS_CONFIG[st].label}</option>
                ))}
              </select>

              {/* Category */}
              <select
                value={ticketFilters.category}
                onChange={(e) => handleTicketFilterChange('category', e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              {/* Priority */}
              <select
                value={ticketFilters.priority}
                onChange={(e) => handleTicketFilterChange('priority', e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>

              {/* Assigned Staff */}
              <select
                value={ticketFilters.assignedTo}
                onChange={(e) => handleTicketFilterChange('assignedTo', e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="">All Assigned Staff</option>
                {staffList.map(s => (
                  <option key={s._id} value={s._id}>{s.name || s.email}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setTicketFilters({ search: '', status: '', category: '', priority: '', assignedTo: '' });
                fetchTickets(1);
              }}
              className="p-1.5 text-[#747287] hover:text-[#25233A] hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-colors"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Tickets Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F0FF]/50 text-[#747287] uppercase text-[10px] font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3">Ticket ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Subject / Category</th>
                  <th className="px-4 py-3">Order / Seller</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[#25233A]">
                {ticketsLoading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-[#747287]">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                      Loading tickets...
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-[#747287]">
                      No support tickets found matching criteria.
                    </td>
                  </tr>
                ) : (
                  tickets.map(ticket => (
                    <tr key={ticket._id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-[#6655C8]">
                        {ticket.ticketNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{ticket.customer?.fullName || 'Customer'}</div>
                        <div className="text-[10px] text-[#747287]">{ticket.customer?.email}</div>
                      </td>
                      <td className="px-4 py-3 max-w-[200px]">
                        <div className="font-medium truncate">{ticket.subject}</div>
                        <div className="text-[10px] text-[#747287]">{ticket.category}</div>
                      </td>
                      <td className="px-4 py-3">
                        {ticket.order ? (
                          <span className="font-mono text-[11px] text-[#6655C8]">
                            {ticket.order?.orderNumber || 'Order'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-gray-400">—</span>
                        )}
                        {ticket.seller && (
                          <div className="text-[10px] text-[#6655C8]">
                            {ticket.seller?.shopName || 'Seller'}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          ticket.priority === 'URGENT' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          ticket.priority === 'HIGH' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                          ticket.priority === 'MEDIUM' ? 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' :
                          'bg-gray-100 text-gray-700 border-gray-200'
                        }`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          STATUS_CONFIG[ticket.status]?.bg || 'bg-gray-100 text-gray-700'
                        }`}>
                          {STATUS_CONFIG[ticket.status]?.label || ticket.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {ticket.assignedTo ? (
                          <span className="font-medium text-[#25233A]">
                            {ticket.assignedTo?.name || ticket.assignedTo?.email || 'Officer'}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#747287]">
                        {new Date(ticket.updatedAt).toLocaleDateString('en-GB', { timeZone: 'Asia/Colombo' })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedTicketId(ticket._id)}
                          className="px-2.5 py-1 text-xs font-medium text-[#6655C8] bg-[#F3F0FF] hover:bg-[#6655C8] hover:text-white rounded-lg transition-colors border border-[#DCD6F5]"
                        >
                          View & Respond
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-[#747287]">
            <span>
              Showing {tickets.length} of {ticketPagination.totalTickets} tickets
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={ticketPagination.page <= 1}
                onClick={() => fetchTickets(ticketPagination.page - 1)}
                className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {ticketPagination.page} of {ticketPagination.totalPages}
              </span>
              <button
                disabled={ticketPagination.page >= ticketPagination.totalPages}
                onClick={() => fetchTickets(ticketPagination.page + 1)}
                className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DISPUTES MANAGEMENT */}
      {activeTab === 'disputes' && (
        <div className="bg-white rounded-2xl border border-[#DCD6F5] shadow-xs overflow-hidden">
          {/* Dispute filter toolbar */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap gap-2.5 items-center justify-between">
            <div className="flex flex-wrap gap-2.5 items-center flex-1 min-w-[280px]">
              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-[#747287] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Dispute ID, Customer, Order..."
                  value={disputeFilters.search}
                  onChange={(e) => handleDisputeFilterChange('search', e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-gray-200 focus:outline-hidden focus:border-[#6655C8] bg-white text-[#25233A]"
                />
              </div>

              <select
                value={disputeFilters.status}
                onChange={(e) => handleDisputeFilterChange('status', e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
              >
                <option value="">All Statuses</option>
                {Object.keys(DISPUTE_STATUS_CONFIG).map(st => (
                  <option key={st} value={st}>{DISPUTE_STATUS_CONFIG[st].label}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setDisputeFilters({ search: '', status: '', reason: '' });
                fetchDisputes(1);
              }}
              className="p-1.5 text-[#747287] hover:text-[#25233A] hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Disputes Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F0FF]/50 text-[#747287] uppercase text-[10px] font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3">Dispute ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Order Ref</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Disputed Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[#25233A]">
                {disputesLoading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-[#747287]">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#6655C8] mb-2" />
                      Loading disputes...
                    </td>
                  </tr>
                ) : disputes.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-[#747287]">
                      No active marketplace disputes.
                    </td>
                  </tr>
                ) : (
                  disputes.map(disp => (
                    <tr key={disp._id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-[#6655C8]">
                        {disp.disputeNumber || disp._id.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{disp.customer?.fullName || 'Customer'}</div>
                        <div className="text-[10px] text-[#747287]">{disp.customer?.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{disp.seller?.shopName || 'Seller'}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#6655C8]">
                        {disp.order?.orderNumber || (typeof disp.order === 'string' ? disp.order.slice(0, 8) : 'Order')}
                      </td>
                      <td className="px-4 py-3 max-w-[180px]">
                        <div className="font-medium truncate">{disp.reason}</div>
                        <div className="text-[10px] text-[#747287] truncate">{disp.customerStatement}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#25233A]">
                        {disp.disputedAmount ? `Rs. ${disp.disputedAmount.toLocaleString()}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          DISPUTE_STATUS_CONFIG[disp.status]?.bg || 'bg-gray-100 text-gray-700'
                        }`}>
                          {DISPUTE_STATUS_CONFIG[disp.status]?.label || disp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#747287]">
                        {new Date(disp.createdAt).toLocaleDateString('en-GB', { timeZone: 'Asia/Colombo' })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedDispute(disp);
                            setDisputeRefundAmount(disp.disputedAmount ? String(disp.disputedAmount) : '');
                          }}
                          className="px-2.5 py-1 text-xs font-medium text-[#6655C8] bg-[#F3F0FF] hover:bg-[#6655C8] hover:text-white rounded-lg transition-colors border border-[#DCD6F5]"
                        >
                          Review & Adjudicate
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-[#747287]">
            <span>
              Showing {disputes.length} of {disputePagination.totalDisputes} disputes
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={disputePagination.page <= 1}
                onClick={() => fetchDisputes(disputePagination.page - 1)}
                className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {disputePagination.page} of {disputePagination.totalPages}
              </span>
              <button
                disabled={disputePagination.page >= disputePagination.totalPages}
                onClick={() => fetchDisputes(disputePagination.page + 1)}
                className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Details Modal */}
      {selectedTicketId && (
        <AdminSupportTicketDetails
          ticketId={selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          onUpdated={() => {
            fetchTickets(ticketPagination.page);
            fetchAnalytics();
          }}
        />
      )}

      {/* Dispute Adjudication Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-[#DCD6F5] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#6655C8]" />
                <h3 className="text-base font-bold text-[#25233A]">
                  Dispute Adjudication ({selectedDispute.disputeNumber || 'Review'})
                </h3>
              </div>
              <button
                onClick={() => setSelectedDispute(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                &times;
              </button>
            </div>

            <div className="p-3 bg-gray-50 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#747287]">Customer:</span>
                <span className="font-semibold text-[#25233A]">{selectedDispute.customer?.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#747287]">Seller:</span>
                <span className="font-semibold text-[#25233A]">{selectedDispute.seller?.shopName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#747287]">Reason:</span>
                <span className="font-semibold text-[#25233A]">{selectedDispute.reason}</span>
              </div>
              <div>
                <span className="text-[#747287] block mb-1">Customer Statement:</span>
                <p className="p-2 bg-white rounded border border-gray-200 text-[#25233A]">
                  {selectedDispute.customerStatement}
                </p>
              </div>
            </div>

            <form onSubmit={handleResolveDispute} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">Adjudication Decision</label>
                <select
                  value={disputeResolutionDecision}
                  onChange={(e) => setDisputeResolutionDecision(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                >
                  <option value="REFUND_CUSTOMER">Refund Customer in Full</option>
                  <option value="PARTIAL_REFUND">Issue Partial Refund to Customer</option>
                  <option value="RELEASE_TO_SELLER">Release Funds to Seller (Dismiss Dispute)</option>
                  <option value="NO_ACTION">No Financial Action Required</option>
                </select>
              </div>

              {(disputeResolutionDecision === 'REFUND_CUSTOMER' || disputeResolutionDecision === 'PARTIAL_REFUND') && (
                <div>
                  <label className="text-xs font-semibold text-[#25233A] block mb-1">Refund Amount (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={disputeRefundAmount}
                    onChange={(e) => setDisputeRefundAmount(e.target.value)}
                    placeholder="E.g. 2500"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#25233A] block mb-1">
                  Adjudication Findings & Notes <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={disputeResolutionNotes}
                  onChange={(e) => setDisputeResolutionNotes(e.target.value)}
                  placeholder="State evidence evaluated, policy articles referenced, and rationale for decision..."
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDispute(null)}
                  className="px-4 py-2 text-xs font-medium text-[#747287] hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={disputeActionLoading || !disputeResolutionNotes.trim()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6655C8] hover:bg-[#5842BD] rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {disputeActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Confirm Adjudication
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
