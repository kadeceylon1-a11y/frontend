import apiClient from './apiClient.js';
export { apiClient };
export { authService } from './authService.js';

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
        const res = await fetch(`${apiClient.baseURL}/returns/admin/all`, {
          credentials: 'include',
          headers: {
            Authorization: `Bearer ${token}`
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
// (Direct Backend API via apiClient - No Silent Mock Fallback)
// ==========================================

export const sellerService = {
  async submitOnboarding(onboardingData) {
    const res = await apiClient.post('/sellers/onboarding/submit', onboardingData);
    return res?.data || res;
  },

  async getRegistrationStatus() {
    const res = await apiClient.get('/sellers/registration-status');
    return res?.data || res;
  },

  async resubmitApplication(updateData) {
    const res = await apiClient.post('/sellers/application/resubmit', updateData);
    return res?.data?.application || res?.application || res?.data || res;
  },

  async uploadKycDocument(file, documentType = 'NIC_FRONT') {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', documentType);
    const res = await apiClient.upload('/sellers/documents/upload-kyc', formData);
    return res?.data || res;
  },

  async getPrivateDocumentBlob(fileId) {
    return apiClient.getBlob(`/sellers/documents/${fileId}`);
  },

  async listApplications(queryParams = {}) {
    const params = {};
    if (queryParams.status && queryParams.status !== 'ALL') {
      params.status = queryParams.status;
    }
    if (queryParams.businessType && queryParams.businessType !== 'ALL') {
      params.businessType = queryParams.businessType;
    }
    if (queryParams.search && queryParams.search.trim()) {
      params.search = queryParams.search.trim();
    }
    if (queryParams.page) params.page = queryParams.page;
    if (queryParams.limit) params.limit = queryParams.limit;

    const res = await apiClient.get('/sellers/applications', { params });
    return res?.data?.applications || res?.applications || [];
  },

  async getApplicationById(id) {
    const res = await apiClient.get(`/sellers/applications/${id}`);
    return res?.data?.application || res?.application || res?.data || res;
  },

  async approveApplication(id, { commissionRate = 10, notes = '' } = {}) {
    const res = await apiClient.post(`/sellers/applications/${id}/approve`, {
      commissionRate: Number(commissionRate),
      notes
    });
    return res?.data || res;
  },

  async rejectApplication(id, { rejectionReason }) {
    const res = await apiClient.post(`/sellers/applications/${id}/reject`, {
      rejectionReason
    });
    return res?.data || res;
  },

  async requestAdditionalInfo(id, { notes, requestedFields = [], requestedDocuments = [] }) {
    const res = await apiClient.post(`/sellers/applications/${id}/request-info`, {
      notes,
      requestedFields,
      requestedDocuments
    });
    return res?.data?.application || res?.application || res?.data || res;
  },

  async suspendSeller(sellerId, { suspensionReason }) {
    const res = await apiClient.post(`/sellers/${sellerId}/suspend`, {
      suspensionReason
    });
    return res?.data?.seller || res?.seller || res?.data || res;
  },

  async reactivateSeller(sellerId) {
    const res = await apiClient.post(`/sellers/${sellerId}/reactivate`);
    return res?.data?.seller || res?.seller || res?.data || res;
  }
};
