import React, { useState } from 'react';
import { 
  Building2, CreditCard, Coins, Users2, Brain, ArrowUpRight, 
  ArrowDownLeft, ShieldCheck, CheckCircle2, AlertCircle, 
  Plus, Check, Lock, Unlock, Eye, EyeOff, Send, Download, 
  TrendingUp, Sparkles, RefreshCw, Smartphone, QrCode, 
  Copy, ExternalLink, Sliders, Calendar, DollarSign, 
  FileText, Truck, Landmark, Clock, ChevronRight, Zap
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { fintechEnterpriseService } from '../lib/fintech/fintechEnterpriseService';
import { walletService } from '../lib/wallet/walletService';
import { notifyUser } from '../lib/uiFeedback';
import { 
  MicroLendingLoan, 
  CreditScoreProfile, 
  CryptoDepositAddress, 
  CryptoSettlementTransaction, 
  VirtualDebitCard, 
  PhysicalCardDispatchOrder, 
  BulkDisbursementBatch, 
  SmartWealthVault, 
  AiBudgetInsight 
} from '../types';

export const FintechEnterpriseView: React.FC = () => {
  const { user, currentLocation, setActiveTab } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation module tabs for Phases 46-50
  const [activeModule, setActiveModule] = useState<
    'lending' | 'crypto' | 'cards' | 'payroll' | 'wealth'
  >('lending');

  // Feedback notifications
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // P46 Lending State
  const [loans, setLoans] = useState<MicroLendingLoan[]>(() => fintechEnterpriseService.getLoans(userId));
  const [creditProfile, setCreditProfile] = useState<CreditScoreProfile>(() => fintechEnterpriseService.getCreditScoreProfile(userId));
  const [showApplyLoanModal, setShowApplyLoanModal] = useState(false);
  const [loanPrincipalInput, setLoanPrincipalInput] = useState('10000');
  const [loanTypeInput, setLoanTypeInput] = useState<MicroLendingLoan['type']>('MERCHANT_WORKING_CAPITAL');
  const [loanMonthsInput, setLoanMonthsInput] = useState('6');

  // P47 Crypto Gateway State
  const [cryptoAddresses] = useState<CryptoDepositAddress[]>(() => fintechEnterpriseService.getDepositAddresses());
  const [selectedNetwork, setSelectedNetwork] = useState<CryptoDepositAddress['network']>('POLYGON');
  const [cryptoTxs, setCryptoTxs] = useState<CryptoSettlementTransaction[]>(() => fintechEnterpriseService.getCryptoTransactions());
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [cryptoSimulateAmt, setCryptoSimulateAmt] = useState('100');

  // P48 Cards Vault State
  const [cards, setCards] = useState<VirtualDebitCard[]>(() => fintechEnterpriseService.getVirtualCards(userId));
  const [physicalOrders, setPhysicalOrders] = useState<PhysicalCardDispatchOrder[]>(() => fintechEnterpriseService.getPhysicalCardOrders());
  const [showNewCardModal, setShowNewCardModal] = useState(false);
  const [showPhysicalModal, setShowPhysicalModal] = useState(false);
  const [revealedCardId, setRevealedCardId] = useState<string | null>(null);
  const [newCardName, setNewCardName] = useState('EABAY SHOPPER');
  const [newCardNetwork, setNewCardNetwork] = useState<VirtualDebitCard['network']>('VISA');
  const [newCardLimit, setNewCardLimit] = useState('5000');
  const [physRecipientName, setPhysRecipientName] = useState(user?.displayName || 'Cardholder');
  const [physAddress, setPhysAddress] = useState('150 Rivonia Rd, Sandton, Johannesburg');

  // P49 Payroll & Disbursements State
  const [batches, setBatches] = useState<BulkDisbursementBatch[]>(() => fintechEnterpriseService.getDisbursementBatches());
  const [showNewBatchModal, setShowNewBatchModal] = useState(false);
  const [batchTitle, setBatchTitle] = useState('Staff & Logistics Weekly Settlement');

  // P50 Smart Wealth & AI Budget State
  const [vaults, setVaults] = useState<SmartWealthVault[]>(() => fintechEnterpriseService.getWealthVaults(userId));
  const [budgetInsights] = useState<AiBudgetInsight[]>(() => fintechEnterpriseService.getBudgetInsights());
  const [showNewVaultModal, setShowNewVaultModal] = useState(false);
  const [vaultTitle, setVaultTitle] = useState('');
  const [vaultTarget, setVaultTarget] = useState('15000');
  const [vaultCategory, setVaultCategory] = useState<SmartWealthVault['category']>('EMERGENCY');
  const [vaultDepositModalId, setVaultDepositModalId] = useState<string | null>(null);
  const [vaultDepositAmount, setVaultDepositAmount] = useState('500');

  const refreshAll = () => {
    setLoans(fintechEnterpriseService.getLoans(userId));
    setCreditProfile(fintechEnterpriseService.getCreditScoreProfile(userId));
    setCryptoTxs(fintechEnterpriseService.getCryptoTransactions());
    setCards(fintechEnterpriseService.getVirtualCards(userId));
    setPhysicalOrders(fintechEnterpriseService.getPhysicalCardOrders());
    setBatches(fintechEnterpriseService.getDisbursementBatches());
    setVaults(fintechEnterpriseService.getWealthVaults(userId));
  };

  // P46 Apply for Loan
  const handleApplyLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const principal = parseFloat(loanPrincipalInput);
    const months = parseInt(loanMonthsInput, 10);
    if (isNaN(principal) || principal <= 0 || isNaN(months) || months <= 0) return;

    if (principal > creditProfile.maxCreditLimit) {
      setFeedbackMsg({ type: 'error', text: `Amount exceeds your maximum approved credit limit of ${creditProfile.currency}${creditProfile.maxCreditLimit.toLocaleString()}.` });
      setTimeout(() => setFeedbackMsg(null), 4000);
      return;
    }

    const loan = fintechEnterpriseService.applyForLoan({
      userId,
      borrowerName: user?.displayName || 'Merchant',
      borrowerType: loanTypeInput === 'MERCHANT_WORKING_CAPITAL' ? 'MERCHANT' : 'CONSUMER',
      type: loanTypeInput,
      principalAmount: principal,
      currency: currencySymbol,
      durationMonths: months
    });

    // Credit funds to base wallet balance immediately
    walletService.topUp({
      userId,
      amount: principal,
      method: `Working Capital Disbursed (${loan.type})`
    });

    refreshAll();
    setShowApplyLoanModal(false);
    setFeedbackMsg({ type: 'success', text: `Working Capital Approved! ${currencySymbol}${principal.toLocaleString()} credited to your EABAY Cash balance.` });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  // P46 Repay Loan Installment
  const handleRepayInstallment = (loanId: string, installmentNumber: number) => {
    const res = fintechEnterpriseService.repayLoanInstallment(loanId, installmentNumber);
    if (res.success) {
      refreshAll();
      setFeedbackMsg({ type: 'success', text: res.message });
    } else {
      setFeedbackMsg({ type: 'error', text: res.message });
    }
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P47 Simulate Crypto Deposit
  const handleSimulateCryptoDeposit = () => {
    const amt = parseFloat(cryptoSimulateAmt);
    if (isNaN(amt) || amt <= 0) return;
    const currentAddr = cryptoAddresses.find(a => a.network === selectedNetwork) || cryptoAddresses[0];

    const tx = fintechEnterpriseService.simulateCryptoDeposit(
      currentAddr.tokenSymbol,
      currentAddr.network,
      amt,
      currencySymbol === 'R' ? 'ZAR' : 'USD'
    );

    // Credit fiat into wallet
    walletService.topUp({
      userId,
      amount: tx.fiatAmountCredited,
      method: `Crypto Deposit (${amt} ${currentAddr.tokenSymbol} on ${currentAddr.network})`
    });

    refreshAll();
    setFeedbackMsg({ 
      type: 'success', 
      text: `Received ${amt} ${currentAddr.tokenSymbol}! Converted to ${currencySymbol}${tx.fiatAmountCredited.toFixed(2)} and credited to your wallet.` 
    });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  // P48 Issue Card
  const handleIssueCard = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(newCardLimit);
    if (!newCardName.trim() || isNaN(limit) || limit <= 0) return;

    fintechEnterpriseService.issueVirtualCard({
      userId,
      cardholderName: newCardName.trim(),
      network: newCardNetwork,
      colorScheme: newCardNetwork === 'VISA' ? 'EMERALD_MIDNIGHT' : 'OBSIDIAN_GOLD',
      currency: currencySymbol === 'R' ? 'ZAR' : 'USD',
      monthlySpendLimit: limit
    });

    refreshAll();
    setShowNewCardModal(false);
    setNewCardName('EABAY SHOPPER');
    setFeedbackMsg({ type: 'success', text: 'New Virtual Debit Card generated instantly!' });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P48 Toggle Freeze
  const handleToggleFreeze = (cardId: string) => {
    const updated = fintechEnterpriseService.toggleCardFreeze(cardId);
    if (updated) {
      refreshAll();
      setFeedbackMsg({ 
        type: 'success', 
        text: `Card •••• ${updated.maskedPan.slice(-4)} is now ${updated.status}.` 
      });
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  // P48 Order Physical Card
  const handleOrderPhysicalCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cards[0]) return;
    const order = fintechEnterpriseService.orderPhysicalCard({
      cardId: cards[0].id,
      recipientName: physRecipientName.trim(),
      deliveryAddress: physAddress.trim()
    });

    refreshAll();
    setShowPhysicalModal(false);
    setFeedbackMsg({ 
      type: 'success', 
      text: `Physical Metal Card ordered! Dispatched via ${order.shippingCarrier} (#${order.trackingNumber}).` 
    });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  // P49 Execute Payroll
  const handleExecutePayroll = (batchId: string) => {
    const res = fintechEnterpriseService.executeDisbursementBatch(batchId);
    if (res.success) {
      refreshAll();
      setFeedbackMsg({ type: 'success', text: res.message });
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  // P50 Create Wealth Vault
  const handleCreateVault = (e: React.FormEvent) => {
    e.preventDefault();
    const tgt = parseFloat(vaultTarget);
    if (!vaultTitle.trim() || isNaN(tgt) || tgt <= 0) return;

    fintechEnterpriseService.createVault({
      userId,
      title: vaultTitle.trim(),
      category: vaultCategory,
      targetAmount: tgt,
      currency: currencySymbol
    });

    refreshAll();
    setShowNewVaultModal(false);
    setVaultTitle('');
    setFeedbackMsg({ type: 'success', text: 'Smart Wealth Vault created successfully!' });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P50 Deposit to Vault
  const handleDepositToVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaultDepositModalId) return;
    const amt = parseFloat(vaultDepositAmount);
    if (isNaN(amt) || amt <= 0) return;

    const res = fintechEnterpriseService.depositToVault(vaultDepositModalId, amt);
    if (res.success) {
      walletService.charge({
        userId,
        amount: amt,
        description: `Transfer to Wealth Vault`
      });
      refreshAll();
      setVaultDepositModalId(null);
      setFeedbackMsg({ type: 'success', text: res.message });
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const navRibbon = [
    { id: 'lending', label: 'Micro-Lending & Loans', icon: Building2, sub: "Active" },
    { id: 'crypto', label: 'Crypto & Stablecoins', icon: Coins, sub: "Active" },
    { id: 'cards', label: 'Virtual & Metal Cards', icon: CreditCard, sub: "Active" },
    { id: 'payroll', label: 'Payroll & Disbursements', icon: Users2, sub: "Active" },
    { id: 'wealth', label: 'Wealth Vaults & AI Budget', icon: Brain, sub: "Active" },
  ] as const;

  const currentAddress = cryptoAddresses.find(a => a.network === selectedNetwork) || cryptoAddresses[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Enterprise Header Hero */}
      <div className="bg-[#0B1329] text-white pt-8 pb-20 px-4 relative overflow-hidden shadow-xl border-b border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="max-w-5xl mx-auto space-y-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-cyan-400 font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Institutional Capital & Treasury
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">Phases 46 to 50 Fintech Suite</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
                Fintech Enterprise & Capital Engine
              </h1>
              <p className="text-xs text-slate-400 font-medium max-w-2xl">
                Merchant working capital micro-loans, instant multi-chain stablecoin deposits, dynamic virtual cards, automated staff payroll runs & AI wealth management.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                onClick={() => setActiveTab('wallet')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                Back to Cash Wallet
              </button>
            </div>
          </div>

          {/* Module Selector Ribbon */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-700/80 -mx-2 px-2 sm:mx-0">
            {navRibbon.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                    isActive 
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback message banner */}
          {feedbackMsg && (
            <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in ${
              feedbackMsg.type === 'success' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}>
              {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              {feedbackMsg.text}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-10 relative z-10 space-y-6">

        {/* ==================================================== */}
        {/* PHASE 46: MICRO-LENDING & WORKING CAPITAL */}
        {/* ==================================================== */}
        {activeModule === 'lending' && (
          <div className="space-y-6">
            
            {/* Credit Score & Eligibility Banner */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-cyan-50 border border-cyan-100 flex flex-col items-center justify-center text-cyan-700">
                  <span className="text-2xl font-black font-display">{creditProfile.score}</span>
                  <span className="text-[9px] font-black uppercase">CREDIT</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-slate-900 text-base">EABAY Credit Score</h3>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                      {creditProfile.rating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {creditProfile.onTimeRepaymentRate}% on-time repayment track record
                  </p>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Approved Credit Facility</span>
                <div className="text-2xl font-black text-slate-900 font-display">
                  {currencySymbol}{creditProfile.maxCreditLimit.toLocaleString()}
                </div>
                <span className="text-[11px] text-emerald-600 font-bold block mt-0.5">
                  Instant disbursement with 0 paper application
                </span>
              </div>

              <div className="flex justify-start md:justify-end">
                <button
                  onClick={() => setShowApplyLoanModal(true)}
                  className="px-6 py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Apply for Working Capital
                </button>
              </div>
            </div>

            {/* Active Loans Ledger */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-slate-900 text-base">Working Capital Facilities</h3>
                  <p className="text-xs text-slate-500">Live amortization schedules with daily revenue auto-deduction</p>
                </div>
              </div>

              {loans.map((loan) => (
                <div key={loan.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-400 font-mono">#{loan.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          loan.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {loan.status}
                        </span>
                        <span className="text-xs font-black text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-md">
                          {loan.type.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 mt-1">{loan.borrowerName}</h4>
                      <p className="text-xs text-slate-400">
                        Disbursed on {new Date(loan.disbursedAt).toLocaleDateString()} • {loan.durationMonths} Months Term • {loan.interestRateAnnual}% Annual APR
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block font-bold">Balance Remaining</span>
                      <span className="text-xl font-black text-slate-900 font-display">
                        {loan.currency}{loan.balanceRemaining.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        of {loan.currency}{loan.totalRepaymentAmount.toLocaleString()} total
                      </span>
                    </div>
                  </div>

                  {/* Installments Table */}
                  <div>
                    <span className="text-[11px] font-black uppercase text-slate-400 block mb-2">Amortization Tranches</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {loan.schedule.map((inst) => (
                        <div 
                          key={inst.installmentNumber}
                          className={`p-3 rounded-2xl border text-center transition-all ${
                            inst.isPaid 
                              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' 
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
                            <span>#{inst.installmentNumber}</span>
                            <span>{new Date(inst.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                          </div>
                          <div className="text-xs font-black">
                            {loan.currency}{inst.amount.toFixed(0)}
                          </div>
                          <div className="mt-2">
                            {inst.isPaid ? (
                              <span className="text-[10px] font-black text-emerald-700 flex items-center justify-center gap-1">
                                <Check className="w-3 h-3" /> Paid
                              </span>
                            ) : (
                              <button
                                onClick={() => handleRepayInstallment(loan.id, inst.installmentNumber)}
                                className="w-full py-1 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-lg text-[10px] font-black transition-colors"
                              >
                                Repay
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Apply Loan Modal */}
            {showApplyLoanModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="font-black text-slate-900">Instant Capital Advance</h4>
                      <p className="text-xs text-slate-400">Zero collateral • Instant wallet credit</p>
                    </div>
                    <button onClick={() => setShowApplyLoanModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleApplyLoan} className="space-y-4">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Financing Type</label>
                      <select
                        value={loanTypeInput}
                        onChange={(e) => setLoanTypeInput(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        <option value="MERCHANT_WORKING_CAPITAL">Merchant Working Capital (Inventory & Scale)</option>
                        <option value="EQUIPMENT_FINANCING">Equipment Financing (Kitchen, POS & Tools)</option>
                        <option value="CONSUMER_EMERGENCY_CASH">Consumer Instant Emergency Advance</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-black text-slate-700">Principal Amount ({currencySymbol})</label>
                        <span className="text-xs font-black text-cyan-700">{currencySymbol}{parseFloat(loanPrincipalInput || '0').toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min="1000"
                        max="50000"
                        step="1000"
                        value={loanPrincipalInput}
                        onChange={(e) => setLoanPrincipalInput(e.target.value)}
                        className="w-full accent-cyan-600 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Repayment Term</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['3', '6', '12'].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setLoanMonthsInput(m)}
                            className={`py-2 rounded-xl text-xs font-black transition-colors ${
                              loanMonthsInput === m 
                                ? 'bg-cyan-600 text-white' 
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {m} Months
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs text-slate-500">
                      <div className="flex justify-between">
                        <span>Fixed APR:</span>
                        <strong className="text-slate-800">8.50%</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Daily Auto-Deduction:</span>
                        <strong className="text-slate-800">10% of store sales</strong>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl text-xs font-black shadow-md hover:opacity-95 transition-all"
                    >
                      Sign Agreement & Disburse to Wallet
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 47: CRYPTO & STABLECOIN GATEWAY */}
        {/* ==================================================== */}
        {activeModule === 'crypto' && (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Crypto Deposit Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-black text-slate-900 text-base">Direct Stablecoin Deposit</h3>
                  <p className="text-xs text-slate-500">Zero volatility: Auto-settled directly to {currencySymbol} cash in seconds</p>
                </div>

                {/* Network Selector */}
                <div>
                  <label className="text-xs font-black text-slate-700 block mb-2">Select Chain Network</label>
                  <div className="grid grid-cols-3 gap-2">
                    {cryptoAddresses.map((addr) => (
                      <button
                        key={addr.network}
                        type="button"
                        onClick={() => setSelectedNetwork(addr.network)}
                        className={`p-2.5 rounded-xl text-xs font-black transition-all border ${
                          selectedNetwork === addr.network 
                            ? 'bg-slate-900 border-slate-900 text-white shadow-sm' 
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div>{addr.tokenSymbol}</div>
                        <span className="text-[10px] text-slate-400 block font-medium">{addr.network}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* QR Display */}
                <div className="bg-slate-900 p-6 rounded-3xl text-center text-white space-y-3">
                  <div className="w-40 h-40 mx-auto bg-white p-2 rounded-2xl shadow-inner flex items-center justify-center">
                    <img 
                      src={currentAddress.qrCodeUrl} 
                      alt="Deposit QR" 
                      className="w-full h-full object-contain" 
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">
                      {currentAddress.tokenSymbol} Deposit Address ({currentAddress.network})
                    </span>
                    <div className="text-xs font-mono text-slate-300 break-all select-all mt-1">
                      {currentAddress.depositAddress}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(currentAddress.depositAddress);
                      setCopiedAddr(true);
                      setTimeout(() => setCopiedAddr(false), 2500);
                    }}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-black text-white transition-colors inline-flex items-center gap-1.5"
                  >
                    {copiedAddr ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAddr ? 'Address Copied!' : 'Copy Deposit Address'}
                  </button>
                </div>

                {/* Interactive Simulator */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-700">Simulate On-Chain Deposit</span>
                    <span className="text-[10px] text-slate-400">Gas fee: ~${currentAddress.networkFeeUsd}</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={cryptoSimulateAmt}
                      onChange={(e) => setCryptoSimulateAmt(e.target.value)}
                      placeholder="Amount in USDC"
                      className="flex-1 p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                    />
                    <button
                      onClick={handleSimulateCryptoDeposit}
                      className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-black transition-colors shrink-0"
                    >
                      Receive & Convert
                    </button>
                  </div>
                </div>

              </div>

              {/* Settlement History */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-black text-slate-900 text-base">Crypto Settlement Ledger</h3>
                  <p className="text-xs text-slate-500">Live block confirmations and fiat credits</p>
                </div>

                <div className="divide-y divide-slate-100">
                  {cryptoTxs.map((tx) => (
                    <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900">{tx.cryptoAmount} {tx.tokenSymbol}</span>
                          <span className="text-[10px] font-bold text-slate-400 font-mono">({tx.network})</span>
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black uppercase">
                            {tx.status}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Tx: {tx.txHash}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-600 block">+{tx.fiatCurrency} {tx.fiatAmountCredited.toFixed(2)}</span>
                        <span className="text-[10px] text-slate-400">@ rate {tx.exchangeRate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 48: VIRTUAL & PHYSICAL DEBIT CARDS */}
        {/* ==================================================== */}
        {activeModule === 'cards' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-black text-slate-900 text-xl font-display">Debit Card Vault</h3>
                <p className="text-xs text-slate-500">Generate virtual corporate cards or order custom laser-etched metal cards</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowNewCardModal(true)}
                  className="px-4 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" /> New Virtual Card
                </button>
                <button
                  onClick={() => setShowPhysicalModal(true)}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Truck className="w-4 h-4" /> Order Metal Card
                </button>
              </div>
            </div>

            {/* Cards Showcase Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cards.map((c) => {
                const isRevealed = revealedCardId === c.id;
                const isFrozen = c.status === 'FROZEN';

                return (
                  <div key={c.id} className="space-y-4">
                    
                    {/* Visual Card Object */}
                    <div className={`p-6 rounded-3xl text-white shadow-2xl relative overflow-hidden transition-all duration-300 border ${
                      c.colorScheme === 'OBSIDIAN_GOLD'
                        ? 'bg-gradient-to-br from-neutral-950 via-slate-900 to-amber-950 border-amber-500/40'
                        : 'bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 border-cyan-500/40'
                    } ${isFrozen ? 'opacity-60 saturate-50' : ''}`}>
                      
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2">
                          <span className="font-black tracking-widest text-xs font-display">EABAY</span>
                          <span className="text-[10px] text-slate-400 uppercase">• {c.formFactor}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                          isFrozen ? 'bg-rose-500/30 text-rose-300' : 'bg-emerald-500/30 text-emerald-300'
                        }`}>
                          {c.status}
                        </span>
                      </div>

                      <div className="space-y-4">
                        <div className="font-mono text-lg sm:text-xl font-bold tracking-widest text-slate-200">
                          {isRevealed ? c.rawPanEncrypted : c.maskedPan}
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <div>
                            <span className="text-[9px] uppercase block text-slate-400">Cardholder</span>
                            <span className="font-bold text-white tracking-wide">{c.cardholderName}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] uppercase block text-slate-400">Expires</span>
                            <span className="font-mono text-white font-bold">{c.expiryMonth}/{c.expiryYear}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] uppercase block text-slate-400">CVV</span>
                            <span className="font-mono text-white font-bold">{isRevealed ? c.dynamicCvv : '•••'}</span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Card Controls */}
                    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">Card Actions</span>
                        <button
                          onClick={() => setRevealedCardId(isRevealed ? null : c.id)}
                          className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                        >
                          {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {isRevealed ? 'Hide Details' : 'Show Details'}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleToggleFreeze(c.id)}
                          className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors border ${
                            isFrozen 
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                              : 'bg-rose-50 border-rose-200 text-rose-700'
                          }`}
                        >
                          {isFrozen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          {isFrozen ? 'Unfreeze Card' : 'Freeze Card'}
                        </button>

                        <button
                          onClick={() =>
                            notifyUser(
                              'Apple Pay / Google Wallet provisioning is disabled until external payment verification is completed post-launch.',
                              'warning'
                            )
                          }
                          className="py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-black text-slate-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Smartphone className="w-3.5 h-3.5 text-slate-600" />
                          Add to Apple/GPay
                        </button>
                      </div>

                      {/* Spend Limit Meter */}
                      <div className="pt-2 border-t border-slate-100">
                        <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
                          <span>Monthly Spend Threshold</span>
                          <span>{c.currency}{c.monthlySpentToDate.toFixed(0)} / {c.currency}{c.monthlySpendLimit.toFixed(0)}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-cyan-600 rounded-full" 
                            style={{ width: `${Math.min(100, (c.monthlySpentToDate / c.monthlySpendLimit) * 100)}%` }}
                          ></div>
                        </div>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>

            {/* Issue Card Modal */}
            {showNewCardModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Issue New Virtual Debit Card</h4>
                    <button onClick={() => setShowNewCardModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleIssueCard} className="space-y-4">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Card Nickname / Title</label>
                      <input
                        type="text"
                        required
                        value={newCardName}
                        onChange={(e) => setNewCardName(e.target.value)}
                        placeholder="e.g. MARKETING EXPENSES"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Card Network</label>
                      <select
                        value={newCardNetwork}
                        onChange={(e) => setNewCardNetwork(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        <option value="VISA">Visa Corporate</option>
                        <option value="MASTERCARD">Mastercard World Elite</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Monthly Spend Limit ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        value={newCardLimit}
                        onChange={(e) => setNewCardLimit(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black shadow-md transition-colors"
                    >
                      Generate Virtual Card
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Order Physical Card Modal */}
            {showPhysicalModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Order Matte Metal Debit Card</h4>
                    <button onClick={() => setShowPhysicalModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleOrderPhysicalCard} className="space-y-4">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Recipient Name</label>
                      <input
                        type="text"
                        required
                        value={physRecipientName}
                        onChange={(e) => setPhysRecipientName(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Delivery Address</label>
                      <textarea
                        required
                        value={physAddress}
                        onChange={(e) => setPhysAddress(e.target.value)}
                        rows={2}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div className="p-3 bg-amber-50 rounded-xl text-xs text-amber-800 font-medium">
                      Complimentary courier shipping included for VIP Passholders via DHL Express.
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl text-xs font-black shadow-md transition-colors"
                    >
                      Authorize Order & Mint Metal Card
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 49: MULTI-PARTY PAYROLL & DISBURSEMENTS */}
        {/* ==================================================== */}
        {activeModule === 'payroll' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  Phase 49 Automated Settlement Engine
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Multi-Party Payroll & Fleet Disbursements</h3>
                <p className="text-xs text-slate-500">Disburse daily courier earnings & restaurant staff salaries in 1 batch</p>
              </div>

              <button
                onClick={() => {
                  const template = 'recipient_name,role,account_or_phone,bank_or_provider,currency,amount,reference\n';
                  const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'eabay-payroll-batch-template.csv';
                  a.click();
                  URL.revokeObjectURL(url);
                  notifyUser('Downloaded CSV payroll batch template.', 'success');
                }}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors self-start sm:self-center cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Batch CSV
              </button>
            </div>

            {/* Batches List */}
            <div className="space-y-4">
              {batches.map((b) => (
                <div key={b.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">{b.batchCode}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                          {b.status}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 mt-1">{b.title}</h4>
                      <p className="text-xs text-slate-500">{b.merchantName} • {b.recipientsCount} Staff & Couriers</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block font-bold">Total Net Payout</span>
                      <span className="text-xl font-black text-slate-900 font-display">
                        {b.currency}{b.totalNetPayout.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        Tax Withheld: {b.currency}{b.totalTaxWithheld.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Recipient Roster */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">Recipient Distribution</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {b.recipients.map((r) => (
                        <div key={r.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-slate-900">{r.name}</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-slate-200 text-slate-700 font-bold uppercase">{r.role}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{r.payoutMethod} • {r.bankOrWalletIdentifier}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-emerald-600 block">{r.currency}{r.netPayout.toLocaleString()}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase">{r.paymentStatus}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {b.status !== 'DISBURSED' && (
                    <div className="pt-2">
                      <button
                        onClick={() => handleExecutePayroll(b.id)}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-black shadow-md hover:opacity-95 transition-all"
                      >
                        Authorize & Execute Instant Bulk Disbursement
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 50: SMART WEALTH VAULTS & AI BUDGET COPILOT */}
        {/* ==================================================== */}
        {activeModule === 'wealth' && (
          <div className="space-y-6">
            
            {/* AI Insights Ticker */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {budgetInsights.map((insight) => (
                <div key={insight.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4 text-cyan-600" />
                      <span className="text-[10px] font-black uppercase text-cyan-700 tracking-wider">AI Copilot</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900">{insight.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{insight.message}</p>
                  </div>
                  {insight.actionLabel && (
                    <button
                      onClick={() => insight.actionTab && setActiveTab(insight.actionTab)}
                      className="text-xs font-black text-cyan-700 hover:text-cyan-900 flex items-center gap-1 self-start pt-2"
                    >
                      {insight.actionLabel} <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Smart Vaults Showcase */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-black text-slate-900 text-base">Goal-Oriented Wealth Vaults</h3>
                  <p className="text-xs text-slate-500">Automated micro-allocations from daily earnings with APY yield</p>
                </div>

                <button
                  onClick={() => setShowNewVaultModal(true)}
                  className="px-4 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors self-start sm:self-center"
                >
                  <Plus className="w-4 h-4" /> Create New Goal Vault
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vaults.map((v) => {
                  const pct = Math.min(100, (v.currentBalance / v.targetAmount) * 100);

                  return (
                    <div key={v.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700 bg-cyan-100/60 px-2 py-0.5 rounded-md">
                            {v.category}
                          </span>
                          <span className="text-xs font-bold text-slate-400">
                            Earned +{v.currency}{v.interestEarned.toFixed(2)} interest
                          </span>
                        </div>
                        <h4 className="text-base font-black text-slate-900">{v.title}</h4>
                        
                        <div className="mt-2 flex items-baseline justify-between">
                          <span className="text-2xl font-black font-display text-slate-900">
                            {v.currency}{v.currentBalance.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400">
                            of {v.currency}{v.targetAmount.toLocaleString()} ({pct.toFixed(0)}%)
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mt-2">
                          <div 
                            className="h-full bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full" 
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                        <button
                          onClick={() => setVaultDepositModalId(v.id)}
                          className="flex-1 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors"
                        >
                          Deposit Funds
                        </button>
                        <button
                          onClick={() => {
                            fintechEnterpriseService.toggleVaultAutoSave(v.id);
                            refreshAll();
                            setFeedbackMsg({ type: 'success', text: 'Auto-save rule updated!' });
                            setTimeout(() => setFeedbackMsg(null), 3000);
                          }}
                          className={`px-3 py-2 rounded-xl text-xs font-black transition-colors border ${
                            v.autoSaveRule?.enabled 
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-800' 
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          Auto-Save: {v.autoSaveRule?.enabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Create Vault Modal */}
            {showNewVaultModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Create Wealth Goal Vault</h4>
                    <button onClick={() => setShowNewVaultModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleCreateVault} className="space-y-4">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Vault Goal Title</label>
                      <input
                        type="text"
                        required
                        value={vaultTitle}
                        onChange={(e) => setVaultTitle(e.target.value)}
                        placeholder="e.g. Commercial Van Deposit"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Target Category</label>
                      <select
                        value={vaultCategory}
                        onChange={(e) => setVaultCategory(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        <option value="EMERGENCY">Emergency Liquidity</option>
                        <option value="BUSINESS_EXPANSION">Business Expansion / Capex</option>
                        <option value="TRAVEL">Holiday & Travel</option>
                        <option value="TAX_PROVISION">VAT / Income Tax Reserve</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Target Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        value={vaultTarget}
                        onChange={(e) => setVaultTarget(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black shadow-md transition-colors"
                    >
                      Establish Goal Vault
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Deposit to Vault Modal */}
            {vaultDepositModalId && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Transfer Funds to Vault</h4>
                    <button onClick={() => setVaultDepositModalId(null)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleDepositToVault} className="space-y-4">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Transfer Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        value={vaultDepositAmount}
                        onChange={(e) => setVaultDepositAmount(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-colors"
                    >
                      Confirm Allocation
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
};
