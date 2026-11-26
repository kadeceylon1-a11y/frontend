import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  BadgeDollarSign,
  Scale,
  FileSpreadsheet
} from 'lucide-react';

const FINANCE_TABS = [
  { name: 'Financial Overview', path: '/admin/finances', end: true, icon: LayoutDashboard },
  { name: 'Transaction Ledger', path: '/admin/finances/ledger', end: false, icon: Receipt },
  { name: 'Seller Wallets', path: '/admin/finances/wallets', end: false, icon: Wallet },
  { name: 'Settlements & Payouts', path: '/admin/finances/settlements', end: false, icon: BadgeDollarSign },
  { name: 'Reconciliation Centre', path: '/admin/finances/reconciliation', end: false, icon: Scale },
  { name: 'Reports & Export', path: '/admin/finances/reports', end: false, icon: FileSpreadsheet }
];

export default function AdminFinanceNav() {
  return (
    <div className="flex items-center space-x-1 border-b border-[#DCD6F5] bg-white px-3 py-2 rounded-2xl shadow-xs overflow-x-auto">
      {FINANCE_TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.end}
            className={({ isActive }) =>
              `flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#6655C8] text-white shadow-xs'
                  : 'text-[#747287] hover:bg-[#F3F0FF] hover:text-[#6655C8]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{tab.name}</span>
          </NavLink>
        );
      })}
    </div>
  );
}
