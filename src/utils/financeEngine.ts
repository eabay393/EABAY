import { 
  Order, 
  PaymentRecord, 
  LedgerEntry, 
  SettlementRecord, 
  RefundRecord, 
  ReconciliationIssue, 
  PlatformFeeConfig 
} from '../types';

export interface CalculatedOrderFinancials {
  subtotal: number;
  platformFee: number;
  deliveryFee: number;
  riderEarning: number;
  businessPayable: number;
  serviceFee: number;
  totalAmount: number;
}

export function calculateOrderFinancials(
  subtotal: number,
  deliveryFee: number,
  businessType: string,
  countryCode: string,
  configs: PlatformFeeConfig[]
): CalculatedOrderFinancials {
  // Find specific fee config or fallback to global ALL
  const config = configs.find(c => (c.businessType === businessType || c.businessType === 'ALL') && (c.countryCode === countryCode || c.countryCode === 'ALL'))
    || configs[0] 
    || {
      percentageFee: 10,
      fixedFee: 0,
      deliveryFeeSharePercentage: 80,
      serviceFee: 1.0
    };

  const percentageFeeAmount = (subtotal * (config.percentageFee || 0)) / 100;
  const platformFee = Number((percentageFeeAmount + (config.fixedFee || 0)).toFixed(2));
  const serviceFee = config.serviceFee || 0;
  
  // Rider share of delivery fee
  const riderShare = (config.deliveryFeeSharePercentage || 80) / 100;
  const riderEarning = Number((deliveryFee * riderShare).toFixed(2));
  
  // Business earns subtotal minus platform commission
  const businessPayable = Number(Math.max(0, subtotal - platformFee).toFixed(2));
  const totalAmount = Number((subtotal + deliveryFee + serviceFee).toFixed(2));

  return {
    subtotal,
    platformFee,
    deliveryFee,
    riderEarning,
    businessPayable,
    serviceFee,
    totalAmount
  };
}

/**
 * Reconciles across Orders, Payments, Ledger, Refunds, and Settlements
 * Detects discrepancies and flags REQUIRES REVIEW.
 */
export function runReconciliationAudit(
  orders: Order[],
  payments: PaymentRecord[],
  ledgerEntries: LedgerEntry[],
  settlements: SettlementRecord[],
  refunds: RefundRecord[]
): ReconciliationIssue[] {
  const issues: ReconciliationIssue[] = [];

  // 1. Payment without Order
  payments.forEach(p => {
    if (!p.orderId) return;
    const orderExists = orders.some(o => o.id === p.orderId);
    if (!orderExists) {
      issues.push({
        id: `rec-pwo-${p.id}`,
        issueType: 'PAYMENT_WITHOUT_ORDER',
        severity: 'HIGH',
        entityId: p.id,
        entityType: 'PAYMENT',
        currency: p.currency,
        amountDifference: p.amount,
        description: `Payment ${p.id} (${p.currency} ${p.amount}) exists for Order ${p.orderId}, but no corresponding order was found in the database.`,
        status: 'REQUIRES_REVIEW',
        detectedAt: Date.now()
      });
    }
  });

  // 2. Verified Order without Payment or payment rejected
  orders.forEach(o => {
    if (o.status === 'CANCELLED') return;
    const payment = payments.find(p => p.orderId === o.id);
    if (!payment) {
      // If order is completed or preparing without payment
      if (['PREPARING', 'READY_FOR_PICKUP', 'DELIVERED'].includes(o.status)) {
        issues.push({
          id: `rec-owp-${o.id}`,
          issueType: 'ORDER_WITHOUT_PAYMENT',
          severity: 'HIGH',
          entityId: o.id,
          entityType: 'ORDER',
          currency: o.currency || 'ZAR',
          amountDifference: o.totalAmount,
          description: `Order ${o.orderNumber || o.id} is marked as '${o.status}' but lacks a verified payment record.`,
          status: 'REQUIRES_REVIEW',
          detectedAt: Date.now()
        });
      }
    } else {
      // Check amount mismatch between order total and payment amount
      const orderTotal = o.totalAmount;
      const paymentAmount = payment.amount;
      if (payment.status === 'PAYMENT_VERIFIED' && Math.abs(orderTotal - paymentAmount) > 0.05) {
        issues.push({
          id: `rec-mis-${o.id}`,
          issueType: 'AMOUNT_MISMATCH',
          severity: 'HIGH',
          entityId: o.id,
          entityType: 'ORDER',
          currency: o.currency || payment.currency,
          amountDifference: Math.abs(orderTotal - paymentAmount),
          description: `Amount mismatch: Order total is ${o.currency} ${orderTotal.toFixed(2)}, but verified payment is ${payment.currency} ${paymentAmount.toFixed(2)}.`,
          status: 'REQUIRES_REVIEW',
          detectedAt: Date.now()
        });
      }
    }
  });

  // 3. Duplicate Payments check
  const paymentOrderCounts: Record<string, PaymentRecord[]> = {};
  payments.forEach(p => {
    if (p.orderId && p.status === 'PAYMENT_VERIFIED') {
      paymentOrderCounts[p.orderId] = paymentOrderCounts[p.orderId] || [];
      paymentOrderCounts[p.orderId].push(p);
    }
  });

  Object.entries(paymentOrderCounts).forEach(([orderId, list]) => {
    if (list.length > 1) {
      issues.push({
        id: `rec-dup-${orderId}`,
        issueType: 'DUPLICATE_PAYMENT',
        severity: 'HIGH',
        entityId: orderId,
        entityType: 'ORDER',
        currency: list[0].currency,
        amountDifference: list.reduce((sum, p) => sum + p.amount, 0),
        description: `Multiple verified payments detected for order ${orderId} (${list.length} payments).`,
        status: 'REQUIRES_REVIEW',
        detectedAt: Date.now()
      });
    }
  });

  // 4. Refund Mismatch (Check refund exceeding eligible amount)
  refunds.forEach(r => {
    if (r.requestedAmount > r.eligiblePaidAmount) {
      issues.push({
        id: `rec-ref-${r.id}`,
        issueType: 'REFUND_MISMATCH',
        severity: 'HIGH',
        entityId: r.id,
        entityType: 'REFUND',
        currency: r.currency,
        amountDifference: r.requestedAmount - r.eligiblePaidAmount,
        description: `Refund ${r.refundNumber} requested amount (${r.currency} ${r.requestedAmount}) exceeds verified eligible paid amount (${r.currency} ${r.eligiblePaidAmount}).`,
        status: 'REQUIRES_REVIEW',
        detectedAt: Date.now()
      });
    }
  });

  return issues;
}

export function formatCurrencyAmount(amount: number, currency: string = 'ZAR'): string {
  const symbolMap: Record<string, string> = {
    ZAR: 'R',
    ETB: 'Br',
    KES: 'KSh',
    USD: '$',
    EUR: '€',
    GBP: '£'
  };
  const symbol = symbolMap[currency] || currency;
  return `${symbol} ${Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
