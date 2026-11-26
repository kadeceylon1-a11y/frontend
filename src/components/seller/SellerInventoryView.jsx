import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import productService from '../../services/productService.js';
import inventoryService from '../../services/inventoryService.js';
import { formatDate } from '../../utils/formatters.js';
import {
  Boxes,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  History,
  Edit2,
  Search,
  Filter,
  RefreshCw,
  X,
  AlertCircle,
  HelpCircle,
  Package,
  Layers,
  ArrowUpDown
} from 'lucide-react';

export default function SellerInventoryView() {
  const { sellerProfile } = useAuth();

  const [activeTab, setActiveTab] = useState('STOCK'); // 'STOCK' | 'MOVEMENTS'
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'LOW_STOCK' | 'OUT_OF_STOCK'
  const [error, setError] = useState(null);

  // Stock Adjustment Modal
  const [adjustModalProduct, setAdjustModalProduct] = useState(null);
  const [quantityChange, setQuantityChange] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('Restocking from warehouse');
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [modalSuccess, setModalSuccess] = useState(null);

  // Load Inventory Data
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [prodRes, moveRes] = await Promise.allSettled([
        productService.listProducts({
          sellerId: sellerProfile?._id,
          status: 'ALL',
          limit: 50
        }),
        inventoryService.listMovements({ limit: 30 })
      ]);

      if (prodRes.status === 'fulfilled') {
        const list = Array.isArray(prodRes.value) ? prodRes.value : prodRes.value?.products || [];
        setProducts(list);
      }
      if (moveRes.status === 'fulfilled') {
        const moves = moveRes.value?.movements || (Array.isArray(moveRes.value) ? moveRes.value : []);
        setMovements(moves);
      }
    } catch (err) {
      console.error('Failed to load inventory data:', err);
      setError(err.message || 'Unable to load inventory records.');
    } finally {
      setIsLoading(false);
    }
  }, [sellerProfile?._id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Stock Adjustment
  const handlePerformAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustModalProduct) return;

    const delta = parseInt(quantityChange, 10);
    if (isNaN(delta) || delta === 0) {
      setModalError('Please enter a non-zero whole number for quantity adjustment.');
      return;
    }
    if (!adjustmentReason.trim()) {
      setModalError('A mandatory reason is required for inventory audit compliance.');
      return;
    }

    setIsAdjusting(true);
    setModalError(null);
    setModalSuccess(null);

    try {
      await inventoryService.adjustStock({
        productId: adjustModalProduct._id,
        quantityChange: delta,
        reason: adjustmentReason.trim()
      });

      setModalSuccess('Stock updated successfully and logged in movement ledger.');
      setTimeout(() => {
        setAdjustModalProduct(null);
        setQuantityChange('');
        setModalSuccess(null);
        loadData();
      }, 1000);
    } catch (err) {
      console.error('Failed to adjust stock:', err);
      setModalError(err.message || 'Stock adjustment failed.');
    } finally {
      setIsAdjusting(false);
    }
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const available = Math.max(0, (p.stock || 0) - (p.reservedStock || 0));
    if (statusFilter === 'OUT_OF_STOCK' && available > 0) return false;
    if (statusFilter === 'LOW_STOCK' && (available > 5 || available === 0)) return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Calculate Aggregates
  const totalPhysicalStock = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const totalReservedStock = products.reduce((acc, p) => acc + (p.reservedStock || 0), 0);
  const lowStockCount = products.filter((p) => {
    const avail = (p.stock || 0) - (p.reservedStock || 0);
    return avail > 0 && avail <= 5;
  }).length;
  const outOfStockCount = products.filter((p) => {
    const avail = (p.stock || 0) - (p.reservedStock || 0);
    return avail <= 0;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#25233A] tracking-tight">
            Inventory &amp; Stock Ledger
          </h1>
          <p className="text-xs text-[#747287] mt-1">
            Real-time physical stock, reservation isolation, and audited movement tracking.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-[#F8F8FC] p-1 rounded-2xl border border-[#EAE9F1]">
          <button
            type="button"
            onClick={() => setActiveTab('STOCK')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'STOCK'
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'text-[#747287] hover:text-[#25233A]'
            }`}
          >
            Live Stock Table
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('MOVEMENTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'MOVEMENTS'
                ? 'bg-[#6655C8] text-white shadow-xs'
                : 'text-[#747287] hover:text-[#25233A]'
            }`}
          >
            Movement Audit History
          </button>
        </div>
      </div>

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#747287]">
            Physical Stock
          </span>
          <div className="text-2xl font-black text-[#25233A]">{totalPhysicalStock}</div>
          <p className="text-[11px] text-[#747287]">Total units logged in warehouse</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
            Reserved by Checkout
          </span>
          <div className="text-2xl font-black text-amber-600">{totalReservedStock}</div>
          <p className="text-[11px] text-[#747287]">Temporarily held for paying customers</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Available to Sell
          </span>
          <div className="text-2xl font-black text-emerald-700">
            {Math.max(0, totalPhysicalStock - totalReservedStock)}
          </div>
          <p className="text-[11px] text-[#747287]">Live purchasable inventory</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#EAE9F1] shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
            Low / Out of Stock
          </span>
          <div className="text-2xl font-black text-rose-600">
            {lowStockCount + outOfStockCount}
          </div>
          <p className="text-[11px] text-[#747287]">
            {outOfStockCount} out of stock • {lowStockCount} low stock
          </p>
        </div>
      </div>

      {/* TAB 1: Live Stock Management */}
      {activeTab === 'STOCK' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#747287] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search inventory by title or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white w-full sm:w-auto"
              >
                <option value="ALL">All Inventory Statuses</option>
                <option value="LOW_STOCK">Low Stock (&le; 5 units)</option>
                <option value="OUT_OF_STOCK">Out of Stock (0 units)</option>
              </select>

              <button
                type="button"
                onClick={loadData}
                className="p-2 rounded-2xl border border-[#EAE9F1] text-[#747287] hover:bg-[#F8F8FC] transition-colors"
                title="Refresh Stock Levels"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs">
            {isLoading ? (
              <div className="space-y-3 py-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 bg-[#F8F8FC] rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <div className="py-12 text-center text-xs text-rose-600 space-y-2">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={loadData}
                  className="px-3 py-1.5 bg-[#6655C8] text-white rounded-xl font-bold"
                >
                  Retry
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#747287]">
                No inventory records match your criteria.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-4 py-3 rounded-l-xl">Product</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Total Physical</th>
                      <th className="px-4 py-3">Reserved (Cart)</th>
                      <th className="px-4 py-3">Available To Sell</th>
                      <th className="px-4 py-3">Stock Health</th>
                      <th className="px-4 py-3 rounded-r-xl text-right">Adjustment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE9F1]">
                    {filteredProducts.map((p) => {
                      const totalStock = p.stock || 0;
                      const reserved = p.reservedStock || 0;
                      const available = Math.max(0, totalStock - reserved);

                      let healthBadge = (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          In Stock
                        </span>
                      );
                      if (available === 0) {
                        healthBadge = (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Out of Stock
                          </span>
                        );
                      } else if (available <= 5) {
                        healthBadge = (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Low Stock
                          </span>
                        );
                      }

                      return (
                        <tr key={p._id} className="hover:bg-[#F8F8FC] transition-colors">
                          <td className="px-4 py-3">
                            <span className="font-bold text-[#25233A] block truncate max-w-xs">
                              {p.title}
                            </span>
                            <span className="text-[11px] text-[#747287]">
                              {p.category?.name || 'General'}
                            </span>
                          </td>

                          <td className="px-4 py-3 font-mono text-[11px] text-[#747287]">
                            {p.sku || '—'}
                          </td>

                          <td className="px-4 py-3 font-bold text-[#25233A]">
                            {totalStock} units
                          </td>

                          <td className="px-4 py-3 font-medium text-amber-600">
                            {reserved} units
                          </td>

                          <td className="px-4 py-3 font-extrabold text-[#25233A]">
                            {available} units
                          </td>

                          <td className="px-4 py-3">{healthBadge}</td>

                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setAdjustModalProduct(p);
                                setQuantityChange('');
                                setModalError(null);
                              }}
                              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#F3F0FF] text-[#6655C8] font-bold text-xs hover:bg-[#DCD6F5]/50 transition-all"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Adjust</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Movement Audit History */}
      {activeTab === 'MOVEMENTS' && (
        <div className="bg-white rounded-3xl border border-[#EAE9F1] p-6 shadow-xs space-y-4">
          <div className="pb-3 border-b border-[#EAE9F1]">
            <h2 className="text-base font-extrabold text-[#25233A]">
              Immutable Inventory Audit Log
            </h2>
            <p className="text-[11px] text-[#747287]">
              Every addition, reduction, or order reservation is cryptographically logged.
            </p>
          </div>

          {movements.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#747287]">
              No inventory movements recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F8FC] text-[#747287] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Timestamp</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Delta</th>
                    <th className="px-4 py-3">Stock After</th>
                    <th className="px-4 py-3">Reason / Trigger</th>
                    <th className="px-4 py-3 rounded-r-xl">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE9F1]">
                  {movements.map((m, idx) => (
                    <tr key={m._id || idx} className="hover:bg-[#F8F8FC] transition-colors">
                      <td className="px-4 py-3 text-[#747287] font-mono text-[11px]">
                        {formatDate(m.createdAt || new Date())}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#25233A]">
                        {m.product?.title || m.productId?.title || 'Product'}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        <span
                          className={
                            m.quantityDelta > 0
                              ? 'text-emerald-700'
                              : m.quantityDelta < 0
                              ? 'text-rose-600'
                              : 'text-[#25233A]'
                          }
                        >
                          {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#25233A]">
                        {m.newStock ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-[#747287] max-w-xs truncate">
                        {m.reason || 'Manual Adjustment'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FF] text-[#6655C8]">
                          {m.type || 'ADJUSTMENT'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25233A]/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#EAE9F1] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE9F1]">
              <div className="flex items-center space-x-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#F3F0FF] text-[#6655C8] flex items-center justify-center">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#25233A]">
                    Adjust Physical Inventory
                  </h3>
                  <p className="text-[11px] text-[#747287] truncate max-w-xs">
                    {adjustModalProduct.title}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAdjustModalProduct(null)}
                className="p-1.5 rounded-xl text-[#747287] hover:bg-[#F8F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {modalSuccess && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{modalSuccess}</span>
              </div>
            )}

            <form onSubmit={handlePerformAdjustment} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EAE9F1] grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="text-[10px] text-[#747287] block">Physical Stock</span>
                  <span className="font-black text-[#25233A] text-sm">
                    {adjustModalProduct.stock || 0}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-amber-600 block">Reserved</span>
                  <span className="font-black text-amber-600 text-sm">
                    {adjustModalProduct.reservedStock || 0}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-700 block">Available</span>
                  <span className="font-black text-emerald-700 text-sm">
                    {Math.max(
                      0,
                      (adjustModalProduct.stock || 0) - (adjustModalProduct.reservedStock || 0)
                    )}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Quantity Change Delta (+ to add, - to subtract) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="1"
                  placeholder="e.g. 10 to add, -3 to deduct"
                  value={quantityChange}
                  onChange={(e) => setQuantityChange(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25233A] mb-1">
                  Mandatory Audit Reason <span className="text-rose-500">*</span>
                </label>
                <select
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl text-[#25233A] focus:outline-hidden focus:border-[#6655C8] focus:bg-white mb-2"
                >
                  <option value="Restocking from warehouse">Restocking from warehouse</option>
                  <option value="New stock delivery received">New stock delivery received</option>
                  <option value="Physical retail store sale">Physical retail store sale</option>
                  <option value="Damaged or expired inventory write-off">Damaged or expired inventory write-off</option>
                  <option value="Periodic stock count reconciliation">Periodic stock count reconciliation</option>
                  <option value="Other audited adjustment">Other audited adjustment</option>
                </select>
              </div>

              <div className="p-3 rounded-2xl bg-[#F3F0FF] text-[11px] text-[#6655C8] flex items-start space-x-2">
                <HelpCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  Reserved stock cannot be manually manipulated. Reserved units release automatically if pending checkout sessions expire.
                </span>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalProduct(null)}
                  className="px-4 py-2 rounded-xl border border-[#EAE9F1] text-xs font-semibold text-[#747287] hover:bg-[#F8F8FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdjusting}
                  className="px-5 py-2.5 rounded-xl bg-[#6655C8] text-white text-xs font-bold hover:bg-[#5846B7] disabled:opacity-50 transition-all shadow-xs"
                >
                  {isAdjusting ? 'Recording Audit...' : 'Confirm Stock Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
