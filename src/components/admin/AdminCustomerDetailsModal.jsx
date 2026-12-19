import { useState } from 'react';
import {
  User,
  MapPin,
  ShoppingBag,
  RotateCcw,
  Receipt,
  LifeBuoy,
  Star,
  Activity,
  X,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  Phone,
  Mail
} from 'lucide-react';
import { formatLKR } from '../../utils/formatters.js';

export default function AdminCustomerDetailsModal({
  customerData,
  onClose,
  onOpenStatusModal
}) {
  const [activeTab, setActiveTab] = useState('overview');

  if (!customerData) return null;

  const { customer, overview, deliveryAddresses, orders, returns, tickets, auditLogs } = customerData;

  const getStatusBadge = (st) => {
    switch (st) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'SUSPENDED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'INACTIVE':
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const TABS = [
    { id: 'overview', name: 'Overview', icon: User },
    { id: 'addresses', name: `Addresses (${deliveryAddresses?.length || 0})`, icon: MapPin },
    { id: 'orders', name: `Orders (${orders?.length || 0})`, icon: ShoppingBag },
    { id: 'returns', name: `Returns (${returns?.length || 0})`, icon: RotateCcw },
    { id: 'tickets', name: `Support (${tickets?.length || 0})`, icon: LifeBuoy },
    { id: 'activity', name: 'Activity Log', icon: Activity }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#DCD6F5] bg-gradient-to-r from-white to-[#F8F8FC] flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] text-[#6655C8] font-black text-xl flex items-center justify-center shadow-xs">
              {customer?.name?.[0]?.toUpperCase() || 'C'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-black text-[#25233A] tracking-tight">
                  {customer?.name}
                </h2>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(customer?.status)}`}>
                  {customer?.status}
                </span>
                {customer?.isEmailVerified && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                    <ShieldCheck className="w-3 h-3 mr-0.5" />
                    Verified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[#747287]">
                <span className="flex items-center">
                  <Mail className="w-3.5 h-3.5 mr-1 text-[#6655C8]" />
                  {customer?.email}
                </span>
                {customer?.phone && (
                  <span className="flex items-center">
                    <Phone className="w-3.5 h-3.5 mr-1 text-[#6655C8]" />
                    {customer?.phone}
                  </span>
                )}
                <span className="flex items-center font-mono text-[11px]">
                  ID: {customer?._id}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onOpenStatusModal(customer)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                customer?.status === 'ACTIVE'
                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              {customer?.status === 'ACTIVE' ? 'Suspend Account' : 'Reactivate Account'}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#747287] hover:bg-[#F3F0FF]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#DCD6F5] bg-[#F8F8FC] px-6 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'border-[#6655C8] text-[#6655C8]'
                    : 'border-transparent text-[#747287] hover:text-[#25233A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Metric Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#F8F8FC] p-3.5 rounded-2xl border border-[#DCD6F5]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#747287]">Total Spend</span>
                  <div className="text-lg font-black font-mono text-[#25233A] mt-1">
                    {formatLKR(overview?.totalSpent || 0)}
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold">Across paid orders</span>
                </div>

                <div className="bg-[#F8F8FC] p-3.5 rounded-2xl border border-[#DCD6F5]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#747287]">Orders Placed</span>
                  <div className="text-lg font-black text-[#25233A] mt-1">
                    {overview?.totalOrders || 0}
                  </div>
                  <span className="text-[10px] text-[#747287]">
                    {overview?.completedOrders || 0} completed • {overview?.cancelledOrders || 0} cancelled
                  </span>
                </div>

                <div className="bg-[#F8F8FC] p-3.5 rounded-2xl border border-[#DCD6F5]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#747287]">Returns & Refunds</span>
                  <div className="text-lg font-black text-[#25233A] mt-1">
                    {overview?.totalReturns || 0}
                  </div>
                  <span className="text-[10px] text-amber-700 font-semibold">
                    {overview?.totalRefunds || 0} refunds processed
                  </span>
                </div>

                <div className="bg-[#F8F8FC] p-3.5 rounded-2xl border border-[#DCD6F5]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#747287]">Support Tickets</span>
                  <div className="text-lg font-black text-[#25233A] mt-1">
                    {overview?.totalTickets || 0}
                  </div>
                  <span className="text-[10px] text-[#6655C8] font-semibold">Customer cases</span>
                </div>
              </div>

              {/* Suspension Notice if Suspended */}
              {customer?.status === 'SUSPENDED' && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-3 text-xs text-rose-800">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Account Suspended by Administrator</span>
                    <p className="mt-0.5 text-[11px] leading-relaxed">
                      Reason: {customer?.suspensionReason || 'No detailed reason documented.'}
                    </p>
                    {customer?.suspendedAt && (
                      <span className="text-[10px] text-rose-600 mt-1 block">
                        Suspended on: {new Date(customer.suspendedAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Account Registration Info */}
              <div className="bg-white border border-[#DCD6F5] rounded-2xl p-4 space-y-2 text-xs">
                <span className="font-bold text-[#25233A] block uppercase tracking-wide text-[11px]">
                  Account Security & Registration
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[#747287] block text-[10px]">Registered On</span>
                    <span className="font-medium text-[#25233A]">
                      {new Date(customer?.createdAt).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] block text-[10px]">Last Login</span>
                    <span className="font-medium text-[#25233A]">
                      {customer?.lastLoginAt ? new Date(customer.lastLoginAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' }) : 'Never logged in'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#747287] block text-[10px]">Email Verified</span>
                    <span className="font-medium text-[#25233A]">
                      {customer?.isEmailVerified ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">
                Saved Delivery Destinations
              </span>
              {deliveryAddresses?.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#747287] border border-dashed border-[#DCD6F5] rounded-2xl">
                  No delivery addresses recorded from orders.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {deliveryAddresses.map((addr, idx) => (
                    <div key={idx} className="p-4 bg-[#F8F8FC] border border-[#DCD6F5] rounded-2xl text-xs space-y-1">
                      <div className="font-bold text-[#25233A] flex items-center justify-between">
                        <span>{addr.fullName || customer?.name}</span>
                        <span className="text-[10px] text-[#6655C8] font-mono">{addr.province}</span>
                      </div>
                      <div className="text-[#747287]">{addr.street || addr.addressLine1}</div>
                      <div className="text-[#747287]">
                        {addr.city}, {addr.district} {addr.postalCode}
                      </div>
                      <div className="text-[#747287] text-[11px] pt-1">
                        Phone: {addr.phone || customer?.phone || 'Not provided'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">
                Recent Customer Purchases
              </span>
              {orders?.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#747287] border border-dashed border-[#DCD6F5] rounded-2xl">
                  No orders placed by this customer.
                </div>
              ) : (
                <div className="border border-[#DCD6F5] rounded-2xl overflow-hidden divide-y divide-[#F3F0FF] text-xs">
                  {orders.map((o) => (
                    <div key={o._id} className="p-3.5 flex items-center justify-between hover:bg-[#F8F8FC]">
                      <div>
                        <span className="font-bold text-[#6655C8]">#{o.orderNumber}</span>
                        <div className="text-[11px] text-[#747287]">
                          {new Date(o.createdAt).toLocaleDateString('en-GB')} • {o.itemsCount || 1} item(s)
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-[#25233A]">
                          {formatLKR(o.grandTotal)}
                        </span>
                        <div className="flex items-center space-x-1.5 justify-end mt-0.5">
                          <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                            {o.orderStatus}
                          </span>
                          <span className={`text-[10px] font-semibold px-2 py-0.2 rounded-full ${o.paymentStatus === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            {o.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">
                Return Requests & Compensations
              </span>
              {returns?.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#747287] border border-dashed border-[#DCD6F5] rounded-2xl">
                  No return requests recorded for this customer.
                </div>
              ) : (
                <div className="border border-[#DCD6F5] rounded-2xl overflow-hidden divide-y divide-[#F3F0FF] text-xs">
                  {returns.map((r) => (
                    <div key={r._id} className="p-3.5 flex items-center justify-between hover:bg-[#F8F8FC]">
                      <div>
                        <span className="font-bold text-[#25233A] font-mono">#{r.returnNumber}</span>
                        <div className="text-[11px] text-[#747287]">
                          {r.productSnapshot?.name} • Reason: {r.returnReason}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-emerald-700">
                          {formatLKR(r.approvedRefundAmount || 0)}
                        </span>
                        <div className="text-[10px] text-[#747287] font-semibold">
                          Status: {r.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">
                Support Inquiries & Cases
              </span>
              {tickets?.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#747287] border border-dashed border-[#DCD6F5] rounded-2xl">
                  No support tickets opened by this customer.
                </div>
              ) : (
                <div className="border border-[#DCD6F5] rounded-2xl overflow-hidden divide-y divide-[#F3F0FF] text-xs">
                  {tickets.map((t) => (
                    <div key={t._id} className="p-3.5 flex items-center justify-between hover:bg-[#F8F8FC]">
                      <div>
                        <div className="font-bold text-[#25233A]">{t.subject}</div>
                        <div className="text-[10px] text-[#747287] font-mono">
                          {t.ticketNumber} • {t.category}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F3F0FF] text-[#6655C8] border border-[#DCD6F5]">
                          {t.status}
                        </span>
                        <div className="text-[10px] text-[#747287] mt-1">
                          Priority: {t.priority}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#25233A] block">
                Administrative Audit Trail
              </span>
              {auditLogs?.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#747287] border border-dashed border-[#DCD6F5] rounded-2xl">
                  No administrative actions recorded on this account.
                </div>
              ) : (
                <div className="border border-[#DCD6F5] rounded-2xl overflow-hidden divide-y divide-[#F3F0FF] text-xs">
                  {auditLogs.map((log, idx) => (
                    <div key={idx} className="p-3 flex items-start justify-between">
                      <div>
                        <span className="font-bold text-[#25233A]">{log.action}</span>
                        <p className="text-[11px] text-[#747287] font-mono mt-0.5">
                          {log.metadata ? JSON.stringify(log.metadata) : '-'}
                        </p>
                      </div>
                      <span className="text-[10px] text-[#747287] whitespace-nowrap font-mono">
                        {new Date(log.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#DCD6F5] bg-[#F8F8FC] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-[#DCD6F5] rounded-xl text-xs font-semibold text-[#25233A] hover:bg-gray-50"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
