import { 
  MicroLendingLoan, 
  CreditScoreProfile, 
  CryptoDepositAddress, 
  CryptoSettlementTransaction, 
  VirtualDebitCard, 
  PhysicalCardDispatchOrder, 
  BulkDisbursementBatch, 
  PayrollRecipient, 
  SmartWealthVault, 
  AiBudgetInsight 
} from '../../types';

const STORAGE_KEY_LOANS = 'eabay_fintech_loans_v1';
const STORAGE_KEY_CREDIT = 'eabay_fintech_credit_v1';
const STORAGE_KEY_CRYPTO_TXS = 'eabay_fintech_crypto_txs_v1';
const STORAGE_KEY_CARDS = 'eabay_fintech_cards_v1';
const STORAGE_KEY_PHYSICAL_CARDS = 'eabay_fintech_physical_cards_v1';
const STORAGE_KEY_BATCHES = 'eabay_fintech_payroll_batches_v1';
const STORAGE_KEY_VAULTS = 'eabay_fintech_wealth_vaults_v1';
const STORAGE_KEY_INSIGHTS = 'eabay_fintech_budget_insights_v1';

export class FintechEnterpriseService {
  
  // ==========================================
  // P46 - MICRO-LENDING & MERCHANT WORKING CAPITAL
  // ==========================================

  getLoans(userId: string = 'current-user'): MicroLendingLoan[] {
    const raw = localStorage.getItem(STORAGE_KEY_LOANS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: MicroLendingLoan[] = [
      {
        id: 'loan_101',
        borrowerId: userId,
        borrowerName: 'Kagiso Ndlovu (Merchant)',
        borrowerType: 'MERCHANT',
        type: 'MERCHANT_WORKING_CAPITAL',
        principalAmount: 15000.00,
        interestRateAnnual: 8.5,
        totalRepaymentAmount: 15637.50,
        balanceRemaining: 7818.75,
        currency: 'ZAR',
        durationMonths: 6,
        status: 'ACTIVE',
        disbursedAt: Date.now() - 3600000 * 24 * 45,
        dailyAutoDeductPercent: 10,
        schedule: [
          { installmentNumber: 1, dueDate: Date.now() - 3600000 * 24 * 30, amount: 2606.25, principal: 2500, interest: 106.25, isPaid: true, paidAt: Date.now() - 3600000 * 24 * 30 },
          { installmentNumber: 2, dueDate: Date.now() - 3600000 * 24 * 15, amount: 2606.25, principal: 2500, interest: 106.25, isPaid: true, paidAt: Date.now() - 3600000 * 24 * 15 },
          { installmentNumber: 3, dueDate: Date.now() - 3600000 * 24 * 1, amount: 2606.25, principal: 2500, interest: 106.25, isPaid: true, paidAt: Date.now() - 3600000 * 24 * 1 },
          { installmentNumber: 4, dueDate: Date.now() + 3600000 * 24 * 15, amount: 2606.25, principal: 2500, interest: 106.25, isPaid: false },
          { installmentNumber: 5, dueDate: Date.now() + 3600000 * 24 * 30, amount: 2606.25, principal: 2500, interest: 106.25, isPaid: false },
          { installmentNumber: 6, dueDate: Date.now() + 3600000 * 24 * 45, amount: 2606.25, principal: 2500, interest: 106.25, isPaid: false },
        ]
      },
      {
        id: 'loan_102',
        borrowerId: userId,
        borrowerName: 'You',
        borrowerType: 'CONSUMER',
        type: 'CONSUMER_EMERGENCY_CASH',
        principalAmount: 1200.00,
        interestRateAnnual: 5.0,
        totalRepaymentAmount: 1230.00,
        balanceRemaining: 0,
        currency: 'ZAR',
        durationMonths: 1,
        status: 'REPAID',
        disbursedAt: Date.now() - 3600000 * 24 * 60,
        dailyAutoDeductPercent: 0,
        schedule: [
          { installmentNumber: 1, dueDate: Date.now() - 3600000 * 24 * 30, amount: 1230.00, principal: 1200, interest: 30.00, isPaid: true, paidAt: Date.now() - 3600000 * 24 * 30 }
        ]
      }
    ];
    this.saveLoans(initial);
    return initial;
  }

  saveLoans(loans: MicroLendingLoan[]): void {
    localStorage.setItem(STORAGE_KEY_LOANS, JSON.stringify(loans));
  }

  applyForLoan(data: {
    userId: string;
    borrowerName: string;
    borrowerType: MicroLendingLoan['borrowerType'];
    type: MicroLendingLoan['type'];
    principalAmount: number;
    currency: string;
    durationMonths: number;
  }): MicroLendingLoan {
    const loans = this.getLoans(data.userId);
    const rate = data.type === 'MERCHANT_WORKING_CAPITAL' ? 8.5 : 6.0;
    const interestTotal = (data.principalAmount * (rate / 100) * (data.durationMonths / 12));
    const totalRepay = data.principalAmount + interestTotal;
    const installmentAmt = totalRepay / data.durationMonths;

    const schedule: MicroLendingLoan['schedule'] = Array.from({ length: data.durationMonths }).map((_, idx) => ({
      installmentNumber: idx + 1,
      dueDate: Date.now() + 3600000 * 24 * 30 * (idx + 1),
      amount: parseFloat(installmentAmt.toFixed(2)),
      principal: parseFloat((data.principalAmount / data.durationMonths).toFixed(2)),
      interest: parseFloat((interestTotal / data.durationMonths).toFixed(2)),
      isPaid: false
    }));

    const newLoan: MicroLendingLoan = {
      id: `loan_${Date.now()}`,
      borrowerId: data.userId,
      borrowerName: data.borrowerName,
      borrowerType: data.borrowerType,
      type: data.type,
      principalAmount: data.principalAmount,
      interestRateAnnual: rate,
      totalRepaymentAmount: parseFloat(totalRepay.toFixed(2)),
      balanceRemaining: parseFloat(totalRepay.toFixed(2)),
      currency: data.currency,
      durationMonths: data.durationMonths,
      status: 'ACTIVE',
      disbursedAt: Date.now(),
      dailyAutoDeductPercent: data.borrowerType === 'MERCHANT' ? 10 : 0,
      schedule
    };

    loans.unshift(newLoan);
    this.saveLoans(loans);
    return newLoan;
  }

  repayLoanInstallment(loanId: string, installmentNum: number): { success: boolean; message: string } {
    const loans = this.getLoans();
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return { success: false, message: 'Loan agreement not found.' };

    const inst = loan.schedule.find(s => s.installmentNumber === installmentNum);
    if (!inst) return { success: false, message: 'Installment not found.' };
    if (inst.isPaid) return { success: false, message: 'Installment already satisfied.' };

    inst.isPaid = true;
    inst.paidAt = Date.now();
    loan.balanceRemaining = Math.max(0, parseFloat((loan.balanceRemaining - inst.amount).toFixed(2)));

    if (loan.balanceRemaining === 0 || loan.schedule.every(s => s.isPaid)) {
      loan.status = 'REPAID';
    }

    this.saveLoans(loans);
    return { success: true, message: `Successfully repaid installment #${installmentNum} of ${loan.currency}${inst.amount.toFixed(2)}.` };
  }

  getCreditScoreProfile(userId: string = 'current-user'): CreditScoreProfile {
    const raw = localStorage.getItem(STORAGE_KEY_CREDIT);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: CreditScoreProfile = {
      userId,
      score: 765,
      rating: 'EXCELLENT',
      maxCreditLimit: 50000.00,
      currency: 'ZAR',
      onTimeRepaymentRate: 98.4,
      lastUpdated: Date.now() - 3600000 * 24 * 3
    };
    localStorage.setItem(STORAGE_KEY_CREDIT, JSON.stringify(initial));
    return initial;
  }

  // ==========================================
  // P47 - CRYPTO & STABLECOIN SETTLEMENT GATEWAY
  // ==========================================

  getDepositAddresses(): CryptoDepositAddress[] {
    return [
      {
        network: 'POLYGON',
        tokenSymbol: 'USDC',
        depositAddress: '0x71C...B82f91',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=0x71C44d8b9C2314f8A901F1aF5605d89B24B82f91',
        minimumDeposit: 5.0,
        estimatedArrivalMinutes: 2,
        networkFeeUsd: 0.02
      },
      {
        network: 'BASE',
        tokenSymbol: 'USDC',
        depositAddress: '0x49B...eF09a4',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=0x49B27e90c56110f0E7682390a8a68B8FeF09a4',
        minimumDeposit: 2.0,
        estimatedArrivalMinutes: 1,
        networkFeeUsd: 0.01
      },
      {
        network: 'SOLANA',
        tokenSymbol: 'USDC',
        depositAddress: '7EaB...m8Z9kQ',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=7EaBx4V9M21jQ9s74hKL6b9nQzpP01x9m8Z9kQ',
        minimumDeposit: 5.0,
        estimatedArrivalMinutes: 1,
        networkFeeUsd: 0.005
      },
      {
        network: 'BINANCE_SMART_CHAIN',
        tokenSymbol: 'USDT',
        depositAddress: '0x32A...c44F21',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=0x32A78d10bE884210a56218d6a8B124c44F21',
        minimumDeposit: 10.0,
        estimatedArrivalMinutes: 3,
        networkFeeUsd: 0.15
      }
    ];
  }

  getCryptoTransactions(): CryptoSettlementTransaction[] {
    const raw = localStorage.getItem(STORAGE_KEY_CRYPTO_TXS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: CryptoSettlementTransaction[] = [
      {
        id: 'ctx_991',
        txHash: '0x8f2c...4a91b2',
        network: 'POLYGON',
        tokenSymbol: 'USDC',
        cryptoAmount: 150.00,
        fiatAmountCredited: 2737.50,
        fiatCurrency: 'ZAR',
        exchangeRate: 18.25,
        status: 'CONFIRMED',
        timestamp: Date.now() - 3600000 * 18
      },
      {
        id: 'ctx_992',
        txHash: '0x3a1b...7e990c',
        network: 'BASE',
        tokenSymbol: 'USDC',
        cryptoAmount: 85.00,
        fiatAmountCredited: 1551.25,
        fiatCurrency: 'ZAR',
        exchangeRate: 18.25,
        status: 'CONFIRMED',
        timestamp: Date.now() - 3600000 * 72
      }
    ];
    this.saveCryptoTransactions(initial);
    return initial;
  }

  saveCryptoTransactions(txs: CryptoSettlementTransaction[]): void {
    localStorage.setItem(STORAGE_KEY_CRYPTO_TXS, JSON.stringify(txs));
  }

  simulateCryptoDeposit(token: CryptoDepositAddress['tokenSymbol'], network: CryptoDepositAddress['network'], amount: number, fiatCurrency: string = 'ZAR'): CryptoSettlementTransaction {
    const txs = this.getCryptoTransactions();
    const rate = fiatCurrency === 'ZAR' ? 18.25 : fiatCurrency === 'USD' ? 1.0 : 1540.0;
    const fiatCredited = parseFloat((amount * rate).toFixed(2));
    
    const newTx: CryptoSettlementTransaction = {
      id: `ctx_${Date.now()}`,
      txHash: `0x${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 8)}`,
      network,
      tokenSymbol: token,
      cryptoAmount: amount,
      fiatAmountCredited: fiatCredited,
      fiatCurrency,
      exchangeRate: rate,
      status: 'CONFIRMED',
      timestamp: Date.now()
    };

    txs.unshift(newTx);
    this.saveCryptoTransactions(txs);
    return newTx;
  }

  // ==========================================
  // P48 - VIRTUAL & PHYSICAL DEBIT CARD VAULT
  // ==========================================

  getVirtualCards(userId: string = 'current-user'): VirtualDebitCard[] {
    const raw = localStorage.getItem(STORAGE_KEY_CARDS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: VirtualDebitCard[] = [
      {
        id: 'card_prime',
        userId,
        cardholderName: 'EABAY ELITE PASSHOLDER',
        maskedPan: '4242 •••• •••• 9012',
        rawPanEncrypted: '4242 8819 0419 9012',
        expiryMonth: 11,
        expiryYear: 29,
        dynamicCvv: '742',
        network: 'VISA',
        formFactor: 'VIRTUAL',
        status: 'ACTIVE',
        currency: 'USD',
        monthlySpendLimit: 5000.00,
        monthlySpentToDate: 640.20,
        onlineTransactionsEnabled: true,
        contactlessNfcEnabled: true,
        internationalSpendEnabled: true,
        atmWithdrawalEnabled: false,
        colorScheme: 'EMERALD_MIDNIGHT',
        createdAt: Date.now() - 3600000 * 24 * 90
      },
      {
        id: 'card_biz',
        userId,
        cardholderName: 'MERCHANT EXPENSES',
        maskedPan: '5500 •••• •••• 4410',
        rawPanEncrypted: '5500 1209 7781 4410',
        expiryMonth: 8,
        expiryYear: 28,
        dynamicCvv: '318',
        network: 'MASTERCARD',
        formFactor: 'PHYSICAL_METAL',
        status: 'ACTIVE',
        currency: 'ZAR',
        monthlySpendLimit: 25000.00,
        monthlySpentToDate: 8420.00,
        onlineTransactionsEnabled: true,
        contactlessNfcEnabled: true,
        internationalSpendEnabled: true,
        atmWithdrawalEnabled: true,
        colorScheme: 'OBSIDIAN_GOLD',
        createdAt: Date.now() - 3600000 * 24 * 120
      }
    ];
    this.saveVirtualCards(initial);
    return initial;
  }

  saveVirtualCards(cards: VirtualDebitCard[]): void {
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
  }

  issueVirtualCard(data: {
    userId: string;
    cardholderName: string;
    network: VirtualDebitCard['network'];
    colorScheme: VirtualDebitCard['colorScheme'];
    currency: string;
    monthlySpendLimit: number;
  }): VirtualDebitCard {
    const cards = this.getVirtualCards(data.userId);
    const bin = data.network === 'VISA' ? '4532' : '5310';
    const mid = `${Math.floor(1000 + Math.random() * 9000)}`;
    const last4 = `${Math.floor(1000 + Math.random() * 9000)}`;
    const fullPan = `${bin} ${Math.floor(1000 + Math.random() * 9000)} ${mid} ${last4}`;

    const newCard: VirtualDebitCard = {
      id: `card_${Date.now()}`,
      userId: data.userId,
      cardholderName: data.cardholderName.toUpperCase(),
      maskedPan: `${bin} •••• •••• ${last4}`,
      rawPanEncrypted: fullPan,
      expiryMonth: 12,
      expiryYear: 30,
      dynamicCvv: `${Math.floor(100 + Math.random() * 900)}`,
      network: data.network,
      formFactor: 'VIRTUAL',
      status: 'ACTIVE',
      currency: data.currency,
      monthlySpendLimit: data.monthlySpendLimit,
      monthlySpentToDate: 0,
      onlineTransactionsEnabled: true,
      contactlessNfcEnabled: true,
      internationalSpendEnabled: true,
      atmWithdrawalEnabled: false,
      colorScheme: data.colorScheme,
      createdAt: Date.now()
    };

    cards.unshift(newCard);
    this.saveVirtualCards(cards);
    return newCard;
  }

  toggleCardFreeze(cardId: string): VirtualDebitCard | null {
    const cards = this.getVirtualCards();
    const card = cards.find(c => c.id === cardId);
    if (!card) return null;
    card.status = card.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
    this.saveVirtualCards(cards);
    return card;
  }

  toggleCardSecurityControl(cardId: string, control: 'online' | 'nfc' | 'intl' | 'atm'): VirtualDebitCard | null {
    const cards = this.getVirtualCards();
    const card = cards.find(c => c.id === cardId);
    if (!card) return null;

    if (control === 'online') card.onlineTransactionsEnabled = !card.onlineTransactionsEnabled;
    if (control === 'nfc') card.contactlessNfcEnabled = !card.contactlessNfcEnabled;
    if (control === 'intl') card.internationalSpendEnabled = !card.internationalSpendEnabled;
    if (control === 'atm') card.atmWithdrawalEnabled = !card.atmWithdrawalEnabled;

    this.saveVirtualCards(cards);
    return card;
  }

  orderPhysicalCard(data: {
    cardId: string;
    recipientName: string;
    deliveryAddress: string;
  }): PhysicalCardDispatchOrder {
    const raw = localStorage.getItem(STORAGE_KEY_PHYSICAL_CARDS);
    let orders: PhysicalCardDispatchOrder[] = [];
    if (raw) {
      try { orders = JSON.parse(raw); } catch (e) { /* ignore */ }
    }

    const newOrder: PhysicalCardDispatchOrder = {
      id: `pco_${Date.now()}`,
      cardId: data.cardId,
      recipientName: data.recipientName,
      deliveryAddress: data.deliveryAddress,
      shippingCarrier: 'DHL Express Secure Courier',
      trackingNumber: `DHL-EAB-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'MANUFACTURING',
      estimatedDeliveryDate: Date.now() + 3600000 * 24 * 4
    };

    orders.unshift(newOrder);
    localStorage.setItem(STORAGE_KEY_PHYSICAL_CARDS, JSON.stringify(orders));
    return newOrder;
  }

  getPhysicalCardOrders(): PhysicalCardDispatchOrder[] {
    const raw = localStorage.getItem(STORAGE_KEY_PHYSICAL_CARDS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: PhysicalCardDispatchOrder[] = [
      {
        id: 'pco_881',
        cardId: 'card_biz',
        recipientName: 'Kagiso Ndlovu',
        deliveryAddress: '150 Rivonia Rd, Sandton, Johannesburg',
        shippingCarrier: 'DHL Express Secure Courier',
        trackingNumber: 'DHL-EAB-891042',
        status: 'DELIVERED',
        estimatedDeliveryDate: Date.now() - 3600000 * 24 * 14
      }
    ];
    localStorage.setItem(STORAGE_KEY_PHYSICAL_CARDS, JSON.stringify(initial));
    return initial;
  }

  // ==========================================
  // P49 - MULTI-PARTY PAYROLL & BULK DISBURSEMENTS
  // ==========================================

  getDisbursementBatches(): BulkDisbursementBatch[] {
    const raw = localStorage.getItem(STORAGE_KEY_BATCHES);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: BulkDisbursementBatch[] = [
      {
        id: 'batch_501',
        batchCode: 'PAYROLL-2026-OCT-A',
        title: 'Mid-Month Courier & Kitchen Staff Disbursement',
        merchantId: 'rest_mama_put',
        merchantName: 'Mama Put African Kitchen',
        totalGrossAmount: 48500.00,
        totalNetPayout: 43650.00,
        totalTaxWithheld: 4850.00,
        currency: 'ZAR',
        recipientsCount: 4,
        status: 'DISBURSED',
        scheduledDate: Date.now() - 3600000 * 24 * 2,
        executedAt: Date.now() - 3600000 * 24 * 2,
        recipients: [
          { id: 'rec_1', name: 'Sipho Zulu', role: 'COURIER', bankOrWalletIdentifier: 'EABAY-WAL-8819', payoutMethod: 'EABAY_WALLET', grossAmount: 11000, taxWithheld: 1100, netPayout: 9900, currency: 'ZAR', paymentStatus: 'PAID' },
          { id: 'rec_2', name: 'Amina Al-Mansoor', role: 'CHEF', bankOrWalletIdentifier: 'Standard Bank 002910', payoutMethod: 'BANK_EFT', grossAmount: 16500, taxWithheld: 1650, netPayout: 14850, currency: 'ZAR', paymentStatus: 'PAID' },
          { id: 'rec_3', name: 'David Okafor', role: 'COURIER', bankOrWalletIdentifier: '+27 82 911 0021 (M-Pesa)', payoutMethod: 'M_PESA', grossAmount: 9500, taxWithheld: 950, netPayout: 8550, currency: 'ZAR', paymentStatus: 'PAID' },
          { id: 'rec_4', name: 'Nomsa Dlamini', role: 'MANAGER', bankOrWalletIdentifier: 'FNB Cheque 628190', payoutMethod: 'BANK_EFT', grossAmount: 11500, taxWithheld: 1150, netPayout: 10350, currency: 'ZAR', paymentStatus: 'PAID' }
        ]
      }
    ];
    this.saveDisbursementBatches(initial);
    return initial;
  }

  saveDisbursementBatches(batches: BulkDisbursementBatch[]): void {
    localStorage.setItem(STORAGE_KEY_BATCHES, JSON.stringify(batches));
  }

  createDisbursementBatch(data: {
    title: string;
    merchantName: string;
    currency: string;
    recipients: Omit<PayrollRecipient, 'id' | 'paymentStatus'>[];
  }): BulkDisbursementBatch {
    const batches = this.getDisbursementBatches();
    const formattedRecipients: PayrollRecipient[] = data.recipients.map((r, i) => ({
      ...r,
      id: `rec_${Date.now()}_${i}`,
      paymentStatus: 'SCHEDULED'
    }));

    const gross = formattedRecipients.reduce((sum, r) => sum + r.grossAmount, 0);
    const tax = formattedRecipients.reduce((sum, r) => sum + r.taxWithheld, 0);
    const net = formattedRecipients.reduce((sum, r) => sum + r.netPayout, 0);

    const newBatch: BulkDisbursementBatch = {
      id: `batch_${Date.now()}`,
      batchCode: `PAYROLL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title,
      merchantId: 'current-merchant',
      merchantName: data.merchantName,
      totalGrossAmount: parseFloat(gross.toFixed(2)),
      totalNetPayout: parseFloat(net.toFixed(2)),
      totalTaxWithheld: parseFloat(tax.toFixed(2)),
      currency: data.currency,
      recipientsCount: formattedRecipients.length,
      status: 'APPROVED',
      scheduledDate: Date.now(),
      recipients: formattedRecipients
    };

    batches.unshift(newBatch);
    this.saveDisbursementBatches(batches);
    return newBatch;
  }

  executeDisbursementBatch(batchId: string): { success: boolean; message: string } {
    const batches = this.getDisbursementBatches();
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return { success: false, message: 'Batch not found.' };

    batch.status = 'DISBURSED';
    batch.executedAt = Date.now();
    batch.recipients.forEach(r => r.paymentStatus = 'PAID');

    this.saveDisbursementBatches(batches);
    return { success: true, message: `Disbursed ${batch.currency}${batch.totalNetPayout.toFixed(2)} to ${batch.recipientsCount} recipient accounts!` };
  }

  // ==========================================
  // P50 - SMART WEALTH VAULTS & AI BUDGET COPILOT
  // ==========================================

  getWealthVaults(userId: string = 'current-user'): SmartWealthVault[] {
    const raw = localStorage.getItem(STORAGE_KEY_VAULTS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: SmartWealthVault[] = [
      {
        id: 'vault_1',
        userId,
        title: 'Emergency Cushion Fund',
        category: 'EMERGENCY',
        targetAmount: 20000.00,
        currentBalance: 12450.00,
        currency: 'ZAR',
        interestEarned: 382.40,
        createdAt: Date.now() - 3600000 * 24 * 60,
        autoSaveRule: {
          enabled: true,
          ruleType: 'PERCENT_OF_EARNINGS',
          amountOrPercent: 5
        }
      },
      {
        id: 'vault_2',
        userId,
        title: 'Commercial Espresso Machine',
        category: 'BUSINESS_EXPANSION',
        targetAmount: 35000.00,
        currentBalance: 24800.00,
        currency: 'ZAR',
        interestEarned: 520.10,
        targetDate: Date.now() + 3600000 * 24 * 40,
        lockedUntilDate: Date.now() + 3600000 * 24 * 40,
        createdAt: Date.now() - 3600000 * 24 * 80,
        autoSaveRule: {
          enabled: true,
          ruleType: 'DAILY_FIXED',
          amountOrPercent: 50
        }
      }
    ];
    this.saveWealthVaults(initial);
    return initial;
  }

  saveWealthVaults(vaults: SmartWealthVault[]): void {
    localStorage.setItem(STORAGE_KEY_VAULTS, JSON.stringify(vaults));
  }

  createVault(data: {
    userId: string;
    title: string;
    category: SmartWealthVault['category'];
    targetAmount: number;
    currency: string;
  }): SmartWealthVault {
    const vaults = this.getWealthVaults(data.userId);
    const newVault: SmartWealthVault = {
      id: `vault_${Date.now()}`,
      userId: data.userId,
      title: data.title,
      category: data.category,
      targetAmount: data.targetAmount,
      currentBalance: 0,
      currency: data.currency,
      interestEarned: 0,
      createdAt: Date.now(),
      autoSaveRule: {
        enabled: false,
        ruleType: 'PERCENT_OF_EARNINGS',
        amountOrPercent: 5
      }
    };
    vaults.unshift(newVault);
    this.saveWealthVaults(vaults);
    return newVault;
  }

  depositToVault(vaultId: string, amount: number): { success: boolean; message: string } {
    const vaults = this.getWealthVaults();
    const vault = vaults.find(v => v.id === vaultId);
    if (!vault) return { success: false, message: 'Vault not found.' };

    vault.currentBalance = parseFloat((vault.currentBalance + amount).toFixed(2));
    this.saveWealthVaults(vaults);
    return { success: true, message: `Deposited ${vault.currency}${amount.toFixed(2)} into ${vault.title}. Balance: ${vault.currency}${vault.currentBalance.toFixed(2)}.` };
  }

  toggleVaultAutoSave(vaultId: string): SmartWealthVault | null {
    const vaults = this.getWealthVaults();
    const vault = vaults.find(v => v.id === vaultId);
    if (!vault) return null;

    if (!vault.autoSaveRule) {
      vault.autoSaveRule = { enabled: true, ruleType: 'PERCENT_OF_EARNINGS', amountOrPercent: 5 };
    } else {
      vault.autoSaveRule.enabled = !vault.autoSaveRule.enabled;
    }
    this.saveWealthVaults(vaults);
    return vault;
  }

  getBudgetInsights(): AiBudgetInsight[] {
    const raw = localStorage.getItem(STORAGE_KEY_INSIGHTS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: AiBudgetInsight[] = [
      {
        id: 'bi_1',
        severity: 'ACHIEVEMENT',
        title: '6.5% Yield Stash Milestones',
        message: 'Your high-yield stash compounded R18.40 this week! Keep it up to hit your monthly savings target.',
        actionLabel: 'View Stash',
        actionTab: 'wallet',
        timestamp: Date.now() - 3600000 * 2
      },
      {
        id: 'bi_2',
        severity: 'TIP',
        title: 'Working Capital Opportunity',
        message: 'Your restaurant sales grew 28% this month. You qualify for up to R50,000 working capital at a reduced 7.5% rate.',
        actionLabel: 'Review Loan Offer',
        actionTab: 'enterprise_wallet',
        timestamp: Date.now() - 3600000 * 8
      },
      {
        id: 'bi_3',
        severity: 'ALERT',
        title: 'Virtual Card Limit Alert',
        message: 'Card "EABAY ELITE" has reached 85% of its R5,000 monthly spend threshold.',
        actionLabel: 'Adjust Limit',
        actionTab: 'enterprise_wallet',
        timestamp: Date.now() - 3600000 * 14
      }
    ];
    localStorage.setItem(STORAGE_KEY_INSIGHTS, JSON.stringify(initial));
    return initial;
  }

}

export const fintechEnterpriseService = new FintechEnterpriseService();
