import { 
  P2PTransfer, 
  WalletPaymentRequest, 
  MultiCurrencyWalletBalance, 
  FxExchangeRate, 
  CrossBorderRemittanceOrder, 
  EscrowContract, 
  MerchantPosTerminal, 
  PosPaymentTransaction, 
  BnplInstallmentPlan, 
  HighYieldSavingsStash 
} from '../../types';

// ==========================================
// STORAGE KEYS
// ==========================================
const STORAGE_KEY_P2P = 'eabay_p2p_transfers_v1';
const STORAGE_KEY_MULTI_BALANCES = 'eabay_multi_balances_v1';
const STORAGE_KEY_REMITTANCES = 'eabay_remittances_v1';
const STORAGE_KEY_ESCROWS = 'eabay_escrow_contracts_v1';
const STORAGE_KEY_POS_TERMINAL = 'eabay_pos_terminal_v1';
const STORAGE_KEY_POS_TXS = 'eabay_pos_transactions_v1';
const STORAGE_KEY_BNPL = 'eabay_bnpl_plans_v1';
const STORAGE_KEY_SAVINGS_STASH = 'eabay_savings_stash_v1';

// Seed FX exchange rates with real-world parity benchmarks
export const LIVE_FX_RATES: FxExchangeRate[] = [
  { fromCurrency: 'USD', toCurrency: 'ZAR', rate: 18.25, spreadPercent: 0.8, lastUpdated: Date.now() },
  { fromCurrency: 'ZAR', toCurrency: 'USD', rate: 0.0548, spreadPercent: 0.8, lastUpdated: Date.now() },
  { fromCurrency: 'USD', toCurrency: 'EUR', rate: 0.92, spreadPercent: 0.5, lastUpdated: Date.now() },
  { fromCurrency: 'EUR', toCurrency: 'USD', rate: 1.087, spreadPercent: 0.5, lastUpdated: Date.now() },
  { fromCurrency: 'GBP', toCurrency: 'ZAR', rate: 23.40, spreadPercent: 0.9, lastUpdated: Date.now() },
  { fromCurrency: 'ZAR', toCurrency: 'GBP', rate: 0.0427, spreadPercent: 0.9, lastUpdated: Date.now() },
  { fromCurrency: 'USD', toCurrency: 'NGN', rate: 1540.00, spreadPercent: 1.2, lastUpdated: Date.now() },
  { fromCurrency: 'USD', toCurrency: 'KES', rate: 130.50, spreadPercent: 1.0, lastUpdated: Date.now() },
  { fromCurrency: 'USD', toCurrency: 'ETB', rate: 122.00, spreadPercent: 1.5, lastUpdated: Date.now() },
  { fromCurrency: 'USD', toCurrency: 'AED', rate: 3.67, spreadPercent: 0.2, lastUpdated: Date.now() }
];

export class WalletPlusService {
  
  // ==========================================
  // P36 - P2P TRANSFERS & QR PAY
  // ==========================================
  
  getP2PTransfers(): P2PTransfer[] {
    const raw = localStorage.getItem(STORAGE_KEY_P2P);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: P2PTransfer[] = [
      {
        id: 'p2p_1',
        senderId: 'current-user',
        senderName: 'You',
        recipientIdentifier: '+27 82 555 0192',
        recipientName: 'Kagiso Ndlovu',
        amount: 250.00,
        currency: 'ZAR',
        note: 'Lunch split & coffee ☕',
        status: 'COMPLETED',
        timestamp: Date.now() - 3600000 * 4,
        fee: 0,
        referenceCode: 'EAB-P2P-8891'
      },
      {
        id: 'p2p_2',
        senderId: 'usr_sarah',
        senderName: 'Sarah Jenkins',
        recipientIdentifier: 'current-user',
        recipientName: 'You',
        amount: 120.00,
        currency: 'ZAR',
        note: 'Printing stationery refund',
        status: 'COMPLETED',
        timestamp: Date.now() - 3600000 * 28,
        fee: 0,
        referenceCode: 'EAB-P2P-2041'
      }
    ];
    this.saveP2PTransfers(initial);
    return initial;
  }

  saveP2PTransfers(transfers: P2PTransfer[]): void {
    localStorage.setItem(STORAGE_KEY_P2P, JSON.stringify(transfers));
  }

  sendP2PTransfer(data: {
    recipientIdentifier: string;
    recipientName?: string;
    amount: number;
    currency: string;
    note?: string;
  }): P2PTransfer {
    const transfers = this.getP2PTransfers();
    const newTx: P2PTransfer = {
      id: `p2p_${Date.now()}`,
      senderId: 'current-user',
      senderName: 'You',
      recipientIdentifier: data.recipientIdentifier,
      recipientName: data.recipientName || data.recipientIdentifier,
      amount: data.amount,
      currency: data.currency,
      note: data.note,
      status: 'COMPLETED',
      timestamp: Date.now(),
      fee: 0,
      referenceCode: `EAB-P2P-${Math.floor(1000 + Math.random() * 9000)}`
    };
    transfers.unshift(newTx);
    this.saveP2PTransfers(transfers);
    return newTx;
  }

  // ==========================================
  // P37 - MULTI-CURRENCY FX & REMITTANCE
  // ==========================================

  getMultiCurrencyBalances(): MultiCurrencyWalletBalance[] {
    const raw = localStorage.getItem(STORAGE_KEY_MULTI_BALANCES);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: MultiCurrencyWalletBalance[] = [
      { currency: 'ZAR', currencySymbol: 'R', balance: 1450.00, lockedInEscrow: 250.00 },
      { currency: 'USD', currencySymbol: '$', balance: 180.50, lockedInEscrow: 0 },
      { currency: 'EUR', currencySymbol: '€', balance: 75.00, lockedInEscrow: 0 },
      { currency: 'GBP', currencySymbol: '£', balance: 45.00, lockedInEscrow: 0 },
      { currency: 'NGN', currencySymbol: '₦', balance: 35000.00, lockedInEscrow: 0 },
      { currency: 'KES', currencySymbol: 'KSh', balance: 8500.00, lockedInEscrow: 0 },
      { currency: 'ETB', currencySymbol: 'Br', balance: 4200.00, lockedInEscrow: 0 },
      { currency: 'AED', currencySymbol: 'AED', balance: 150.00, lockedInEscrow: 0 }
    ];
    this.saveMultiCurrencyBalances(initial);
    return initial;
  }

  saveMultiCurrencyBalances(balances: MultiCurrencyWalletBalance[]): void {
    localStorage.setItem(STORAGE_KEY_MULTI_BALANCES, JSON.stringify(balances));
  }

  convertCurrency(fromCurr: string, toCurr: string, amount: number): {
    convertedAmount: number;
    rate: number;
  } {
    const pair = LIVE_FX_RATES.find(r => r.fromCurrency === fromCurr && r.toCurrency === toCurr);
    let rate = pair ? pair.rate : 1;
    if (!pair) {
      // Cross-convert via USD
      const fromToUsd = LIVE_FX_RATES.find(r => r.fromCurrency === fromCurr && r.toCurrency === 'USD')?.rate || 1;
      const usdToTarget = LIVE_FX_RATES.find(r => r.fromCurrency === 'USD' && r.toCurrency === toCurr)?.rate || 1;
      rate = fromToUsd * usdToTarget;
    }
    const convertedAmount = Math.round(amount * rate * 100) / 100;

    // Deduct from source and credit to target
    const balances = this.getMultiCurrencyBalances();
    const fromBal = balances.find(b => b.currency === fromCurr);
    const toBal = balances.find(b => b.currency === toCurr);

    if (fromBal && toBal && fromBal.balance >= amount) {
      fromBal.balance = Math.round((fromBal.balance - amount) * 100) / 100;
      toBal.balance = Math.round((toBal.balance + convertedAmount) * 100) / 100;
      this.saveMultiCurrencyBalances(balances);
    }

    return { convertedAmount, rate };
  }

  getRemittances(): CrossBorderRemittanceOrder[] {
    const raw = localStorage.getItem(STORAGE_KEY_REMITTANCES);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: CrossBorderRemittanceOrder[] = [
      {
        id: 'rem_1',
        senderId: 'current-user',
        senderName: 'You',
        recipientName: 'Amara Okafor',
        recipientPhone: '+234 803 123 4567',
        destinationCountry: 'Nigeria',
        payoutCurrency: 'NGN',
        sendAmount: 100.00,
        sendCurrency: 'USD',
        payoutAmount: 154000.00,
        deliveryMethod: 'MOBILE_MONEY',
        partnerProvider: 'Chipper Cash',
        status: 'COMPLETED',
        trackingNumber: 'EAB-REMIT-90412',
        createdAt: Date.now() - 3600000 * 48
      }
    ];
    this.saveRemittances(initial);
    return initial;
  }

  saveRemittances(remittances: CrossBorderRemittanceOrder[]): void {
    localStorage.setItem(STORAGE_KEY_REMITTANCES, JSON.stringify(remittances));
  }

  createRemittance(data: {
    recipientName: string;
    recipientPhone: string;
    destinationCountry: string;
    payoutCurrency: string;
    sendAmount: number;
    sendCurrency: string;
    payoutAmount: number;
    deliveryMethod: 'MOBILE_MONEY' | 'BANK_DEPOSIT' | 'CASH_PICKUP';
    partnerProvider: string;
  }): CrossBorderRemittanceOrder {
    const list = this.getRemittances();
    const order: CrossBorderRemittanceOrder = {
      id: `rem_${Date.now()}`,
      senderId: 'current-user',
      senderName: 'You',
      ...data,
      status: 'PROCESSING',
      trackingNumber: `EAB-REMIT-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: Date.now()
    };
    list.unshift(order);
    this.saveRemittances(list);

    // Auto complete in simulation
    setTimeout(() => {
      order.status = 'READY_FOR_PICKUP';
      this.saveRemittances(list);
    }, 5000);

    return order;
  }

  // ==========================================
  // P38 - ESCROW VAULT & MILESTONE CONTRACTS
  // ==========================================

  getEscrowContracts(): EscrowContract[] {
    const raw = localStorage.getItem(STORAGE_KEY_ESCROWS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: EscrowContract[] = [
      {
        id: 'esc_1',
        contractCode: 'ESC-2026-8819',
        title: 'Custom Screen-Printed Corporate Polos (100 units)',
        buyerId: 'current-user',
        buyerName: 'You',
        sellerId: 'merch_print_master',
        sellerName: 'Cape Town Artisan Print Studio',
        totalAmount: 3500.00,
        currency: 'ZAR',
        vertical: 'PRINTING',
        status: 'INSPECTION',
        inspectionPeriodHours: 48,
        autoReleaseAt: Date.now() + 3600000 * 36,
        createdAt: Date.now() - 3600000 * 72,
        milestones: [
          { id: 'm1', title: 'Design Approval & Raw Fabric Proof', percentage: 25, amount: 875.00, status: 'RELEASED' },
          { id: 'm2', title: 'Batch Printing & Courier Tracking', percentage: 50, amount: 1750.00, status: 'RELEASED' },
          { id: 'm3', title: 'Quality Acceptance Inspection', percentage: 25, amount: 875.00, status: 'APPROVED' }
        ]
      },
      {
        id: 'esc_2',
        contractCode: 'ESC-2026-4402',
        title: 'Commercial Restaurant Kitchen Hood Installation',
        buyerId: 'current-user',
        buyerName: 'You',
        sellerId: 'merch_hvac_pro',
        sellerName: 'Apex Commercial Kitchen Systems',
        totalAmount: 12000.00,
        currency: 'ZAR',
        vertical: 'SERVICES',
        status: 'IN_PROGRESS',
        inspectionPeriodHours: 72,
        autoReleaseAt: Date.now() + 3600000 * 96,
        createdAt: Date.now() - 3600000 * 24,
        milestones: [
          { id: 'm1', title: 'Initial Site Survey & Materials Deposit', percentage: 30, amount: 3600.00, status: 'RELEASED' },
          { id: 'm2', title: 'Ductwork & Ventilation Fitting', percentage: 40, amount: 4800.00, status: 'LOCKED' },
          { id: 'm3', title: 'Compliance Safety Certification', percentage: 30, amount: 3600.00, status: 'LOCKED' }
        ]
      }
    ];
    this.saveEscrowContracts(initial);
    return initial;
  }

  saveEscrowContracts(contracts: EscrowContract[]): void {
    localStorage.setItem(STORAGE_KEY_ESCROWS, JSON.stringify(contracts));
  }

  createEscrowContract(data: {
    title: string;
    sellerName: string;
    totalAmount: number;
    currency: string;
    vertical: EscrowContract['vertical'];
    inspectionHours?: number;
  }): EscrowContract {
    const contracts = this.getEscrowContracts();
    const newContract: EscrowContract = {
      id: `esc_${Date.now()}`,
      contractCode: `ESC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title,
      buyerId: 'current-user',
      buyerName: 'You',
      sellerId: `seller_${Date.now()}`,
      sellerName: data.sellerName,
      totalAmount: data.totalAmount,
      currency: data.currency,
      vertical: data.vertical,
      status: 'FUNDED',
      inspectionPeriodHours: data.inspectionHours || 48,
      autoReleaseAt: Date.now() + 3600000 * (data.inspectionHours || 48),
      createdAt: Date.now(),
      milestones: [
        { id: `m_${Date.now()}_1`, title: 'Deposit & Project Kickoff', percentage: 30, amount: Math.round(data.totalAmount * 0.3 * 100) / 100, status: 'RELEASED' },
        { id: `m_${Date.now()}_2`, title: 'Fulfillment & Dispatch', percentage: 40, amount: Math.round(data.totalAmount * 0.4 * 100) / 100, status: 'LOCKED' },
        { id: `m_${Date.now()}_3`, title: 'Final Inspection & Acceptance', percentage: 30, amount: Math.round(data.totalAmount * 0.3 * 100) / 100, status: 'LOCKED' }
      ]
    };
    contracts.unshift(newContract);
    this.saveEscrowContracts(contracts);
    return newContract;
  }

  releaseMilestone(contractId: string, milestoneId: string): EscrowContract | null {
    const contracts = this.getEscrowContracts();
    const c = contracts.find(x => x.id === contractId);
    if (!c) return null;
    const m = c.milestones.find(x => x.id === milestoneId);
    if (m) {
      m.status = 'RELEASED';
    }
    const allReleased = c.milestones.every(x => x.status === 'RELEASED');
    if (allReleased) {
      c.status = 'RELEASED';
    }
    this.saveEscrowContracts(contracts);
    return c;
  }

  // ==========================================
  // P39 - MERCHANT POS TERMINAL
  // ==========================================

  getPosTerminal(): MerchantPosTerminal {
    const raw = localStorage.getItem(STORAGE_KEY_POS_TERMINAL);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: MerchantPosTerminal = {
      terminalId: 'POS-TERM-8801',
      merchantId: 'merch_kitchen_01',
      merchantName: 'Mama Put African Delights',
      currency: 'ZAR',
      cashierName: 'Thabo M.',
      dailyTotalSales: 3450.00,
      dailyTransactionsCount: 28,
      status: 'ONLINE'
    };
    this.savePosTerminal(initial);
    return initial;
  }

  savePosTerminal(terminal: MerchantPosTerminal): void {
    localStorage.setItem(STORAGE_KEY_POS_TERMINAL, JSON.stringify(terminal));
  }

  getPosTransactions(): PosPaymentTransaction[] {
    const raw = localStorage.getItem(STORAGE_KEY_POS_TXS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: PosPaymentTransaction[] = [
      {
        id: 'pos_tx_1',
        terminalId: 'POS-TERM-8801',
        amount: 145.00,
        currency: 'ZAR',
        customerId: 'c_901',
        customerName: 'Sipho Zulu',
        paymentMethod: 'QR_SCAN',
        timestamp: Date.now() - 600000,
        status: 'APPROVED',
        receiptNumber: 'RCP-POS-99012'
      },
      {
        id: 'pos_tx_2',
        terminalId: 'POS-TERM-8801',
        amount: 85.00,
        currency: 'ZAR',
        customerId: 'c_902',
        customerName: 'Elena Rostova',
        paymentMethod: 'TAP_PAY',
        timestamp: Date.now() - 1800000,
        status: 'APPROVED',
        receiptNumber: 'RCP-POS-99011'
      }
    ];
    this.savePosTransactions(initial);
    return initial;
  }

  savePosTransactions(txs: PosPaymentTransaction[]): void {
    localStorage.setItem(STORAGE_KEY_POS_TXS, JSON.stringify(txs));
  }

  processPosCharge(amount: number, method: PosPaymentTransaction['paymentMethod']): PosPaymentTransaction {
    const txs = this.getPosTransactions();
    const terminal = this.getPosTerminal();
    
    const tx: PosPaymentTransaction = {
      id: `pos_tx_${Date.now()}`,
      terminalId: terminal.terminalId,
      amount,
      currency: terminal.currency,
      customerId: 'walkin_customer',
      customerName: 'In-Store Customer',
      paymentMethod: method,
      timestamp: Date.now(),
      status: 'APPROVED',
      receiptNumber: `RCP-POS-${Math.floor(10000 + Math.random() * 90000)}`
    };

    txs.unshift(tx);
    terminal.dailyTotalSales += amount;
    terminal.dailyTransactionsCount += 1;

    this.savePosTransactions(txs);
    this.savePosTerminal(terminal);

    return tx;
  }

  // ==========================================
  // P40 - BNPL FLEX & HIGH-YIELD SAVINGS STASH
  // ==========================================

  getBnplPlans(): BnplInstallmentPlan[] {
    const raw = localStorage.getItem(STORAGE_KEY_BNPL);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: BnplInstallmentPlan[] = [
      {
        id: 'bnpl_1',
        orderId: 'ord_tech_901',
        orderNumber: 'EB-904128',
        merchantName: 'iStore Electronics Hub',
        totalAmount: 1800.00,
        currency: 'ZAR',
        installmentsTotal: 4,
        paidInstallments: 1,
        installmentAmount: 450.00,
        nextDueDate: Date.now() + 3600000 * 24 * 14,
        status: 'ACTIVE'
      }
    ];
    this.saveBnplPlans(initial);
    return initial;
  }

  saveBnplPlans(plans: BnplInstallmentPlan[]): void {
    localStorage.setItem(STORAGE_KEY_BNPL, JSON.stringify(plans));
  }

  createBnplOrder(data: {
    orderNumber: string;
    merchantName: string;
    totalAmount: number;
    currency: string;
  }): BnplInstallmentPlan {
    const plans = this.getBnplPlans();
    const plan: BnplInstallmentPlan = {
      id: `bnpl_${Date.now()}`,
      orderId: `ord_${Date.now()}`,
      orderNumber: data.orderNumber,
      merchantName: data.merchantName,
      totalAmount: data.totalAmount,
      currency: data.currency,
      installmentsTotal: 4,
      paidInstallments: 1, // 1st installment paid at checkout
      installmentAmount: Math.round((data.totalAmount / 4) * 100) / 100,
      nextDueDate: Date.now() + 3600000 * 24 * 14,
      status: 'ACTIVE'
    };
    plans.unshift(plan);
    this.saveBnplPlans(plans);
    return plan;
  }

  payBnplInstallment(planId: string): BnplInstallmentPlan | null {
    const plans = this.getBnplPlans();
    const p = plans.find(x => x.id === planId);
    if (!p) return null;
    p.paidInstallments = Math.min(p.installmentsTotal, p.paidInstallments + 1);
    if (p.paidInstallments >= p.installmentsTotal) {
      p.status = 'SETTLED';
    } else {
      p.nextDueDate = Date.now() + 3600000 * 24 * 14;
    }
    this.saveBnplPlans(plans);
    return p;
  }

  getSavingsStash(): HighYieldSavingsStash {
    const raw = localStorage.getItem(STORAGE_KEY_SAVINGS_STASH);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: HighYieldSavingsStash = {
      balance: 6420.00,
      currency: 'ZAR',
      annualApyPercent: 6.5,
      autoRoundupEnabled: true,
      accruedInterest: 142.80,
      roundupThreshold: 10,
      lastInterestCompoundedDate: Date.now() - 3600000 * 24
    };
    this.saveSavingsStash(initial);
    return initial;
  }

  saveSavingsStash(stash: HighYieldSavingsStash): void {
    localStorage.setItem(STORAGE_KEY_SAVINGS_STASH, JSON.stringify(stash));
  }

  toggleAutoRoundup(): HighYieldSavingsStash {
    const stash = this.getSavingsStash();
    stash.autoRoundupEnabled = !stash.autoRoundupEnabled;
    this.saveSavingsStash(stash);
    return stash;
  }

  depositToStash(amount: number): HighYieldSavingsStash {
    const stash = this.getSavingsStash();
    stash.balance += amount;
    this.saveSavingsStash(stash);
    return stash;
  }

  withdrawFromStash(amount: number): HighYieldSavingsStash {
    const stash = this.getSavingsStash();
    stash.balance = Math.max(0, stash.balance - amount);
    this.saveSavingsStash(stash);
    return stash;
  }
}

export const walletPlusService = new WalletPlusService();
