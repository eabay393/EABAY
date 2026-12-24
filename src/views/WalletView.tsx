import React, { useState, useEffect, useMemo } from 'react';
import { 
  Wallet, ArrowUpRight, ArrowDownLeft, Plus, Sparkles, 
  CreditCard, ShieldCheck, CheckCircle2, AlertCircle, 
  Clock, Eye, EyeOff, Send, Download, ChevronRight, Gift, Trophy,
  QrCode, ArrowLeftRight, Landmark, Lock, Unlock, Store,
  PiggyBank, Percent, Smartphone, RefreshCw, Copy, Check, ExternalLink,
  Shield, FileText, CheckCircle, Radio, Building2, Coins, Boxes,
  Newspaper, Award, GraduationCap, User, BookOpen, MessageSquare,
  Search, Filter, X, SlidersHorizontal, Languages, DollarSign, MapPin,
  Star
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { walletService } from '../lib/wallet/walletService';
import { walletPlusService, LIVE_FX_RATES } from '../lib/wallet/walletPlusService';
import { notifyUser } from '../lib/uiFeedback';
import { 
  WalletAccount, 
  P2PTransfer, 
  MultiCurrencyWalletBalance, 
  CrossBorderRemittanceOrder, 
  EscrowContract, 
  MerchantPosTerminal, 
  PosPaymentTransaction, 
  BnplInstallmentPlan, 
  HighYieldSavingsStash 
} from '../types';

export const WalletView: React.FC = () => {
  const { user, currentLocation, setActiveTab, setGiveawayModalOpen } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation tab for the Wallet Modules
  const [activeModule, setActiveModule] = useState<
    'balance' | 'p2p' | 'fx_remit' | 'escrow' | 'pos' | 'bnpl_stash'
  >('balance');

  // Base Wallet state (P28)
  const [wallet, setWallet] = useState<WalletAccount>(() => walletService.getWallet(userId));
  const [showBalance, setShowBalance] = useState(true);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('100');
  const [topUpMethod, setTopUpMethod] = useState('BANK_TRANSFER');
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // P36 P2P State
  const [p2pTransfers, setP2pTransfers] = useState<P2PTransfer[]>(() => walletPlusService.getP2PTransfers());
  const [recipientTag, setRecipientTag] = useState('');
  const [p2pAmount, setP2pAmount] = useState('');
  const [p2pNote, setP2pNote] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // P37 Multi-Currency & FX Remittance State
  const [multiBalances, setMultiBalances] = useState<MultiCurrencyWalletBalance[]>(() => walletPlusService.getMultiCurrencyBalances());
  const [fxFrom, setFxFrom] = useState('USD');
  const [fxTo, setFxTo] = useState('ZAR');
  const [fxAmount, setFxAmount] = useState('50');
  const [remittances, setRemittances] = useState<CrossBorderRemittanceOrder[]>(() => walletPlusService.getRemittances());
  const [showRemitModal, setShowRemitModal] = useState(false);
  const [remitName, setRemitName] = useState('');
  const [remitPhone, setRemitPhone] = useState('');
  const [remitCountry, setRemitCountry] = useState('Nigeria');
  const [remitAmount, setRemitAmount] = useState('100');
  const [remitMethod, setRemitMethod] = useState<'MOBILE_MONEY' | 'BANK_DEPOSIT'>('MOBILE_MONEY');

  // P38 Escrow Vault State
  const [escrowContracts, setEscrowContracts] = useState<EscrowContract[]>(() => walletPlusService.getEscrowContracts());
  const [showNewEscrowModal, setShowNewEscrowModal] = useState(false);
  const [newEscrowTitle, setNewEscrowTitle] = useState('');
  const [newEscrowSeller, setNewEscrowSeller] = useState('');
  const [newEscrowAmount, setNewEscrowAmount] = useState('2500');
  const [newEscrowVertical, setNewEscrowVertical] = useState<EscrowContract['vertical']>('SERVICES');

  // P39 Merchant POS State
  const [posTerminal, setPosTerminal] = useState<MerchantPosTerminal>(() => walletPlusService.getPosTerminal());
  const [posTransactions, setPosTransactions] = useState<PosPaymentTransaction[]>(() => walletPlusService.getPosTransactions());
  const [posChargeAmount, setPosChargeAmount] = useState('120');

  // P40 BNPL & Savings Stash State
  const [bnplPlans, setBnplPlans] = useState<BnplInstallmentPlan[]>(() => walletPlusService.getBnplPlans());
  const [savingsStash, setSavingsStash] = useState<HighYieldSavingsStash>(() => walletPlusService.getSavingsStash());
  const [stashDepositInput, setStashDepositInput] = useState('200');

  const refreshWallet = () => {
    setWallet(walletService.getWallet(userId));
    setMultiBalances(walletPlusService.getMultiCurrencyBalances());
    setP2pTransfers(walletPlusService.getP2PTransfers());
    setRemittances(walletPlusService.getRemittances());
    setEscrowContracts(walletPlusService.getEscrowContracts());
    setPosTerminal(walletPlusService.getPosTerminal());
    setPosTransactions(walletPlusService.getPosTransactions());
    setBnplPlans(walletPlusService.getBnplPlans());
    setSavingsStash(walletPlusService.getSavingsStash());
  };

  // Top Up handler
  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(topUpAmount);
    if (isNaN(num) || num <= 0) {
      setFeedbackMsg({ type: 'error', text: 'Please enter a valid deposit amount.' });
      return;
    }
    const methodName = topUpMethod === 'BANK_TRANSFER' ? 'Direct Bank Transfer / EFT' : topUpMethod === 'MOMO' ? 'Direct Mobile Money' : 'Cash / Store Voucher';
    walletService.topUp({ userId, amount: num, method: methodName });
    refreshWallet();
    setShowTopUpModal(false);
    setFeedbackMsg({ type: 'success', text: `Successfully credited ${currencySymbol}${num.toFixed(2)} to your EABAY Cash balance!` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Redeem loyalty points
  const handleRedeemPoints = () => {
    if (wallet.loyaltyPoints < 100) {
      setFeedbackMsg({ type: 'error', text: 'Minimum 100 loyalty points required to redeem store cash credit.' });
      setTimeout(() => setFeedbackMsg(null), 3000);
      return;
    }
    const res = walletService.redeemPoints({ userId, pointsToRedeem: 100 });
    if (res.success) {
      refreshWallet();
      setFeedbackMsg({ type: 'success', text: `Redeemed 100 Points! ${currencySymbol}${res.cashAdded.toFixed(2)} was added to your wallet balance.` });
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  // P36 P2P Transfer handler
  const handleSendP2P = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(p2pAmount);
    if (!recipientTag.trim() || isNaN(amt) || amt <= 0) {
      setFeedbackMsg({ type: 'error', text: 'Please enter a valid recipient identifier and amount.' });
      return;
    }
    if (wallet.balance < amt) {
      setFeedbackMsg({ type: 'error', text: 'Insufficient wallet balance to complete transfer.' });
      return;
    }

    walletPlusService.sendP2PTransfer({
      recipientIdentifier: recipientTag.trim(),
      amount: amt,
      currency: currencySymbol,
      note: p2pNote.trim() || 'Instant EABAY Transfer'
    });

    walletService.charge({ userId, amount: amt, description: `P2P Transfer to ${recipientTag.trim()}` });
    refreshWallet();
    setRecipientTag('');
    setP2pAmount('');
    setP2pNote('');
    setFeedbackMsg({ type: 'success', text: `Sent ${currencySymbol}${amt.toFixed(2)} instantly to ${recipientTag}!` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P37 Currency conversion handler
  const handleConvertFx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(fxAmount);
    if (isNaN(amt) || amt <= 0) return;
    const res = walletPlusService.convertCurrency(fxFrom, fxTo, amt);
    refreshWallet();
    setFeedbackMsg({ type: 'success', text: `Exchanged ${amt} ${fxFrom} → ${res.convertedAmount} ${fxTo} at rate ${res.rate.toFixed(4)}!` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P37 Remittance submit
  const handleSendRemittance = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(remitAmount);
    if (!remitName.trim() || isNaN(amt) || amt <= 0) return;
    const destCurr = remitCountry === 'Nigeria' ? 'NGN' : remitCountry === 'Kenya' ? 'KES' : 'USD';
    const rate = destCurr === 'NGN' ? 1540 : destCurr === 'KES' ? 130.5 : 1;
    const payout = Math.round(amt * rate);

    walletPlusService.createRemittance({
      recipientName: remitName.trim(),
      recipientPhone: remitPhone.trim(),
      destinationCountry: remitCountry,
      payoutCurrency: destCurr,
      sendAmount: amt,
      sendCurrency: 'USD',
      payoutAmount: payout,
      deliveryMethod: remitMethod,
      partnerProvider: remitMethod === 'MOBILE_MONEY' ? 'Chipper Cash / M-Pesa' : 'Commercial Bank EFT'
    });

    refreshWallet();
    setShowRemitModal(false);
    setRemitName('');
    setRemitPhone('');
    setFeedbackMsg({ type: 'success', text: `Remittance order placed! Sent ${amt} USD → ${payout} ${destCurr} to ${remitName}.` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P38 Escrow Create
  const handleCreateEscrow = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(newEscrowAmount);
    if (!newEscrowTitle.trim() || !newEscrowSeller.trim() || isNaN(amt) || amt <= 0) return;

    walletPlusService.createEscrowContract({
      title: newEscrowTitle.trim(),
      sellerName: newEscrowSeller.trim(),
      totalAmount: amt,
      currency: currencySymbol,
      vertical: newEscrowVertical
    });

    refreshWallet();
    setShowNewEscrowModal(false);
    setNewEscrowTitle('');
    setNewEscrowSeller('');
    setFeedbackMsg({ type: 'success', text: `Escrow contract funded with ${currencySymbol}${amt.toFixed(2)}. Milestone protection active!` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P39 POS Charge simulation
  const handlePosCharge = (method: PosPaymentTransaction['paymentMethod']) => {
    const amt = parseFloat(posChargeAmount);
    if (isNaN(amt) || amt <= 0) return;
    const tx = walletPlusService.processPosCharge(amt, method);
    refreshWallet();
    setFeedbackMsg({ type: 'success', text: `POS Sale Approved! ${currencySymbol}${amt.toFixed(2)} received via ${method}. Receipt #${tx.receiptNumber}` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P40 Stash deposit
  const handleStashDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(stashDepositInput);
    if (isNaN(amt) || amt <= 0) return;
    walletPlusService.depositToStash(amt);
    refreshWallet();
    setFeedbackMsg({ type: 'success', text: `Deposited ${currencySymbol}${amt.toFixed(2)} into your 6.5% High-Yield Stash!` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const navItems = [
    { id: 'balance', label: 'Cash & Rewards', icon: Wallet, desc: 'Base Account (P28)' },
    { id: 'p2p', label: 'Send & QR Pay', icon: QrCode, desc: 'Instant P2P (P36)' },
    { id: 'fx_remit', label: 'Multi-Currency & Remit', icon: ArrowLeftRight, desc: 'FX & Remit (P37)' },
    { id: 'escrow', label: 'Escrow Vault', icon: Lock, desc: 'Contracts (P38)' },
    { id: 'pos', label: 'Merchant POS', icon: Store, desc: 'In-Store Pay (P39)' },
    { id: 'bnpl_stash', label: 'BNPL & Stash', icon: PiggyBank, desc: 'Flex & Yield (P40)' },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Wallet Master Header */}
      <div className="bg-[#0F172A] text-white pt-8 pb-20 px-4 relative overflow-hidden shadow-xl border-b border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="max-w-5xl mx-auto space-y-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-emerald-400 font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Enterprise Digital Wallet
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">Phases 28, 36–40 Architecture</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
                EABAY Global Financial Hub
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                P2P transfers, live QR pay, multi-currency foreign exchange, escrow vaults, merchant POS terminals & BNPL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              <span className="px-3.5 py-1.5 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-black uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                {wallet.tier} VIP Member
              </span>
              <button
                onClick={() => setActiveTab('enterprise_wallet')}
                className="px-3.5 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-full text-xs font-black uppercase tracking-wider border border-cyan-500/40 flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                Treasury & Capital (P46–P50) →
              </button>
            </div>
          </div>

          {/* Module Selector Ribbon */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-700/80 -mx-2 px-2 sm:mx-0">
            {navItems.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                    isActive 
                      ? 'bg-emerald-500 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => setActiveTab('enterprise_wallet')}
              className="px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0 text-cyan-300 hover:text-white hover:bg-cyan-950/60 border border-cyan-500/30"
            >
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>Capital & Treasury (P46–50) ↗</span>
            </button>
            <button
              onClick={() => setActiveTab('ecosystem')}
              className="px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0 text-amber-300 hover:text-white hover:bg-amber-950/60 border border-amber-500/30"
            >
              <Boxes className="w-4 h-4 text-amber-400" />
              <span>B2B & Lockers (P51–55) ↗</span>
            </button>
          </div>

          {/* Feedback banner */}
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
        {/* MODULE 1: CASH & REWARDS (P28) */}
        {/* ==================================================== */}
        {activeModule === 'balance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Cash Balance Card */}
              <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 p-6 rounded-3xl border border-emerald-500/40 shadow-xl relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-slate-300 text-xs font-bold mb-2">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <Wallet className="w-4 h-4" /> Available EABAY Cash
                    </span>
                    <button 
                      onClick={() => setShowBalance(!showBalance)}
                      className="p-1 hover:text-white transition-colors"
                    >
                      {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="text-3xl sm:text-4xl font-black font-display text-white mb-2">
                    {showBalance ? `${currencySymbol}${wallet.balance.toFixed(2)}` : '••••••••'}
                  </div>
                  <p className="text-xs text-slate-400">Zero fees on in-app checkout, instant refunds & escrow releases</p>
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <button
                    onClick={() => setShowTopUpModal(true)}
                    className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Top Up Balance
                  </button>
                  <button
                    onClick={() => {
                      const csvRows = [
                        'id,type,amount,currency,status,description,timestamp',
                        ...(wallet.transactions || []).map(
                          (tx: any) =>
                            `"${tx.id}","${tx.type}",${tx.amount},"${wallet.currency}","${tx.status || 'COMPLETED'}","${String(tx.description || '').replace(/"/g, '""')}",${tx.timestamp || Date.now()}`
                        ),
                      ];
                      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `eabay-wallet-statement-${Date.now()}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                      notifyUser('Wallet statement downloaded as CSV.', 'success');
                    }}
                    className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Statement
                  </button>
                </div>
              </div>

              {/* Loyalty Rewards Card */}
              <div className="bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-950 p-6 rounded-3xl border border-amber-500/30 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-amber-300 text-xs font-bold mb-1">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" /> Reward Points Pool
                    </span>
                    <span className="text-[11px] text-slate-400">100 pts = {currencySymbol}5.00</span>
                  </div>
                  <div className="text-3xl font-black font-display text-amber-400">
                    {wallet.loyaltyPoints} <span className="text-sm font-bold text-slate-400">pts</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Accrued cash credit value: <strong className="text-white">{currencySymbol}{wallet.pointsValueCash.toFixed(2)}</strong>
                  </p>
                </div>

                <div className="pt-6">
                  <button
                    onClick={handleRedeemPoints}
                    disabled={wallet.loyaltyPoints < 100}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <Gift className="w-4 h-4" /> Redeem 100 Pts for Store Credit
                  </button>
                </div>
              </div>

            </div>

            {/* --- EABAY COMMUNITY PAYMENT GIVEAWAY & JACKPOT POOL --- */}
            <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-emerald-950/60 p-6 sm:p-7 rounded-3xl border border-amber-500/40 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left flex-1">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs">
                    <Gift className="w-3.5 h-3.5" /> PAYMENT GIVEAWAY ACTIVE
                  </span>
                  <span className="text-amber-300 text-xs font-bold font-mono">Jackpot: R25,000 / 125,000 ETB</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black font-display text-white">
                  Spin the EABAY Rewards Wheel
                </h3>
                <p className="text-xs text-slate-300 max-w-lg">
                  Every order paid via <strong>Direct Store Transfer, Mobile Money, Cash on Delivery, or EABAY Cash</strong> earns free giveaway tickets! Win 1 month free delivery, store vouchers, or direct wallet cash.
                </p>
              </div>

              <button
                onClick={() => setGiveawayModalOpen(true)}
                className="px-6 py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all cursor-pointer active:scale-95 shrink-0 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>SPIN &amp; WIN PRIZES</span>
              </button>
            </div>

            {/* --- LAUNCH DIRECT PAYMENT RAILS --- */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="font-black text-base text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    Launch Active Payment Rails
                  </h4>
                  <p className="text-xs text-slate-500">
                    Direct transfers to each store&apos;s bank or mobile money account. External card gateways activate post-launch.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                  Direct Transfer Mode
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { name: 'Direct Bank / EFT', type: 'FNB, CBE & Local Banks', badge: 'Store Account', color: 'from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-900' },
                  { name: 'Mobile Money Direct', type: 'Telebirr • CBE Birr • M-Pesa • MoMo', badge: 'Direct Transfer', color: 'from-blue-50 to-blue-100 border-blue-200 text-blue-900' },
                  { name: 'Cash on Delivery', type: 'Pay Courier or Store Pickup', badge: 'Zero Verification', color: 'from-amber-50 to-amber-100 border-amber-200 text-amber-900' },
                  { name: 'WhatsApp Slip Pay', type: 'Send Receipt to Store', badge: '@eabay12', color: 'from-green-50 to-green-100 border-green-200 text-green-900' }
                ].map((gw) => (
                  <div key={gw.name} className={`p-3 rounded-2xl border bg-gradient-to-br ${gw.color} flex flex-col justify-between space-y-1 shadow-2xs`}>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-black text-xs">{gw.name}</span>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-white/70 shrink-0">
                        {gw.badge}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-600 line-clamp-1">{gw.type}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* --- EABAY OFFICIAL BANK CARD (PHYSICAL & VIRTUAL) --- */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                
                {/* Physical Card Visual */}
                <div className="w-full max-w-sm h-52 rounded-2xl p-5 bg-gradient-to-tr from-slate-900 via-slate-800 to-emerald-950 border border-emerald-500/30 shadow-2xl flex flex-col justify-between relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black font-display tracking-wider text-white">EABAY</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30">
                      DEBIT
                    </span>
                  </div>

                  <div className="flex items-center gap-3 my-2">
                    {/* Gold EMV Chip */}
                    <div className="w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-300 shadow-sm relative overflow-hidden flex items-center justify-center">
                      <div className="w-full h-px bg-amber-700/40" />
                    </div>
                    {/* Contactless Symbol */}
                    <span className="text-slate-400 text-sm">)))</span>
                  </div>

                  <div>
                    <div className="font-mono text-sm sm:text-base font-bold text-slate-300 tracking-widest mb-1">
                      •••• •••• •••• 2026
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-bold text-slate-200 truncate uppercase max-w-[170px]">
                        {user?.displayName || 'VALUED EABAY CLIENT'}
                      </span>
                      <span className="font-mono text-slate-400">2026/2027</span>
                    </div>
                  </div>
                </div>

                {/* Status & Explanatory Text */}
                <div className="space-y-3 flex-1 text-center md:text-left">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      Not Available Now
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300">
                      In Regulatory Preparation
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-white font-display">
                    Official EABAY Physical & Virtual Bank Card
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
                    The official EABAY bank card is currently being engineered and integrated with regional central banking rails. Once launched, you will be able to spend your wallet balance at any physical store, withdraw cash at ATMs, and enjoy direct contactless tap-to-pay.
                  </p>

                  <div className="pt-1 flex items-center justify-center md:justify-start gap-2 text-xs text-emerald-400 font-bold">
                    <span>Target Availability: 2026 to 2027 Rollout</span>
                    <span>•</span>
                    <span className="text-slate-400">Stay Tuned!</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Transactions History */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 font-display">Wallet Activity Statement</h3>
                  <p className="text-xs text-slate-500">Live ledger of top-ups, orders, peer transfers & settlements</p>
                </div>
                <span className="text-xs bg-slate-100 px-3 py-1 rounded-full font-bold text-slate-600">
                  {wallet.transactions.length} records
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {wallet.transactions.map((tx) => {
                  const isPositive = tx.amount > 0;
                  return (
                    <div key={tx.id} className="py-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isPositive ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">{tx.description}</h4>
                          <span className="text-[11px] text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-sm font-black ${isPositive ? 'text-emerald-600' : 'text-slate-900'}`}>
                          {isPositive ? '+' : ''}{currencySymbol}{tx.amount.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">{tx.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE 2: P2P TRANSFERS & QR PAY (P36) */}
        {/* ==================================================== */}
        {activeModule === 'p2p' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Send Money Form */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-base">Direct Peer-to-Peer Transfer</h3>
                    <p className="text-xs text-slate-500">$0 fee instant transfer to any phone, email, or @tag</p>
                  </div>
                </div>

                <form onSubmit={handleSendP2P} className="space-y-4">
                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">Recipient Identifier</label>
                    <input
                      type="text"
                      required
                      placeholder="+27 82 000 0000 or user@example.com or @tag"
                      value={recipientTag}
                      onChange={(e) => setRecipientTag(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">Amount ({currencySymbol})</label>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      value={p2pAmount}
                      onChange={(e) => setP2pAmount(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">Payment Note (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Lunch split, ticket, shared ride"
                      value={p2pNote}
                      onChange={(e) => setP2pNote(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Send Money Instantly
                  </button>
                </form>
              </div>

              {/* Receive Money & Personal QR */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4 text-center">
                <div className="border-b border-slate-100 pb-3 text-left">
                  <h3 className="font-black text-slate-900 text-base">Your Personal Payment QR</h3>
                  <p className="text-xs text-slate-500">Show this to receive instant payment in-person</p>
                </div>

                <div className="w-48 h-48 mx-auto bg-slate-950 p-4 rounded-3xl shadow-lg border border-slate-800 flex flex-col items-center justify-center text-white relative">
                  <QrCode className="w-36 h-36 text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">EABAY PAY • VERIFIED</span>
                </div>

                <div className="text-xs text-slate-600">
                  <span className="font-bold text-slate-900 block">{user?.displayName || 'User'}</span>
                  <span className="text-slate-400 font-mono">ID: {userId.slice(0, 14)}</span>
                </div>

                <div className="flex gap-2 justify-center pt-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(`https://eabay.com/pay/${userId}`);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2500);
                    }}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black transition-colors flex items-center gap-1.5"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    {copiedLink ? 'Link Copied!' : 'Copy Payment Link'}
                  </button>
                  <button
                    onClick={() => {
                      setP2pAmount('75.00');
                      setRecipientTag('Mama Put African Kitchen');
                      setP2pNote('In-Store QR Fast Pay');
                      notifyUser('Sample merchant details filled. Live camera QR scan requires native camera permissions.', 'info');
                    }}
                    className="px-4 py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" /> Sample Fill
                  </button>
                </div>
              </div>

            </div>

            {/* Recent P2P Transfers Log */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-sm">Recent Peer-to-Peer Transactions</h4>
              <div className="divide-y divide-slate-100">
                {p2pTransfers.map((tx) => (
                  <div key={tx.id} className="py-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900">{tx.recipientName}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black uppercase">
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">Ref: {tx.referenceCode} • {tx.note}</p>
                    </div>
                    <span className="text-xs font-black text-slate-900">{currencySymbol}{tx.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE 3: MULTI-CURRENCY FX & REMITTANCE (P37) */}
        {/* ==================================================== */}
        {activeModule === 'fx_remit' && (
          <div className="space-y-6">
            
            {/* Multi-Currency Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {multiBalances.map((b) => (
                <div key={b.currency} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1">
                    <span>{b.currency}</span>
                    <span className="text-slate-800">{b.currencySymbol}</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 font-display">
                    {b.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  {b.lockedInEscrow > 0 && (
                    <span className="text-[10px] text-amber-600 block mt-0.5">
                      {b.lockedInEscrow} locked in escrow
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* FX Converter & Remittance Ribbon */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Instant Currency Swap */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-black text-slate-900 text-base">Instant Currency Swap</h3>
                    <p className="text-xs text-slate-500">Live bank-grade conversion rates with 0.8% spread</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase rounded-lg">
                    Real-time Lock
                  </span>
                </div>

                <form onSubmit={handleConvertFx} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">From Currency</label>
                      <select
                        value={fxFrom}
                        onChange={(e) => setFxFrom(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        {multiBalances.map(b => <option key={b.currency} value={b.currency}>{b.currency}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">To Currency</label>
                      <select
                        value={fxTo}
                        onChange={(e) => setFxTo(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        {multiBalances.map(b => <option key={b.currency} value={b.currency}>{b.currency}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">Amount to Convert</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={fxAmount}
                      onChange={(e) => setFxAmount(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" /> Swap Currencies Now
                  </button>
                </form>
              </div>

              {/* Cross-Border Remittance Dispatch */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-black text-slate-900 text-base">Cross-Border Remittance</h3>
                    <p className="text-xs text-slate-500">Send money across Africa & globally with instant mobile money</p>
                  </div>
                  <button
                    onClick={() => setShowRemitModal(true)}
                    className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Send Remit
                  </button>
                </div>

                <div className="space-y-3">
                  <span className="text-[11px] font-black uppercase text-slate-400 block">Recent Remittance Orders</span>
                  {remittances.map((rem) => (
                    <div key={rem.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900">{rem.recipientName} ({rem.destinationCountry})</span>
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase">
                            {rem.status}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {rem.partnerProvider} • {rem.trackingNumber}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-slate-900 block">{rem.payoutAmount.toLocaleString()} {rem.payoutCurrency}</span>
                        <span className="text-[10px] text-slate-400">({rem.sendAmount} {rem.sendCurrency})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Remittance Modal */}
            {showRemitModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Send International Remittance</h4>
                    <button onClick={() => setShowRemitModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleSendRemittance} className="space-y-3">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Recipient Full Name</label>
                      <input
                        type="text"
                        required
                        value={remitName}
                        onChange={(e) => setRemitName(e.target.value)}
                        placeholder="Recipient legal name"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Destination Country</label>
                      <select
                        value={remitCountry}
                        onChange={(e) => setRemitCountry(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        <option value="Nigeria">Nigeria (NGN - Chipper/Bank)</option>
                        <option value="Kenya">Kenya (KES - M-Pesa)</option>
                        <option value="Ghana">Ghana (GHS - MTN MoMo)</option>
                        <option value="Ethiopia">Ethiopia (ETB - Telebirr)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Recipient Mobile / Account</label>
                      <input
                        type="text"
                        required
                        value={remitPhone}
                        onChange={(e) => setRemitPhone(e.target.value)}
                        placeholder="+234 ... or +254 ..."
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Send Amount (USD)</label>
                      <input
                        type="number"
                        required
                        value={remitAmount}
                        onChange={(e) => setRemitAmount(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md mt-2"
                    >
                      Authorize & Dispatch Remittance
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE 4: ESCROW VAULT (P38) */}
        {/* ==================================================== */}
        {activeModule === 'escrow' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Phase 38 Smart Escrow Engine
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Escrow Vault Contracts</h3>
                <p className="text-xs text-slate-500">Milestone-based fund release with 48h automated inspection protection</p>
              </div>
              <button
                onClick={() => setShowNewEscrowModal(true)}
                className="px-4 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors self-start sm:self-center"
              >
                <Plus className="w-4 h-4" /> Create Protected Contract
              </button>
            </div>

            {/* Escrow Contracts List */}
            <div className="space-y-4">
              {escrowContracts.map((contract) => (
                <div key={contract.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 font-mono">{contract.contractCode}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                          {contract.status}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 mt-0.5">{contract.title}</h4>
                      <p className="text-xs text-slate-500">Seller: <strong className="text-slate-800">{contract.sellerName}</strong></p>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-slate-900">{contract.currency}{contract.totalAmount.toFixed(2)}</span>
                      <span className="text-[10px] text-amber-600 block flex items-center gap-1 justify-end font-bold">
                        <Clock className="w-3 h-3" /> Auto-release in {contract.inspectionPeriodHours}h
                      </span>
                    </div>
                  </div>

                  {/* Milestones Sequence */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">Milestones & Fund Releases</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {contract.milestones.map((m) => (
                        <div key={m.id} className="p-3.5 rounded-2xl border bg-slate-50/70 border-slate-200 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-black uppercase text-slate-400">{m.percentage}% Tranche</span>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                                m.status === 'RELEASED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                              }`}>
                                {m.status}
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-slate-800">{m.title}</h5>
                            <span className="text-sm font-black text-slate-900 block mt-1">{contract.currency}{m.amount.toFixed(2)}</span>
                          </div>

                          {m.status !== 'RELEASED' && (
                            <button
                              onClick={() => {
                                walletPlusService.releaseMilestone(contract.id, m.id);
                                refreshWallet();
                                setFeedbackMsg({ type: 'success', text: `Released milestone tranche: ${contract.currency}${m.amount.toFixed(2)} to ${contract.sellerName}` });
                                setTimeout(() => setFeedbackMsg(null), 4000);
                              }}
                              className="mt-3 w-full py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[11px] font-black transition-colors"
                            >
                              Release Tranche
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Create Escrow Modal */}
            {showNewEscrowModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Create Milestone Escrow Contract</h4>
                    <button onClick={() => setShowNewEscrowModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleCreateEscrow} className="space-y-3">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Contract Deliverable / Title</label>
                      <input
                        type="text"
                        required
                        value={newEscrowTitle}
                        onChange={(e) => setNewEscrowTitle(e.target.value)}
                        placeholder="e.g. 50 Custom Embroidered Hoodies"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Seller / Contractor Name</label>
                      <input
                        type="text"
                        required
                        value={newEscrowSeller}
                        onChange={(e) => setNewEscrowSeller(e.target.value)}
                        placeholder="e.g. Apex Apparel Studios"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Total Contract Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        value={newEscrowAmount}
                        onChange={(e) => setNewEscrowAmount(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Vertical</label>
                      <select
                        value={newEscrowVertical}
                        onChange={(e) => setNewEscrowVertical(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        <option value="PRINTING">Printing & Publishing</option>
                        <option value="SERVICES">Professional Services</option>
                        <option value="RETAIL">Custom Goods / Retail</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md mt-2"
                    >
                      Fund Escrow & Issue Contract
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE 5: MERCHANT POS TERMINAL (P39) */}
        {/* ==================================================== */}
        {activeModule === 'pos' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                  Phase 39 Cashless In-Store POS
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Virtual Merchant Register</h3>
                <p className="text-xs text-slate-500">Terminal {posTerminal.terminalId} • Cashier: {posTerminal.cashierName}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Terminal Online
                </span>
              </div>
            </div>

            {/* POS Register UI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Register Keypad & Checkout */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-black text-slate-900 text-sm">Keypad Charge Input</h4>
                
                <div className="p-4 bg-slate-900 text-white rounded-2xl text-right">
                  <span className="text-xs text-slate-400 block font-bold">TOTAL TO CHARGE</span>
                  <div className="text-3xl font-black font-display text-emerald-400">
                    {currencySymbol}{parseFloat(posChargeAmount || '0').toFixed(2)}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['50', '100', '150', '200', '250', '500'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPosChargeAmount(preset)}
                      className="py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-black text-slate-800 transition-colors"
                    >
                      +{currencySymbol}{preset}
                    </button>
                  ))}
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    onClick={() => handlePosCharge('QR_SCAN')}
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    <QrCode className="w-4 h-4" /> Charge via Customer Dynamic QR
                  </button>
                  <button
                    onClick={() => handlePosCharge('TAP_PAY')}
                    className="w-full py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-2"
                  >
                    <Smartphone className="w-4 h-4" /> Tap to Pay / EABAY NFC
                  </button>
                </div>
              </div>

              {/* End-of-Day Z-Report & Audit Summary */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="font-black text-slate-900 text-sm">Register Daily Tally (Z-Report)</h4>
                  <p className="text-xs text-slate-500">Live reconciliation with EABAY Merchant settlement ledger</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Today's Sales</span>
                    <span className="text-xl font-black text-slate-900">{currencySymbol}{posTerminal.dailyTotalSales.toFixed(2)}</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Transactions</span>
                    <span className="text-xl font-black text-slate-900">{posTerminal.dailyTransactionsCount}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-black uppercase text-slate-400 block">Latest In-Store Approvals</span>
                  {posTransactions.slice(0, 3).map((tx) => (
                    <div key={tx.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-black text-slate-900 block">{tx.receiptNumber}</span>
                        <span className="text-[10px] text-slate-400">{tx.paymentMethod} • {new Date(tx.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <span className="font-black text-emerald-600">+{currencySymbol}{tx.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE 6: BNPL & SAVINGS STASH (P40) */}
        {/* ==================================================== */}
        {activeModule === 'bnpl_stash' && (
          <div className="space-y-6">
            
            {/* Savings Stash Hero */}
            <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-indigo-500/40 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <PiggyBank className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-300">High-Yield Savings Pocket</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                    {savingsStash.annualApyPercent}% APY
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-black font-display mb-1">
                  {currencySymbol}{savingsStash.balance.toFixed(2)}
                </div>
                <p className="text-xs text-slate-400">
                  Total interest earned: <strong className="text-emerald-400">+{currencySymbol}{savingsStash.accruedInterest.toFixed(2)}</strong> (compounded daily)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  onClick={() => {
                    const updated = walletPlusService.toggleAutoRoundup();
                    setSavingsStash({ ...updated });
                    setFeedbackMsg({ type: 'success', text: `Auto-roundup ${updated.autoRoundupEnabled ? 'ENABLED' : 'DISABLED'}.` });
                    setTimeout(() => setFeedbackMsg(null), 3000);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black transition-colors border ${
                    savingsStash.autoRoundupEnabled 
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                      : 'bg-white/10 border-white/20 text-white'
                  }`}
                >
                  Spare-Change Roundup: {savingsStash.autoRoundupEnabled ? 'ON' : 'OFF'}
                </button>

                <form onSubmit={handleStashDeposit} className="flex gap-2">
                  <input
                    type="number"
                    value={stashDepositInput}
                    onChange={(e) => setStashDepositInput(e.target.value)}
                    className="w-20 p-2 bg-slate-800 text-white rounded-xl text-xs font-bold border border-slate-700 text-center"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md"
                  >
                    Deposit
                  </button>
                </form>
              </div>
            </div>

            {/* EABAY Flex BNPL (Buy Now Pay Later) */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base">EABAY Flex • Pay in 4 Installments</h3>
                  <p className="text-xs text-slate-500">0% interest bi-weekly installments on any order</p>
                </div>
                <span className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-black rounded-lg border border-amber-200">
                  Limit: {currencySymbol}5,000.00 Approved
                </span>
              </div>

              {bnplPlans.map((plan) => (
                <div key={plan.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{plan.merchantName} (Order #{plan.orderNumber})</h4>
                      <p className="text-xs text-slate-500">Total: {plan.currency}{plan.totalAmount.toFixed(2)}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                      {plan.paidInstallments} of {plan.installmentsTotal} Paid
                    </span>
                  </div>

                  {/* Installments visual indicator */}
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((step) => {
                      const isPaid = step <= plan.paidInstallments;
                      return (
                        <div key={step} className={`p-2.5 rounded-xl border text-center text-xs font-bold ${
                          isPaid ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-slate-200 text-slate-400'
                        }`}>
                          <span className="text-[10px] uppercase block">Tranche {step}</span>
                          <span className="font-black">{plan.currency}{plan.installmentAmount.toFixed(2)}</span>
                          <span className="text-[9px] block mt-0.5">{isPaid ? 'PAID' : 'DUE'}</span>
                        </div>
                      );
                    })}
                  </div>

                  {plan.paidInstallments < plan.installmentsTotal && (
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-slate-500">
                        Next Due: <strong className="text-slate-800">{new Date(plan.nextDueDate).toLocaleDateString()}</strong>
                      </span>
                      <button
                        onClick={() => {
                          walletPlusService.payBnplInstallment(plan.id);
                          refreshWallet();
                          setFeedbackMsg({ type: 'success', text: `Paid installment of ${plan.currency}${plan.installmentAmount.toFixed(2)}!` });
                          setTimeout(() => setFeedbackMsg(null), 4000);
                        }}
                        className="px-4 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors"
                      >
                        Pay Next Installment Now
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>
        )}

      </div>


      {/* Top Up Modal (P28) */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-black text-slate-900">Top Up EABAY Cash</h4>
              <button onClick={() => setShowTopUpModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
            </div>

            <form onSubmit={handleTopUpSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">Amount to Deposit ({currencySymbol})</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 block mb-1">Funding Method</label>
                <div className="space-y-2">
                  {[
                    { id: 'BANK_TRANSFER', label: 'Direct Bank Transfer / EFT', sub: 'FNB, CBE, Standard Bank & local EFT' },
                    { id: 'MOMO', label: 'Mobile Money Transfer', sub: 'Telebirr, CBE Birr, M-Pesa, MTN MoMo' },
                    { id: 'VOUCHER', label: 'Cash / Voucher Deposit', sub: 'Kazang, Flash, 1Voucher' }
                  ].map((m) => (
                    <label key={m.id} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      topUpMethod === m.id ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 hover:border-slate-200'
                    }`}>
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="topUpMethod"
                          checked={topUpMethod === m.id}
                          onChange={() => setTopUpMethod(m.id)}
                          className="accent-emerald-600"
                        />
                        <div>
                          <span className="text-xs font-black text-slate-900 block">{m.label}</span>
                          <span className="text-[10px] text-slate-400">{m.sub}</span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md mt-2"
              >
                Confirm Deposit of {currencySymbol}{parseFloat(topUpAmount || '0').toFixed(2)}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
