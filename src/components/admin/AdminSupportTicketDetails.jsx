import React, { useState, useEffect, useCallback } from 'react';
import { 
  X, 
  MessageSquare, 
  User, 
  Clock, 
  Lock, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Building, 
  Package, 
  ShieldAlert,
  Loader2,
  RefreshCw,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import adminService from '../../services/adminService';

const STATUS_CONFIG = {
  OPEN: { label: 'Open', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  WAITING_FOR_CUSTOMER: { label: 'Awaiting Customer', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
  WAITING_FOR_SELLER: { label: 'Awaiting Seller', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  RESOLVED: { label: 'Resolved', bg: 'bg-gray-100 text-gray-700 border-gray-300' },
  CLOSED: { label: 'Closed', bg: 'bg-gray-200 text-gray-600 border-gray-300' }
};

const PRIORITY_CONFIG = {
  LOW: { label: 'Low', bg: 'bg-gray-100 text-gray-700 border-gray-200' },
  MEDIUM: { label: 'Medium', bg: 'bg-[#F3F0FF] text-[#6655C8] border-[#DCD6F5]' },
  HIGH: { label: 'High', bg: 'bg-amber-50 text-amber-800 border-amber-200' },
  URGENT: { label: 'Urgent', bg: 'bg-rose-50 text-rose-700 border-rose-200' }
};

export default function AdminSupportTicketDetails({ ticketId, onClose, onUpdated }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Staff list for assignment
  const [staffList, setStaffList] = useState([]);
  
  // Message composer
  const [messageText, setMessageText] = useState('');
  const [messageType, setMessageType] = useState('CUSTOMER_VISIBLE'); // 'CUSTOMER_VISIBLE' or 'INTERNAL_NOTE'
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [showAttachmentInput, setShowAttachmentInput] = useState(false);

  // Resolve Modal
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolveError, setResolveError] = useState('');

  const fetchTicket = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAdminTicketDetails(ticketId);
      setTicket(data);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load ticket details');
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  const fetchStaff = async () => {
    try {
      const res = await adminService.listStaff({ limit: 100 });
      const staff = res?.data?.staff || res?.staff || [];
      setStaffList(staff);
    } catch (err) {
      console.error('Failed to load staff list', err);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchTicket();
      fetchStaff();
    }
  }, [ticketId, fetchTicket]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    try {
      setActionLoading(true);
      const payload = {
        message: messageText.trim(),
        visibility: messageType,
        attachments: attachmentUrl.trim() ? [{ fileUrl: attachmentUrl.trim(), fileName: 'Attachment' }] : []
      };

      await adminService.addTicketMessage(ticketId, payload);
      setMessageText('');
      setAttachmentUrl('');
      setShowAttachmentInput(false);
      await fetchTicket();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to send message');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === 'RESOLVED') {
      setShowResolveModal(true);
      return;
    }
    try {
      setActionLoading(true);
      await adminService.updateTicketStatus(ticketId, { status: newStatus });
      await fetchTicket();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update ticket status');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePriorityChange = async (newPriority) => {
    try {
      setActionLoading(true);
      await adminService.updateTicketPriority(ticketId, { priority: newPriority });
      await fetchTicket();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update priority');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignmentChange = async (newStaffId) => {
    try {
      setActionLoading(true);
      await adminService.assignTicket(ticketId, {
        assignedTo: newStaffId || null,
        assignmentNotes: newStaffId ? 'Assigned by Admin command centre' : 'Unassigned'
      });
      await fetchTicket();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update assignment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolutionNotes.trim()) {
      setResolveError('Resolution notes are required');
      return;
    }

    try {
      setActionLoading(true);
      await adminService.resolveTicket(ticketId, {
        resolutionNotes: resolutionNotes.trim()
      });
      setShowResolveModal(false);
      setResolutionNotes('');
      await fetchTicket();
      if (onUpdated) onUpdated();
    } catch (err) {
      setResolveError(err?.response?.data?.message || 'Failed to resolve ticket');
    } finally {
      setActionLoading(false);
    }
  };

  if (!ticketId) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#DCD6F5] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-[#F3F0FF] border-b border-[#DCD6F5] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white rounded-xl text-[#6655C8] shadow-sm border border-[#DCD6F5]">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#25233A]">
                  Ticket {ticket?.ticketNumber || 'Details'}
                </h2>
                {ticket && (
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_CONFIG[ticket.status]?.bg || 'bg-gray-100 text-gray-700'}`}>
                    {STATUS_CONFIG[ticket.status]?.label || ticket.status}
                  </span>
                )}
                {ticket && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${PRIORITY_CONFIG[ticket.priority]?.bg || 'bg-gray-100 text-gray-700'}`}>
                    {ticket.priority}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#747287] truncate max-w-md">
                {ticket?.subject || 'Support Request'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchTicket}
              disabled={loading}
              className="p-2 text-[#747287] hover:text-[#25233A] hover:bg-white rounded-lg transition-colors border border-transparent hover:border-[#DCD6F5]"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-[#747287] hover:text-[#25233A] hover:bg-white rounded-lg transition-colors border border-transparent hover:border-[#DCD6F5]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {loading && !ticket ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-[#747287]">
            <Loader2 className="w-8 h-8 animate-spin text-[#6655C8] mb-2" />
            <p className="text-sm">Loading ticket records...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-600">
            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        ) : ticket && (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden divide-y md:divide-y-0 md:divide-x divide-gray-200">
            {/* Left Main Column: Conversation & Reply */}
            <div className="flex-1 flex flex-col h-[550px] overflow-hidden bg-gray-50/50">
              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Initial Description */}
                <div className="p-4 bg-white rounded-xl border border-[#DCD6F5] shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#F3F0FF] text-[#6655C8] font-bold text-xs flex items-center justify-center border border-[#DCD6F5]">
                        {ticket.customer?.fullName?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#25233A]">
                          {ticket.customer?.fullName || 'Customer'}
                        </span>
                        <span className="text-[10px] text-[#747287] ml-2">Original Request</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#747287]">
                      {new Date(ticket.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#25233A] mb-1">{ticket.subject}</h4>
                  <p className="text-xs text-[#25233A] whitespace-pre-wrap leading-relaxed">
                    {ticket.description}
                  </p>
                </div>

                {/* Conversation Messages */}
                {ticket.messages && ticket.messages.map((msg, idx) => {
                  const isInternal = msg.visibility === 'INTERNAL_NOTE';
                  const isStaff = msg.senderType === 'STAFF';

                  if (isInternal) {
                    return (
                      <div key={idx} className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 shadow-xs">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-amber-600" />
                            <span className="text-xs font-bold text-amber-900">
                              Internal Staff Note
                            </span>
                            <span className="text-[10px] bg-amber-200/70 text-amber-800 px-1.5 py-0.2 rounded font-medium">
                              Not visible to customer
                            </span>
                          </div>
                          <span className="text-[10px] text-amber-700">
                            {new Date(msg.sentAt || msg.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                          </span>
                        </div>
                        <p className="text-xs text-amber-950 whitespace-pre-wrap leading-relaxed">
                          {msg.message}
                        </p>
                      </div>
                    );
                  }

                  if (isStaff) {
                    return (
                      <div key={idx} className="p-3.5 bg-[#F3F0FF] rounded-xl border border-[#DCD6F5] text-[#25233A] shadow-xs ml-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-[#6655C8]" />
                            <span className="text-xs font-bold text-[#6655C8]">
                              Support Staff Response
                            </span>
                          </div>
                          <span className="text-[10px] text-[#747287]">
                            {new Date(msg.sentAt || msg.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                          </span>
                        </div>
                        <p className="text-xs text-[#25233A] whitespace-pre-wrap leading-relaxed">
                          {msg.message}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className="p-3.5 bg-white rounded-xl border border-gray-200 text-[#25233A] shadow-xs mr-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-gray-500" />
                          <span className="text-xs font-bold text-gray-800">Customer Reply</span>
                        </div>
                        <span className="text-[10px] text-gray-400">
                          {new Date(msg.sentAt || msg.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-800 whitespace-pre-wrap leading-relaxed">
                        {msg.message}
                      </p>
                    </div>
                  );
                })}

                {/* Resolution Summary Banner if resolved */}
                {ticket.status === 'RESOLVED' && ticket.resolutionSummary && (
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 shadow-xs">
                    <div className="flex items-center gap-1.5 mb-1">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-emerald-900">Resolution Summary</span>
                      {ticket.resolvedAt && (
                        <span className="text-[10px] text-emerald-700 ml-auto">
                          {new Date(ticket.resolvedAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-emerald-800 whitespace-pre-wrap">
                      {ticket.resolutionSummary}
                    </p>
                  </div>
                )}
              </div>

              {/* Message Composer */}
              <div className="p-3 bg-white border-t border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMessageType('CUSTOMER_VISIBLE')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                        messageType === 'CUSTOMER_VISIBLE'
                          ? 'bg-[#6655C8] text-white shadow-xs'
                          : 'bg-gray-100 text-[#747287] hover:bg-gray-200'
                      }`}
                    >
                      Reply to Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => setMessageType('INTERNAL_NOTE')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg flex items-center gap-1 transition-colors ${
                        messageType === 'INTERNAL_NOTE'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      Internal Staff Note
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAttachmentInput(!showAttachmentInput)}
                    className="text-[11px] text-[#6655C8] hover:underline"
                  >
                    {showAttachmentInput ? 'Remove Link' : '+ Add URL Link'}
                  </button>
                </div>

                {showAttachmentInput && (
                  <div className="mb-2">
                    <input
                      type="url"
                      placeholder="https://example.com/file.jpg"
                      value={attachmentUrl}
                      onChange={(e) => setAttachmentUrl(e.target.value)}
                      className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-300 focus:outline-hidden focus:border-[#6655C8]"
                    />
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex gap-2 items-end">
                  <textarea
                    rows={2}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={
                      messageType === 'INTERNAL_NOTE'
                        ? 'Write an internal note (only visible to staff)...'
                        : 'Type your reply to the customer...'
                    }
                    className="flex-1 text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#6655C8] resize-none"
                    disabled={actionLoading || ticket.status === 'CLOSED'}
                  />
                  <button
                    type="submit"
                    disabled={actionLoading || !messageText.trim() || ticket.status === 'CLOSED'}
                    className={`px-4 py-2.5 rounded-xl text-white font-medium text-xs flex items-center gap-1.5 transition-all shadow-sm ${
                      messageType === 'INTERNAL_NOTE'
                        ? 'bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300'
                        : 'bg-[#6655C8] hover:bg-[#5842BD] disabled:bg-[#DCD6F5]'
                    }`}
                  >
                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{messageType === 'INTERNAL_NOTE' ? 'Save Note' : 'Send'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right Side Column: Meta details, controls & links */}
            <div className="w-full md:w-72 bg-white p-4 space-y-4 overflow-y-auto max-h-[550px]">
              {/* Quick Status / Priority Controls */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#747287] uppercase tracking-wider">Ticket Controls</h4>
                
                <div>
                  <label className="text-[11px] font-medium text-[#747287] block mb-1">Status</label>
                  <select
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={actionLoading}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  >
                    {Object.keys(STATUS_CONFIG).map((st) => (
                      <option key={st} value={st}>{STATUS_CONFIG[st].label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-[#747287] block mb-1">Priority</label>
                  <select
                    value={ticket.priority}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    disabled={actionLoading}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  >
                    {Object.keys(PRIORITY_CONFIG).map((pr) => (
                      <option key={pr} value={pr}>{PRIORITY_CONFIG[pr].label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-[#747287] block mb-1">Assigned Officer</label>
                  <select
                    value={ticket.assignedTo?._id || ticket.assignedTo || ''}
                    onChange={(e) => handleAssignmentChange(e.target.value)}
                    disabled={actionLoading}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#DCD6F5] bg-white text-[#25233A] focus:outline-hidden focus:border-[#6655C8]"
                  >
                    <option value="">-- Unassigned --</option>
                    {staffList.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name || s.email} ({s.role})
                      </option>
                    ))}
                  </select>
                </div>

                {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
                  <button
                    type="button"
                    onClick={() => setShowResolveModal(true)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Mark Resolved
                  </button>
                )}
              </div>

              {/* Customer Information */}
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <h4 className="text-xs font-bold text-[#747287] uppercase tracking-wider">Customer Details</h4>
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-[#25233A]">{ticket.customer?.fullName || 'N/A'}</p>
                  <p className="text-[#747287]">{ticket.customer?.email || 'N/A'}</p>
                  {ticket.customer?.phoneNumber && (
                    <p className="text-[#747287]">{ticket.customer?.phoneNumber}</p>
                  )}
                </div>
              </div>

              {/* Linked Entities */}
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <h4 className="text-xs font-bold text-[#747287] uppercase tracking-wider">Context & Metadata</h4>
                <div className="text-xs space-y-2">
                  <div>
                    <span className="text-[#747287] block text-[11px]">Category</span>
                    <span className="font-medium text-[#25233A]">{ticket.category}</span>
                  </div>

                  {ticket.order && (
                    <div>
                      <span className="text-[#747287] block text-[11px]">Linked Order</span>
                      <div className="flex items-center gap-1 font-mono text-[#6655C8]">
                        <Package className="w-3.5 h-3.5" />
                        <span>{ticket.order?.orderNumber || (typeof ticket.order === 'string' ? ticket.order.slice(0, 8) : 'Order')}</span>
                      </div>
                    </div>
                  )}

                  {ticket.seller && (
                    <div>
                      <span className="text-[#747287] block text-[11px]">Linked Seller</span>
                      <div className="flex items-center gap-1 text-[#25233A]">
                        <Building className="w-3.5 h-3.5 text-[#6655C8]" />
                        <span>{ticket.seller?.shopName || 'Seller'}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="text-[#747287] block text-[11px]">Created</span>
                    <span className="text-[#747287]">
                      {new Date(ticket.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Resolve Confirmation */}
        {showResolveModal && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-[#DCD6F5]">
              <div className="flex items-center gap-2 mb-4 text-emerald-600">
                <CheckCircle className="w-6 h-6" />
                <h3 className="text-base font-bold text-[#25233A]">Resolve Support Ticket</h3>
              </div>
              <p className="text-xs text-[#747287] mb-4">
                Please enter a summary of the resolution provided. This will be recorded in the audit history.
              </p>

              {resolveError && (
                <div className="p-3 mb-4 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
                  {resolveError}
                </div>
              )}

              <form onSubmit={handleResolveSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#25233A] block mb-1">
                    Resolution Notes <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="E.g. Issue resolved by advising customer on tracking details / refund processed."
                    className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:border-emerald-600"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowResolveModal(false); setResolveError(''); }}
                    className="px-4 py-2 text-xs font-medium text-[#747287] hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading || !resolutionNotes.trim()}
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Confirm Resolution
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
