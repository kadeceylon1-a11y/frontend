import apiClient from './apiClient.js';
export { apiClient };
export { authService } from './authService.js';

const API_BASE = '/api/v1';

// Initial realistic dataset matching Sri Lankan multi-vendor marketplace
let localReturns = [
  {
    _id: 'ret-101',
    returnNumber: 'RET-20261120-7A8B12',
    order: {
      _id: 'ord-101',
      orderNumber: 'KC-20261115-001',
      grandTotal: 1550000,
      createdAt: '2026-11-15T10:30:00Z',
      shippingAddress: { fullName: 'Kamal Perera', city: 'Colombo 03', district: 'Colombo' }
    },
    subOrderId: 'sub-101',
    orderItemId: 'item-101',
    product: {
      _id: 'prod-101',
      name: 'Ceylon Blue Sapphire Automatic Watch',
      sku: 'WAT-CBS-001',
      price: 1500000,
      category: 'Watches'
    },
    productSnapshot: {
      name: 'Ceylon Blue Sapphire Automatic Watch',
      sku: 'WAT-CBS-001',
      unitPrice: 1500000,
      productImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
    },
    customer: {
      _id: 'cust-101',
      firstName: 'Kamal',
      lastName: 'Perera',
      email: 'kamal.p@gmail.com',
      phone: '0771234567'
    },
    seller: {
      _id: 'sel-101',
      storeName: 'Royal Ceylon Horology',
      storeSlug: 'royal-ceylon-horology',
      businessEmail: 'support@royalceylon.lk',
      contactPhone: '0112345678'
    },
    quantity: 1,
    returnReason: 'DEFECTIVE',
    customerComments: 'The date adjustment crown is stuck and does not rotate smoothly.',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
    ],
    status: 'INSPECTION_COMPLETED',
    statusHistory: [
      { status: 'REQUESTED', note: 'Return requested by customer', changedAt: '2026-11-16T08:00:00Z' },
      { status: 'APPROVED', note: 'Return approved by admin', changedAt: '2026-11-16T14:20:00Z' },
      { status: 'AWAITING_RETURNED_PRODUCT', note: 'Pickup scheduled via Certis Lanka', changedAt: '2026-11-17T09:00:00Z' },
      { status: 'PRODUCT_RECEIVED', note: 'Received at Colombo Hub Inspection Center', changedAt: '2026-11-19T11:00:00Z' },
      { status: 'INSPECTION_COMPLETED', note: 'Technical inspection verified crown defect. Manufacturer fault confirmed. Restock: No.', changedAt: '2026-11-20T10:15:00Z' }
    ],
    rejectionReason: '',
    adminNotes: 'High-value item. Direct supplier return required.',
    inspection: {
      condition: 'DEFECTIVE_MANUFACTURING',
      restockEligible: false,
      notes: 'Crown gear teeth misaligned during factory assembly. Warranty claim forwarded to Royal Ceylon Horology.',
      inspectedAt: '2026-11-20T10:15:00Z'
    },
    originalItemAmount: 1500000,
    approvedRefundAmount: 1500000,
    refundStatus: 'PENDING',
    trackingNumber: 'CERTIS-LK-994422',
    courierName: 'Certis Lanka Courier',
    createdAt: '2026-11-16T08:00:00Z'
  },
  {
    _id: 'ret-102',
    returnNumber: 'RET-20261121-3F9C44',
    order: {
      _id: 'ord-102',
      orderNumber: 'KC-20261116-002',
      grandTotal: 340000,
      createdAt: '2026-11-16T15:00:00Z',
      shippingAddress: { fullName: 'Sanduni Fernando', city: 'Kandy', district: 'Kandy' }
    },
    subOrderId: 'sub-102',
    orderItemId: 'item-102',
    product: {
      _id: 'prod-102',
      name: 'Pure Ceylon Cinnamon & Cardamom Oud EDP 100ml',
      sku: 'PERF-OUD-002',
      price: 340000,
      category: 'Perfumes'
    },
    productSnapshot: {
      name: 'Pure Ceylon Cinnamon & Cardamom Oud EDP 100ml',
      sku: 'PERF-OUD-002',
      unitPrice: 340000,
      productImage: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&auto=format&fit=crop&q=60'
    },
    customer: {
      _id: 'cust-102',
      firstName: 'Sanduni',
      lastName: 'Fernando',
      email: 'sanduni.f@outlook.com',
      phone: '0719876543'
    },
    seller: {
      _id: 'sel-102',
      storeName: 'Aura of Lanka Perfumery',
      storeSlug: 'aura-of-lanka-perfumery',
      businessEmail: 'aura@lanka.lk',
      contactPhone: '0812233445'
    },
    quantity: 1,
    returnReason: 'DAMAGED_IN_TRANSIT',
    customerComments: 'The bottle cap was cracked and some perfume leaked inside the box.',
    images: [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&auto=format&fit=crop&q=60'
    ],
    status: 'REFUNDED',
    statusHistory: [
      { status: 'REQUESTED', note: 'Customer reported bottle damage', changedAt: '2026-11-18T12:00:00Z' },
      { status: 'APPROVED', note: 'Photos verified. Return approved.', changedAt: '2026-11-18T16:00:00Z' },
      { status: 'AWAITING_RETURNED_PRODUCT', note: 'Return transit initiated', changedAt: '2026-11-19T08:30:00Z' },
      { status: 'PRODUCT_RECEIVED', note: 'Received at hub', changedAt: '2026-11-20T14:00:00Z' },
      { status: 'INSPECTION_COMPLETED', note: 'Transit damage confirmed. Bottle broken.', changedAt: '2026-11-21T09:30:00Z' },
      { status: 'REFUNDED', note: 'Refund LKR 3,400.00 disbursed via IPG Gateway (Ref: IPG-REF-883719)', changedAt: '2026-11-21T11:00:00Z' }
    ],
    rejectionReason: '',
    adminNotes: 'Transit insurance claim lodged with courier partner.',
    inspection: {
      condition: 'DAMAGED_BY_COURIER',
      restockEligible: false,
      notes: 'Severe glass crack on atomizer nozzle. Disposed according to hazmat protocol.',
      inspectedAt: '2026-11-21T09:30:00Z'
    },
    originalItemAmount: 340000,
    approvedRefundAmount: 340000,
    refundStatus: 'COMPLETED',
    refund: {
      _id: 'ref-102',
      refundNumber: 'REF-20261121-883719',
      amount: 340000,
      gatewayRefundReference: 'IPG-REF-883719',
      isManual: false,
      refundDate: '2026-11-21T11:00:00Z'
    },
    trackingNumber: 'PRONET-LK-441100',
    courierName: 'Prompt Xpress',
    createdAt: '2026-11-18T12:00:00Z'
  },
  {
    _id: 'ret-103',
    returnNumber: 'RET-20261122-1A4D89',
    order: {
      _id: 'ord-103',
      orderNumber: 'KC-20261118-005',
      grandTotal: 1200000,
      createdAt: '2026-11-18T09:00:00Z',
      shippingAddress: { fullName: 'Dinuka Jayasuriya', city: 'Galle', district: 'Galle' }
    },
    subOrderId: 'sub-103',
    orderItemId: 'item-103',
    product: {
      _id: 'prod-103',
      name: 'Ravana King of Lanka Hand-Sculpted Collectible Statue (Limited Edition)',
      sku: 'COL-RAV-001',
      price: 1200000,
      category: 'Collectibles'
    },
    productSnapshot: {
      name: 'Ravana King of Lanka Hand-Sculpted Collectible Statue (Limited Edition)',
      sku: 'COL-RAV-001',
      unitPrice: 1200000,
      productImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&auto=format&fit=crop&q=60'
    },
    customer: {
      _id: 'cust-103',
      firstName: 'Dinuka',
      lastName: 'Jayasuriya',
      email: 'dinuka.j@gmail.com',
      phone: '0754433221'
    },
    seller: {
      _id: 'sel-103',
      storeName: 'Ceylon Heritage Artifacts',
      storeSlug: 'ceylon-heritage-artifacts',
      businessEmail: 'heritage@ceyloncrafts.lk',
      contactPhone: '0912233889'
    },
    quantity: 1,
    returnReason: 'CHANGED_MIND',
    customerComments: 'Decided to upgrade to the 24K gold gilded edition instead.',
    images: [],
    status: 'REQUESTED',
    statusHistory: [
      { status: 'REQUESTED', note: 'Customer requested return due to change of mind', changedAt: '2026-11-22T14:10:00Z' }
    ],
    rejectionReason: '',
    adminNotes: '',
    inspection: {},
    originalItemAmount: 1200000,
    approvedRefundAmount: 1200000,
    refundStatus: 'NONE',
    createdAt: '2026-11-22T14:10:00Z'
  }
];

// Initial realistic dataset matching the exact illustrative report in the prompt
// Seller A (50,000, 5,000, 2,000, 43,000), Seller B, Seller C
let localSettlements = [
  {
    _id: 'set-101',
    settlementReference: 'SET-20261122-A1099B',
    seller: {
      _id: 'sel-101',
      storeName: 'Royal Ceylon Horology',
      storeSlug: 'royal-ceylon-horology',
      businessEmail: 'support@royalceylon.lk',
      contactPhone: '0112345678',
      bankAccount: {
        bankName: 'Bank of Ceylon',
        branchName: 'Corporate Branch, York Street',
        accountHolderName: 'Royal Ceylon Horology PVT LTD',
        accountNumber: '00018829374'
      }
    },
    periodStart: '2026-11-15T00:00:00Z',
    periodEnd: '2026-11-21T23:59:59Z',
    totalEligibleOrders: 14,
    totalSales: 5000000, // 50,000 LKR
    totalCommission: 500000, // 5,000 LKR
    totalRefundDeductions: 200000, // 2,000 LKR
    otherAdjustments: 0,
    previousUnpaidBalance: 0,
    netPayable: 4300000, // 43,000 LKR
    amountPaid: 4300000,
    outstandingBalance: 0,
    heldOrdersCount: 1,
    heldAmount: 1500000,
    status: 'PAID',
    paymentReference: 'BOC-NEFT-99381029',
    paidAt: '2026-11-22T16:30:00Z',
    payoutNotes: 'Weekly automated settlement batch successfully paid via Bank of Ceylon Corporate Banking.',
    items: [
      {
        orderId: 'ord-901',
        orderNumber: 'KC-20261116-891',
        deliveredAt: '2026-11-17T11:00:00Z',
        itemCount: 2,
        grossAmount: 3000000,
        commissionRate: 10,
        commissionAmount: 300000,
        netSellerAmount: 2700000,
        isHeld: false
      },
      {
        orderId: 'ord-902',
        orderNumber: 'KC-20261118-442',
        deliveredAt: '2026-11-19T14:30:00Z',
        itemCount: 1,
        grossAmount: 2000000,
        commissionRate: 10,
        commissionAmount: 200000,
        netSellerAmount: 1800000,
        isHeld: false
      },
      {
        orderId: 'ord-101',
        orderNumber: 'KC-20261115-001',
        deliveredAt: '2026-11-16T10:00:00Z',
        itemCount: 1,
        grossAmount: 1500000,
        commissionRate: 10,
        commissionAmount: 150000,
        netSellerAmount: 1350000,
        isHeld: true,
        holdReason: 'Active unresolved return request on order (RET-20261120-7A8B12)'
      }
    ],
    refundItems: [
      {
        refundNumber: 'REF-20261119-902811',
        orderNumber: 'KC-20261112-331',
        refundAmount: 222200,
        commissionAdjustment: 22200,
        sellerDeduction: 200000
      }
    ]
  },
  {
    _id: 'set-102',
    settlementReference: 'SET-20261122-B2088C',
    seller: {
      _id: 'sel-102',
      storeName: 'Aura of Lanka Perfumery',
      storeSlug: 'aura-of-lanka-perfumery',
      businessEmail: 'aura@lanka.lk',
      contactPhone: '0812233445',
      bankAccount: {
        bankName: 'Commercial Bank of Ceylon',
        branchName: 'Kandy City Centre Branch',
        accountHolderName: 'Aura of Lanka Enterprises',
        accountNumber: '1109928374'
      }
    },
    periodStart: '2026-11-15T00:00:00Z',
    periodEnd: '2026-11-21T23:59:59Z',
    totalEligibleOrders: 10,
    totalSales: 3000000, // 30,000 LKR
    totalCommission: 300000, // 3,000 LKR
    totalRefundDeductions: 0,
    otherAdjustments: 0,
    previousUnpaidBalance: 0,
    netPayable: 2700000, // 27,000 LKR
    amountPaid: 0,
    outstandingBalance: 2700000,
    heldOrdersCount: 0,
    heldAmount: 0,
    status: 'APPROVED',
    payoutNotes: 'Approved by finance officer. Scheduled for commercial bank fund transfer.',
    items: [
      {
        orderId: 'ord-801',
        orderNumber: 'KC-20261117-101',
        deliveredAt: '2026-11-18T10:00:00Z',
        itemCount: 3,
        grossAmount: 3000000,
        commissionRate: 10,
        commissionAmount: 300000,
        netSellerAmount: 2700000,
        isHeld: false
      }
    ],
    refundItems: []
  },
  {
    _id: 'set-103',
    settlementReference: 'SET-20261122-C3077D',
    seller: {
      _id: 'sel-103',
      storeName: 'Ceylon Heritage Artifacts',
      storeSlug: 'ceylon-heritage-artifacts',
      businessEmail: 'heritage@ceyloncrafts.lk',
      contactPhone: '0912233889',
      bankAccount: {
        bankName: 'Sampath Bank PLC',
        branchName: 'Galle Fort Super Branch',
        accountHolderName: 'Heritage Artifacts Studio',
        accountNumber: '00392817465'
      }
    },
    periodStart: '2026-11-15T00:00:00Z',
    periodEnd: '2026-11-21T23:59:59Z',
    totalEligibleOrders: 8,
    totalSales: 2000000, // 20,000 LKR
    totalCommission: 200000, // 2,000 LKR
    totalRefundDeductions: 100000, // 1,000 LKR
    otherAdjustments: 0,
    previousUnpaidBalance: 0,
    netPayable: 1700000, // 17,000 LKR
    amountPaid: 0,
    outstandingBalance: 1700000,
    heldOrdersCount: 1,
    heldAmount: 1200000,
    status: 'PENDING',
    payoutNotes: 'Pending final review and verification of active return dispute.',
    items: [
      {
        orderId: 'ord-701',
        orderNumber: 'KC-20261116-202',
        deliveredAt: '2026-11-17T15:00:00Z',
        itemCount: 2,
        grossAmount: 2000000,
        commissionRate: 10,
        commissionAmount: 200000,
        netSellerAmount: 1800000,
        isHeld: false
      },
      {
        orderId: 'ord-103',
        orderNumber: 'KC-20261118-005',
        deliveredAt: '2026-11-19T11:00:00Z',
        itemCount: 1,
        grossAmount: 1200000,
        commissionRate: 10,
        commissionAmount: 120000,
        netSellerAmount: 1080000,
        isHeld: true,
        holdReason: 'Active return request under review (RET-20261122-1A4D89)'
      }
    ],
    refundItems: [
      {
        refundNumber: 'REF-20261118-552200',
        orderNumber: 'KC-20261110-109',
        refundAmount: 111100,
        commissionAdjustment: 11100,
        sellerDeduction: 100000
      }
    ]
  }
];

// Active mock eligible orders for customer return request demo
export const customerEligibleOrders = [
  {
    orderId: 'ord-201',
    orderNumber: 'KC-20261120-771',
    deliveredAt: '2026-11-21T10:00:00Z',
    seller: {
      _id: 'sel-101',
      storeName: 'Royal Ceylon Horology'
    },
    items: [
      {
        orderItemId: 'item-201',
        productName: 'Ceylon Blue Sapphire Automatic Watch (Ref: CBS-01)',
        sku: 'WAT-CBS-001',
        purchasedQuantity: 2,
        returnableQuantity: 2,
        unitPrice: 1500000,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
      }
    ]
  },
  {
    orderId: 'ord-202',
    orderNumber: 'KC-20261119-553',
    deliveredAt: '2026-11-20T14:30:00Z',
    seller: {
      _id: 'sel-102',
      storeName: 'Aura of Lanka Perfumery'
    },
    items: [
      {
        orderItemId: 'item-202',
        productName: 'Ceylon Cardamom & Spice Cologne 50ml',
        sku: 'PERF-SPICE-005',
        purchasedQuantity: 1,
        returnableQuantity: 1,
        unitPrice: 180000,
        image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&auto=format&fit=crop&q=60'
      }
    ]
  }
];

export const returnService = {
  async getAllReturns(filters = {}) {
    // Only attempt remote administrative API request if an active auth token exists
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('kc_auth_token') : null;
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/returns/admin/all`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const json = await res.json();
          if (json.data && json.data.returns) return json.data.returns;
        }
      } catch {
        // Fallback to local returns data if backend is unreachable
      }
    }
    // Fallback to local
    return localReturns.filter((r) => {
      if (filters.status && filters.status !== 'ALL' && r.status !== filters.status) return false;
      if (filters.search) {
        const s = filters.search.toLowerCase();
        return (
          r.returnNumber.toLowerCase().includes(s) ||
          r.order?.orderNumber?.toLowerCase().includes(s) ||
          r.customer?.firstName?.toLowerCase().includes(s) ||
          r.seller?.storeName?.toLowerCase().includes(s)
        );
      }
      return true;
    });
  },

  async getCustomerReturns() {
    return localReturns;
  },

  async getSellerReturns(sellerId = 'sel-101') {
    return localReturns.filter((r) => r.seller._id === sellerId);
  },

  async createReturnRequest(data) {
    const returnNumber = `RET-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
    const newReq = {
      _id: `ret-${Date.now()}`,
      returnNumber,
      order: {
        _id: data.orderId,
        orderNumber: data.orderNumber || 'KC-20261120-771',
        grandTotal: data.originalItemAmount || 1500000,
        createdAt: new Date().toISOString()
      },
      subOrderId: 'sub-new',
      orderItemId: data.orderItemId,
      productSnapshot: {
        name: data.productName,
        sku: data.sku,
        unitPrice: data.unitPrice,
        productImage: data.productImage || ''
      },
      customer: {
        _id: 'cust-demo',
        firstName: 'Sunil',
        lastName: 'Wickramasinghe',
        email: 'sunil.w@gmail.com',
        phone: '0778899001'
      },
      seller: {
        _id: data.sellerId || 'sel-101',
        storeName: data.storeName || 'Royal Ceylon Horology',
        businessEmail: 'support@royalceylon.lk'
      },
      quantity: data.quantity,
      returnReason: data.returnReason,
      customerComments: data.customerComments || '',
      images: data.images || [],
      status: 'REQUESTED',
      statusHistory: [
        { status: 'REQUESTED', note: 'Return requested by customer', changedAt: new Date().toISOString() }
      ],
      rejectionReason: '',
      adminNotes: '',
      inspection: {},
      originalItemAmount: data.unitPrice * data.quantity,
      approvedRefundAmount: data.unitPrice * data.quantity,
      refundStatus: 'NONE',
      createdAt: new Date().toISOString()
    };
    localReturns = [newReq, ...localReturns];
    return newReq;
  },

  async reviewReturn(returnId, action, adminNotes = '', rejectionReason = '') {
    const r = localReturns.find((item) => item._id === returnId);
    if (!r) throw new Error('Return request not found');

    if (action === 'APPROVE') {
      r.status = 'APPROVED';
      r.adminNotes = adminNotes;
      r.statusHistory.push({
        status: 'APPROVED',
        note: 'Approved by admin: ' + (adminNotes || 'Request verified'),
        changedAt: new Date().toISOString()
      });
    } else {
      r.status = 'REJECTED';
      r.rejectionReason = rejectionReason;
      r.adminNotes = adminNotes;
      r.statusHistory.push({
        status: 'REJECTED',
        note: 'Rejected: ' + rejectionReason,
        changedAt: new Date().toISOString()
      });
    }
    return r;
  },

  async updateReturnStatus(returnId, nextStatus, note = '', trackingNumber = '', courierName = '') {
    const r = localReturns.find((item) => item._id === returnId);
    if (!r) throw new Error('Return request not found');
    r.status = nextStatus;
    if (trackingNumber) r.trackingNumber = trackingNumber;
    if (courierName) r.courierName = courierName;
    r.statusHistory.push({
      status: nextStatus,
      note: note || `Status updated to ${nextStatus}`,
      changedAt: new Date().toISOString()
    });
    return r;
  },

  async recordInspection(returnId, { condition, restockEligible, notes, approvedRefundAmount }) {
    const r = localReturns.find((item) => item._id === returnId);
    if (!r) throw new Error('Return request not found');
    r.inspection = {
      condition,
      restockEligible,
      notes,
      inspectedAt: new Date().toISOString()
    };
    r.approvedRefundAmount = approvedRefundAmount;
    r.status = approvedRefundAmount > 0 ? 'REFUND_PENDING' : 'INSPECTION_COMPLETED';
    r.statusHistory.push({
      status: r.status,
      note: `Inspection recorded (${condition}). Approved Refund: LKR ${(approvedRefundAmount / 100).toFixed(2)}. Restock: ${restockEligible ? 'Yes' : 'No'}`,
      changedAt: new Date().toISOString()
    });
    return r;
  },

  async executeRefund(returnId, { isManual = false, refundMethod = 'GATEWAY', gatewayRefundReference = '', notes = '' }) {
    const r = localReturns.find((item) => item._id === returnId);
    if (!r) throw new Error('Return request not found');
    const ref = gatewayRefundReference || `REF-TX-${Date.now()}`;
    r.status = 'REFUNDED';
    r.refundStatus = 'COMPLETED';
    r.refund = {
      _id: `ref-${Date.now()}`,
      refundNumber: `REF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`,
      amount: r.approvedRefundAmount,
      isManual,
      refundMethod,
      gatewayRefundReference: ref,
      refundDate: new Date().toISOString(),
      notes
    };
    r.statusHistory.push({
      status: 'REFUNDED',
      note: `Refund of LKR ${(r.approvedRefundAmount / 100).toFixed(2)} disbursed (${isManual ? 'Manual Bank Transfer' : 'Payment Gateway'}). Ref: ${ref}`,
      changedAt: new Date().toISOString()
    });
    return r;
  },

  async closeReturn(returnId, note = '') {
    const r = localReturns.find((item) => item._id === returnId);
    if (!r) throw new Error('Return request not found');
    r.status = 'RETURN_CLOSED';
    r.statusHistory.push({
      status: 'RETURN_CLOSED',
      note: note || 'Return closed and archived',
      changedAt: new Date().toISOString()
    });
    return r;
  }
};

export const payoutService = {
  async listSettlements(filters = {}) {
    return localSettlements.filter((s) => {
      if (filters.status && filters.status !== 'ALL' && s.status !== filters.status) return false;
      if (filters.sellerId && s.seller._id !== filters.sellerId) return false;
      return true;
    });
  },

  async getSettlementById(id) {
    const s = localSettlements.find((item) => item._id === id);
    if (!s) throw new Error('Settlement report not found');
    return s;
  },

  async generateWeeklySettlement({ sellerId, periodStart, periodEnd, otherAdjustments = 0 }) {
    const seller = localSettlements.find((s) => s.seller._id === sellerId)?.seller || {
      _id: sellerId,
      storeName: 'Selected Seller Store',
      storeSlug: 'selected-store',
      bankAccount: { bankName: 'Commercial Bank', accountNumber: '1234567890', accountHolderName: 'Store LLC' }
    };

    const settlementReference = `SET-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;

    const newSettlement = {
      _id: `set-${Date.now()}`,
      settlementReference,
      seller,
      periodStart: new Date(periodStart).toISOString(),
      periodEnd: new Date(periodEnd).toISOString(),
      totalEligibleOrders: 5,
      totalSales: 2500000,
      totalCommission: 250000,
      totalRefundDeductions: 0,
      otherAdjustments: otherAdjustments || 0,
      previousUnpaidBalance: 0,
      netPayable: 2250000 + (otherAdjustments || 0),
      amountPaid: 0,
      outstandingBalance: 2250000 + (otherAdjustments || 0),
      heldOrdersCount: 0,
      heldAmount: 0,
      status: 'PENDING',
      payoutNotes: 'Newly generated weekly settlement report',
      items: [
        {
          orderId: `ord-${Date.now()}`,
          orderNumber: 'KC-20261120-991',
          deliveredAt: new Date(periodStart).toISOString(),
          itemCount: 2,
          grossAmount: 2500000,
          commissionRate: 10,
          commissionAmount: 250000,
          netSellerAmount: 2250000,
          isHeld: false
        }
      ],
      refundItems: []
    };

    localSettlements = [newSettlement, ...localSettlements];
    return newSettlement;
  },

  async approveSettlement(id) {
    const s = localSettlements.find((item) => item._id === id);
    if (!s) throw new Error('Settlement not found');
    s.status = 'APPROVED';
    return s;
  },

  async holdSettlement(id, holdReason = '') {
    const s = localSettlements.find((item) => item._id === id);
    if (!s) throw new Error('Settlement not found');
    s.status = 'ON_HOLD';
    s.holdReason = holdReason;
    return s;
  },

  async releaseSettlementHold(id) {
    const s = localSettlements.find((item) => item._id === id);
    if (!s) throw new Error('Settlement not found');
    s.status = 'APPROVED';
    s.holdReason = '';
    return s;
  },

  async recordManualPayout(id, { paymentReference, bankName, accountNumber, accountHolderName, payoutNotes, paymentDate }) {
    const s = localSettlements.find((item) => item._id === id);
    if (!s) throw new Error('Settlement not found');
    s.status = 'PAID';
    s.amountPaid = s.netPayable;
    s.outstandingBalance = 0;
    s.paymentReference = paymentReference;
    s.paidAt = paymentDate || new Date().toISOString();
    s.payoutNotes = payoutNotes || 'Manual bank transfer recorded by Super Admin';
    if (bankName || accountNumber) {
      s.seller.bankAccount = {
        ...s.seller.bankAccount,
        bankName: bankName || s.seller.bankAccount?.bankName,
        accountNumber: accountNumber || s.seller.bankAccount?.accountNumber,
        accountHolderName: accountHolderName || s.seller.bankAccount?.accountHolderName
      };
    }
    return s;
  },

  generateCsvExport(settlements) {
    const headers = [
      'Settlement Reference',
      'Seller Name',
      'Period Start',
      'Period End',
      'Eligible Orders',
      'Gross Sales (LKR)',
      'Marketplace Commission (LKR)',
      'Refund Deductions (LKR)',
      'Other Adjustments (LKR)',
      'Previous Unpaid Balance (LKR)',
      'Total Net Payable (LKR)',
      'Amount Paid (LKR)',
      'Outstanding Balance (LKR)',
      'Status',
      'Payment Reference'
    ];

    const rows = settlements.map((s) => [
      `"${s.settlementReference}"`,
      `"${s.seller?.storeName || 'N/A'}"`,
      `"${new Date(s.periodStart).toISOString().slice(0, 10)}"`,
      `"${new Date(s.periodEnd).toISOString().slice(0, 10)}"`,
      s.totalEligibleOrders || 0,
      (s.totalSales / 100).toFixed(2),
      (s.totalCommission / 100).toFixed(2),
      (s.totalRefundDeductions / 100).toFixed(2),
      ((s.otherAdjustments || 0) / 100).toFixed(2),
      ((s.previousUnpaidBalance || 0) / 100).toFixed(2),
      (s.netPayable / 100).toFixed(2),
      ((s.amountPaid || 0) / 100).toFixed(2),
      ((s.outstandingBalance || 0) / 100).toFixed(2),
      `"${s.status}"`,
      `"${s.paymentReference || ''}"`
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
};

// ==========================================
// Seller Onboarding & KYC Management Service
// ==========================================

let localSellerApplications = [
  {
    _id: 'app-001',
    applicationNumber: 'APP-20261120-77A1',
    user: {
      _id: 'usr-101',
      name: 'Dinesh Wickramasinghe',
      email: 'dinesh.w@ceylonspices.lk',
      phone: '0772345678',
      role: 'CUSTOMER'
    },
    seller: {
      _id: 'sel-201',
      storeName: 'Ceylon Spices & Essential Oils',
      storeSlug: 'ceylon-spices-essential-oils',
      status: 'PENDING_REVIEW'
    },
    personalInfo: {
      fullName: 'Dinesh Wickramasinghe',
      contactPersonName: 'Dinesh Wickramasinghe',
      email: 'dinesh.w@ceylonspices.lk',
      primaryPhone: '0772345678',
      altPhone: '0719876543',
      residentialAddress: {
        street: '24 Flower Road',
        city: 'Colombo 07',
        district: 'Colombo',
        postalCode: '00700',
        country: 'Sri Lanka'
      }
    },
    kycInfo: {
      nicNumber: '********6789',
      nicFrontDocument: {
        fileId: 'kyc_doc_nic_front_001',
        originalName: 'NIC_Front_Dinesh.jpg',
        mimeType: 'image/jpeg',
        size: 245000,
        url: '/api/v1/sellers/documents/kyc_doc_nic_front_001',
        documentType: 'NIC_FRONT',
        uploadedAt: '2026-11-20T08:30:00Z'
      },
      nicBackDocument: {
        fileId: 'kyc_doc_nic_back_001',
        originalName: 'NIC_Back_Dinesh.jpg',
        mimeType: 'image/jpeg',
        size: 230000,
        url: '/api/v1/sellers/documents/kyc_doc_nic_back_001',
        documentType: 'NIC_BACK',
        uploadedAt: '2026-11-20T08:31:00Z'
      },
      verificationStatus: 'PENDING'
    },
    businessInfo: {
      natureOfBusiness: 'Organic Ceylon Spice Cultivation & Essential Oils Export',
      businessName: 'Ceylon Spices & Essential Oils',
      businessType: 'SOLE_PROPRIETORSHIP',
      isRegisteredBusiness: true,
      businessRegistrationNumber: 'PV-889922',
      businessRegistrationDocument: {
        fileId: 'kyc_doc_br_001',
        originalName: 'BR_Certificate_Spices.pdf',
        mimeType: 'application/pdf',
        size: 512000,
        url: '/api/v1/sellers/documents/kyc_doc_br_001',
        documentType: 'BUSINESS_REGISTRATION',
        uploadedAt: '2026-11-20T08:32:00Z'
      },
      businessAddress: {
        street: '150 Kandy Road',
        city: 'Kadawatha',
        district: 'Gampaha',
        province: 'Western',
        postalCode: '11850',
        country: 'Sri Lanka'
      },
      businessPhone: '0112876543',
      businessEmail: 'info@ceylonspices.lk',
      businessDescription: 'Direct-from-estate exporter of premium cinnamon quills, cardamom pods, and clove essential oils.',
      intendedCategories: ['Lifestyle Products', 'Perfumes']
    },
    bankInfo: {
      bankName: 'Commercial Bank of Ceylon',
      branchName: 'Kollupitiya',
      accountHolderName: 'Dinesh Wickramasinghe',
      accountNumber: '****-****-4567'
    },
    additionalInfo: {
      storeLogo: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200&auto=format&fit=crop&q=60',
      socialLinks: {
        website: 'https://ceylonspices.lk',
        facebook: 'https://facebook.com/ceylonspiceslk',
        instagram: 'https://instagram.com/ceylonspiceslk'
      }
    },
    status: 'PENDING_REVIEW',
    submittedAt: '2026-11-20T08:35:00Z',
    auditTrail: [
      {
        action: 'APPLICATION_SUBMITTED',
        performedBy: { name: 'Dinesh Wickramasinghe', role: 'CUSTOMER' },
        notes: 'Initial multi-step seller application submitted with KYC documents',
        timestamp: '2026-11-20T08:35:00Z'
      }
    ]
  },
  {
    _id: 'app-002',
    applicationNumber: 'APP-20261118-88B2',
    user: {
      _id: 'usr-102',
      name: 'Fathima Rizwana',
      email: 'rizwana@lankasapphire.com',
      phone: '0714567890',
      role: 'CUSTOMER'
    },
    seller: {
      _id: 'sel-202',
      storeName: 'Lanka Sapphire & Gemology',
      storeSlug: 'lanka-sapphire-gemology',
      status: 'ADDITIONAL_INFORMATION_REQUIRED'
    },
    personalInfo: {
      fullName: 'Fathima Rizwana',
      email: 'rizwana@lankasapphire.com',
      primaryPhone: '0714567890',
      residentialAddress: {
        street: '45 Gem City Road',
        city: 'Ratnapura',
        district: 'Ratnapura',
        country: 'Sri Lanka'
      }
    },
    kycInfo: {
      nicNumber: '********9012',
      nicFrontDocument: {
        fileId: 'kyc_doc_nic_front_002',
        originalName: 'NIC_Front_Rizwana.jpg',
        mimeType: 'image/jpeg',
        size: 320000,
        url: '/api/v1/sellers/documents/kyc_doc_nic_front_002',
        documentType: 'NIC_FRONT',
        uploadedAt: '2026-11-18T10:00:00Z'
      },
      nicBackDocument: null,
      verificationStatus: 'PENDING'
    },
    businessInfo: {
      natureOfBusiness: 'Certified Ceylon Gemstones & Fine Jewellery',
      businessName: 'Lanka Sapphire & Gemology',
      businessType: 'PRIVATE_LIMITED',
      isRegisteredBusiness: true,
      businessRegistrationNumber: 'PV-104921',
      businessAddress: {
        street: '88 Main Street',
        city: 'Ratnapura',
        district: 'Ratnapura',
        country: 'Sri Lanka'
      },
      businessPhone: '0452223344',
      businessEmail: 'support@lankasapphire.com',
      businessDescription: 'Certified natural unheated Ceylon blue sapphires and yellow sapphires.',
      intendedCategories: ['Collectibles', 'Watches']
    },
    bankInfo: {
      bankName: 'Hatton National Bank',
      branchName: 'Ratnapura',
      accountHolderName: 'Lanka Sapphire Pvt Ltd',
      accountNumber: '****-****-8811'
    },
    additionalInfoRequested: {
      notes: 'The NIC back side image was missing. Please upload a clear color scan of the NIC reverse side and NGJA gem dealer license.',
      requestedFields: [],
      requestedDocuments: ['NIC_BACK', 'BUSINESS_REGISTRATION'],
      requestedAt: '2026-11-19T11:00:00Z'
    },
    status: 'ADDITIONAL_INFORMATION_REQUIRED',
    submittedAt: '2026-11-18T10:15:00Z',
    auditTrail: [
      {
        action: 'APPLICATION_SUBMITTED',
        performedBy: { name: 'Fathima Rizwana', role: 'CUSTOMER' },
        notes: 'Application submitted',
        timestamp: '2026-11-18T10:15:00Z'
      },
      {
        action: 'ADDITIONAL_INFO_REQUESTED',
        performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
        notes: 'Missing NIC back document',
        timestamp: '2026-11-19T11:00:00Z'
      }
    ]
  },
  {
    _id: 'app-003',
    applicationNumber: 'APP-20261115-99C3',
    user: {
      _id: 'usr-103',
      name: 'Chathura Senanayake',
      email: 'chathura@kandycraft.lk',
      phone: '0723456789',
      role: 'SELLER'
    },
    seller: {
      _id: 'sel-203',
      storeName: 'Kandy Craft & Batik Studio',
      storeSlug: 'kandy-craft-batik-studio',
      sellerIdNumber: 'SEL-CEYLON-0042',
      status: 'APPROVED',
      commissionRate: 10,
      approvedAt: '2026-11-16T14:00:00Z'
    },
    personalInfo: {
      fullName: 'Chathura Senanayake',
      email: 'chathura@kandycraft.lk',
      primaryPhone: '0723456789',
      residentialAddress: {
        street: '12 Temple Street',
        city: 'Kandy',
        district: 'Kandy',
        country: 'Sri Lanka'
      }
    },
    kycInfo: {
      nicNumber: '********8901',
      nicFrontDocument: {
        fileId: 'kyc_doc_nic_front_003',
        originalName: 'NIC_Front_Chathura.png',
        mimeType: 'image/png',
        size: 410000,
        url: '/api/v1/sellers/documents/kyc_doc_nic_front_003',
        documentType: 'NIC_FRONT',
        uploadedAt: '2026-11-15T09:00:00Z'
      },
      nicBackDocument: {
        fileId: 'kyc_doc_nic_back_003',
        originalName: 'NIC_Back_Chathura.png',
        mimeType: 'image/png',
        size: 395000,
        url: '/api/v1/sellers/documents/kyc_doc_nic_back_003',
        documentType: 'NIC_BACK',
        uploadedAt: '2026-11-15T09:01:00Z'
      },
      verificationStatus: 'VERIFIED'
    },
    businessInfo: {
      natureOfBusiness: 'Handcrafted Traditional Sri Lankan Batiks and Wooden Masks',
      businessName: 'Kandy Craft & Batik Studio',
      businessType: 'PARTNERSHIP',
      isRegisteredBusiness: true,
      businessRegistrationNumber: 'KN-554411',
      businessAddress: {
        street: '12 Temple Street',
        city: 'Kandy',
        district: 'Kandy',
        country: 'Sri Lanka'
      },
      businessPhone: '0812234567',
      businessEmail: 'contact@kandycraft.lk',
      businessDescription: 'Master craftsmen of authentic Kandyan traditional art, masks and hand-dyed silks.',
      intendedCategories: ['Collectibles', 'Lifestyle Products']
    },
    bankInfo: {
      bankName: 'Bank of Ceylon',
      branchName: 'Kandy City Centre',
      accountHolderName: 'Kandy Craft Partners',
      accountNumber: '****-****-1100'
    },
    status: 'APPROVED',
    submittedAt: '2026-11-15T09:10:00Z',
    approvedAt: '2026-11-16T14:00:00Z',
    auditTrail: [
      {
        action: 'APPLICATION_SUBMITTED',
        performedBy: { name: 'Chathura Senanayake', role: 'CUSTOMER' },
        notes: 'Application submitted',
        timestamp: '2026-11-15T09:10:00Z'
      },
      {
        action: 'APPLICATION_APPROVED',
        performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
        notes: 'KYC verified and business registration approved. Commission rate set to 10%. Seller ID assigned: SEL-CEYLON-0042',
        timestamp: '2026-11-16T14:00:00Z'
      }
    ]
  },
  {
    _id: 'app-004',
    applicationNumber: 'APP-20261112-11D4',
    user: {
      _id: 'usr-104',
      name: 'Sunil Kumara',
      email: 'sunil@replica-electronics.lk',
      phone: '0751122334',
      role: 'CUSTOMER'
    },
    seller: {
      _id: 'sel-204',
      storeName: 'Replica Electronics Hub',
      storeSlug: 'replica-electronics-hub',
      status: 'REJECTED'
    },
    personalInfo: {
      fullName: 'Sunil Kumara',
      email: 'sunil@replica-electronics.lk',
      primaryPhone: '0751122334',
      residentialAddress: { street: 'Pettah 1st Cross St', city: 'Colombo 11', district: 'Colombo' }
    },
    kycInfo: {
      nicNumber: '********3344',
      verificationStatus: 'REJECTED'
    },
    businessInfo: {
      businessName: 'Replica Electronics Hub',
      businessType: 'INDIVIDUAL',
      businessPhone: '0751122334',
      businessEmail: 'sunil@replica-electronics.lk',
      intendedCategories: ['Watches']
    },
    bankInfo: {
      bankName: 'Sampath Bank',
      branchName: 'Pettah',
      accountHolderName: 'Sunil Kumara',
      accountNumber: '****-****-9922'
    },
    status: 'REJECTED',
    rejectionReason: 'Counterfeit brand goods and replica products violate Kade Ceylon Marketplace Policy. National identity document copy unreadable.',
    submittedAt: '2026-11-12T11:00:00Z',
    auditTrail: [
      {
        action: 'APPLICATION_SUBMITTED',
        performedBy: { name: 'Sunil Kumara', role: 'CUSTOMER' },
        notes: 'Application submitted',
        timestamp: '2026-11-12T11:00:00Z'
      },
      {
        action: 'APPLICATION_REJECTED',
        performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
        notes: 'Rejected due to trademark policy violation',
        timestamp: '2026-11-13T10:00:00Z'
      }
    ]
  },
  {
    _id: 'app-005',
    applicationNumber: 'APP-20261110-22E5',
    user: {
      _id: 'usr-105',
      name: 'Roshan De Silva',
      email: 'roshan@colombowatches.lk',
      phone: '0776543210',
      role: 'SELLER'
    },
    seller: {
      _id: 'sel-205',
      storeName: 'Colombo Prestige Watches',
      storeSlug: 'colombo-prestige-watches',
      sellerIdNumber: 'SEL-CEYLON-0019',
      status: 'SUSPENDED',
      suspensionReason: 'Customer dispute rate exceeded marketplace threshold (4.8%) and multiple unfulfilled warranty claims reported.'
    },
    personalInfo: {
      fullName: 'Roshan De Silva',
      email: 'roshan@colombowatches.lk',
      primaryPhone: '0776543210',
      residentialAddress: { street: 'Duplication Rd', city: 'Colombo 03', district: 'Colombo' }
    },
    kycInfo: {
      nicNumber: '********5566',
      verificationStatus: 'VERIFIED'
    },
    businessInfo: {
      businessName: 'Colombo Prestige Watches',
      businessType: 'PRIVATE_LIMITED',
      businessPhone: '0112555666',
      businessEmail: 'contact@colombowatches.lk',
      intendedCategories: ['Watches']
    },
    bankInfo: {
      bankName: 'Seylan Bank',
      branchName: 'Colombo 03',
      accountHolderName: 'Colombo Prestige Pvt Ltd',
      accountNumber: '****-****-7733'
    },
    status: 'SUSPENDED',
    submittedAt: '2026-11-10T12:00:00Z',
    auditTrail: [
      {
        action: 'SELLER_SUSPENDED',
        performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
        notes: 'Store suspended due to excessive dispute rate. Operations paused.',
        timestamp: '2026-11-19T16:00:00Z'
      }
    ]
  }
];

export const sellerService = {
  async submitOnboarding(onboardingData) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/onboarding/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(onboardingData)
      });
      if (response.ok) {
        const result = await response.json();
        return result.data;
      }
    } catch {
      // Fallback to local simulation
    }

    const appNumber = `APP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const newApp = {
      _id: `app-local-${Date.now()}`,
      applicationNumber: appNumber,
      user: {
        name: onboardingData.personalInfo.fullName,
        email: onboardingData.personalInfo.email,
        phone: onboardingData.personalInfo.primaryPhone,
        role: 'CUSTOMER'
      },
      seller: {
        _id: `sel-local-${Date.now()}`,
        storeName: onboardingData.businessInfo?.businessName || onboardingData.storeName,
        status: 'PENDING_REVIEW'
      },
      personalInfo: onboardingData.personalInfo,
      kycInfo: {
        ...onboardingData.kycInfo,
        nicNumber: onboardingData.kycInfo?.nicNumber
          ? `${'*'.repeat(Math.max(0, onboardingData.kycInfo.nicNumber.length - 4))}${onboardingData.kycInfo.nicNumber.slice(-4)}`
          : '***'
      },
      businessInfo: onboardingData.businessInfo,
      bankInfo: {
        ...onboardingData.bankInfo,
        accountNumber: `****-****-${(onboardingData.bankInfo?.accountNumber || '1234').slice(-4)}`
      },
      additionalInfo: onboardingData.additionalInfo || {},
      status: 'PENDING_REVIEW',
      submittedAt: new Date().toISOString(),
      auditTrail: [
        {
          action: 'APPLICATION_SUBMITTED',
          performedBy: { name: onboardingData.personalInfo.fullName, role: 'CUSTOMER' },
          notes: 'Application submitted successfully for Super Admin review',
          timestamp: new Date().toISOString()
        }
      ]
    };

    localSellerApplications = [newApp, ...localSellerApplications];
    return { application: newApp, seller: newApp.seller };
  },

  async getRegistrationStatus() {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/registration-status`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (response.ok) {
        const result = await response.json();
        return result.data;
      }
    } catch {
      // Fallback
    }

    // Default simulation returns the most recent active or pending application
    const app = localSellerApplications[0];
    if (!app) {
      return { hasApplication: false, status: 'NOT_STARTED' };
    }
    return {
      hasApplication: true,
      status: app.status,
      application: app,
      seller: app.seller
    };
  },

  async resubmitApplication(updateData) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/application/resubmit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(updateData)
      });
      if (response.ok) {
        const result = await response.json();
        return result.data.application;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find(
      (a) => a.status === 'ADDITIONAL_INFORMATION_REQUIRED' || a.status === 'REJECTED'
    ) || localSellerApplications[0];

    if (app) {
      app.status = 'PENDING_REVIEW';
      if (app.seller) app.seller.status = 'PENDING_REVIEW';
      app.auditTrail.push({
        action: 'APPLICATION_RESUBMITTED',
        performedBy: { name: 'Applicant', role: 'CUSTOMER' },
        notes: updateData.resubmissionNotes || 'Resubmitted updated documentation',
        timestamp: new Date().toISOString()
      });
      return app;
    }
    throw new Error('Application not eligible for resubmission');
  },

  async uploadKycDocument(file, documentType = 'NIC_FRONT') {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);

      const response = await fetch(`${API_BASE}/sellers/documents/upload-kyc`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: formData
      });
      if (response.ok) {
        const result = await response.json();
        return result.data;
      }
    } catch {
      // Fallback simulation
    }

    const mockFileId = `kyc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return {
      fileId: mockFileId,
      originalName: file?.name || `${documentType.toLowerCase()}.pdf`,
      mimeType: file?.type || 'application/pdf',
      size: file?.size || 150000,
      url: `/api/v1/sellers/documents/${mockFileId}`,
      documentType,
      uploadedAt: new Date().toISOString()
    };
  },

  async listApplications(queryParams = {}) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const query = new URLSearchParams(queryParams).toString();
      const response = await fetch(`${API_BASE}/sellers/applications?${query}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (response.ok) {
        const result = await response.json();
        return result.data.applications;
      }
    } catch {
      // Fallback
    }

    let filtered = [...localSellerApplications];
    if (queryParams.status && queryParams.status !== 'ALL') {
      filtered = filtered.filter((a) => a.status === queryParams.status);
    }
    if (queryParams.businessType && queryParams.businessType !== 'ALL') {
      filtered = filtered.filter((a) => a.businessInfo?.businessType === queryParams.businessType);
    }
    if (queryParams.search) {
      const s = queryParams.search.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.applicationNumber.toLowerCase().includes(s) ||
          a.businessInfo?.businessName?.toLowerCase().includes(s) ||
          a.personalInfo?.fullName?.toLowerCase().includes(s)
      );
    }
    return filtered;
  },

  async getApplicationById(id) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/applications/${id}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (response.ok) {
        const result = await response.json();
        return result.data.application;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find((a) => a._id === id || a.applicationNumber === id);
    if (!app) throw new Error('Seller application not found');
    return app;
  },

  async approveApplication(id, { commissionRate = 10, notes = '' }) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/applications/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ commissionRate: Number(commissionRate), notes })
      });
      if (response.ok) {
        const result = await response.json();
        return result.data;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find((a) => a._id === id);
    if (!app) throw new Error('Application not found');

    const sellerIdNumber = `SEL-CEYLON-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    app.status = 'APPROVED';
    app.approvedAt = new Date().toISOString();
    if (app.seller) {
      app.seller.status = 'APPROVED';
      app.seller.sellerIdNumber = sellerIdNumber;
      app.seller.commissionRate = commissionRate;
    }
    if (app.user) {
      app.user.role = 'SELLER';
    }

    app.auditTrail.push({
      action: 'APPLICATION_APPROVED',
      performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
      notes: notes || `Approved with ${commissionRate}% commission. Seller ID: ${sellerIdNumber}`,
      timestamp: new Date().toISOString()
    });

    return { application: app, seller: app.seller };
  },

  async rejectApplication(id, { rejectionReason }) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/applications/${id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ rejectionReason })
      });
      if (response.ok) {
        const result = await response.json();
        return result.data;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find((a) => a._id === id);
    if (!app) throw new Error('Application not found');

    app.status = 'REJECTED';
    app.rejectionReason = rejectionReason;
    if (app.seller) {
      app.seller.status = 'REJECTED';
      app.seller.rejectionReason = rejectionReason;
    }

    app.auditTrail.push({
      action: 'APPLICATION_REJECTED',
      performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
      notes: `Rejected: ${rejectionReason}`,
      timestamp: new Date().toISOString()
    });

    return { application: app, seller: app.seller };
  },

  async requestAdditionalInfo(id, { notes, requestedFields = [], requestedDocuments = [] }) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/applications/${id}/request-info`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ notes, requestedFields, requestedDocuments })
      });
      if (response.ok) {
        const result = await response.json();
        return result.data.application;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find((a) => a._id === id);
    if (!app) throw new Error('Application not found');

    app.status = 'ADDITIONAL_INFORMATION_REQUIRED';
    app.additionalInfoRequested = {
      notes,
      requestedFields,
      requestedDocuments,
      requestedAt: new Date().toISOString()
    };
    if (app.seller) {
      app.seller.status = 'ADDITIONAL_INFORMATION_REQUIRED';
    }

    app.auditTrail.push({
      action: 'ADDITIONAL_INFO_REQUESTED',
      performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
      notes: `Information requested: ${notes}`,
      timestamp: new Date().toISOString()
    });

    return app;
  },

  async suspendSeller(sellerId, { suspensionReason }) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/${sellerId}/suspend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ suspensionReason })
      });
      if (response.ok) {
        const result = await response.json();
        return result.data.seller;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find(
      (a) => a.seller?._id === sellerId || a._id === sellerId
    );
    if (app) {
      app.status = 'SUSPENDED';
      if (app.seller) {
        app.seller.status = 'SUSPENDED';
        app.seller.suspensionReason = suspensionReason;
      }
      app.auditTrail.push({
        action: 'SELLER_SUSPENDED',
        performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
        notes: `Suspended: ${suspensionReason}`,
        timestamp: new Date().toISOString()
      });
      return app.seller;
    }
    throw new Error('Seller not found');
  },

  async reactivateSeller(sellerId) {
    try {
      const token = localStorage.getItem('kc_auth_token');
      const response = await fetch(`${API_BASE}/sellers/${sellerId}/reactivate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (response.ok) {
        const result = await response.json();
        return result.data.seller;
      }
    } catch {
      // Fallback
    }

    const app = localSellerApplications.find(
      (a) => a.seller?._id === sellerId || a._id === sellerId
    );
    if (app) {
      app.status = 'APPROVED';
      if (app.seller) {
        app.seller.status = 'APPROVED';
        app.seller.suspensionReason = '';
      }
      app.auditTrail.push({
        action: 'SELLER_REACTIVATED',
        performedBy: { name: 'Super Admin', role: 'SUPER_ADMIN' },
        notes: 'Seller account reactivated by Super Admin',
        timestamp: new Date().toISOString()
      });
      return app.seller;
    }
    throw new Error('Seller not found');
  }
};
