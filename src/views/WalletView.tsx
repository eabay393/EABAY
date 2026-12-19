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
import { RegisterTeacherForm } from '../components/wallet/RegisterTeacherForm';
import { TeacherReviewsModal } from '../components/wallet/TeacherReviewsModal';
import { VERIFIED_LANGUAGE_TEACHERS, LANGUAGE_COURSES, LanguageTeacher } from '../data/edigitalSchoolData';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';

export const WalletView: React.FC = () => {
  const { user, currentLocation, setActiveTab, setGiveawayModalOpen } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation tab for the Wallet Modules
  const [activeModule, setActiveModule] = useState<
    'balance' | 'p2p' | 'fx_remit' | 'escrow' | 'pos' | 'bnpl_stash' | 'school'
  >('balance');

  // School Section State (Language School, Teachers & Tutors)
  const [schoolSubTab, setSchoolSubTab] = useState<'register' | 'browse' | 'courses'>('browse');
  const [firestoreTeachers, setFirestoreTeachers] = useState<any[]>([]);
  const [teacherLimit, setTeacherLimit] = useState<number>(20);
  const [teacherReviewsList, setTeacherReviewsList] = useState<any[]>([]);
  const [selectedTeacherForReviews, setSelectedTeacherForReviews] = useState<any | null>(null);
  
  // Search & Filter Interface States
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [selectedLanguageFilter, setSelectedLanguageFilter] = useState('All');
  const [selectedSpecialtyFilter, setSelectedSpecialtyFilter] = useState('All');
  const [selectedRateFilter, setSelectedRateFilter] = useState<'ALL' | 'UNDER_15' | 'UNDER_25' | 'OVER_25'>('ALL');
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc' | 'lessons'>('rating');
  const [onlyVerifiedCredentials, setOnlyVerifiedCredentials] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const [selectedTeacherForBooking, setSelectedTeacherForBooking] = useState<any | null>(null);
  const [lessonBookingHours, setLessonBookingHours] = useState('1');
  const [isBookingProcessing, setIsBookingProcessing] = useState(false);

  // Sync teachers from Firestore only when the Language School module is active
  useEffect(() => {
    if (activeModule !== 'school') return;
    try {
      const q = query(collection(db, 'teachers'), orderBy('createdAt', 'desc'), limit(teacherLimit));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setFirestoreTeachers(list);
      }, (err) => {
        console.warn('Realtime teachers listener notification:', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore subscription unavailable:', e);
    }
  }, [activeModule, teacherLimit]);

  // Sync bounded recent teacher reviews from Firestore only when the Language School module is active
  useEffect(() => {
    if (activeModule !== 'school') return;
    try {
      const q = query(collection(db, 'teacher_reviews'), orderBy('createdAt', 'desc'), limit(40));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTeacherReviewsList(list);
      }, (err) => {
        console.warn('Teacher reviews listener notification:', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Teacher reviews subscription unavailable:', e);
    }
  }, [activeModule]);

  // Unified Teacher Roster combining Firestore registrations and verified faculty
  const allTeachers = useMemo(() => {
    const firestoreFormatted = firestoreTeachers.map(t => ({
      id: t.id,
      name: t.fullName || 'Registered Teacher',
      title: t.title || 'Language Instructor',
      nativeLanguage: t.nativeLanguage || (Array.isArray(t.languagesTaught) ? t.languagesTaught[0] : 'Amharic'),
      languagesTaught: Array.isArray(t.languagesTaught) 
        ? t.languagesTaught 
        : typeof t.languagesTaught === 'string'
        ? t.languagesTaught.split(',').map((s: string) => s.trim())
        : [t.nativeLanguage || 'Amharic'],
      location: t.location || 'Pan-African Community',
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.fullName || 'Teacher')}&backgroundColor=059669`,
      rating: 5.0,
      reviewCount: 1,
      lessonsTaught: 0,
      rateUSD: Number(t.rateUSD) || 18,
      rateZAR: Number(t.rateZAR) || 320,
      bio: t.bio || 'Accredited native instructor dedicated to grassroots African language preservation and conversational fluency.',
      specialties: Array.isArray(t.expertise) && t.expertise.length > 0 
        ? t.expertise 
        : ['Conversational Fluency', 'Alphabet & Fidel Script'],
      levels: ['All Levels', 'Beginner to Advanced'],
      whatsapp: t.whatsapp || '',
      verified: Boolean(t.verified),
      credentialFileName: t.credentialFileName || 'Credentials Registered',
      isLiveFirestore: true,
      createdAt: t.createdAt
    }));

    const verifiedFormatted = VERIFIED_LANGUAGE_TEACHERS.map(t => ({
      ...t,
      isLiveFirestore: false,
      credentialFileName: 'University & TEFL Verified'
    }));

    return [...firestoreFormatted, ...verifiedFormatted];
  }, [firestoreTeachers]);

  // Dynamic language counts for filter buttons
  const languageCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allTeachers.length };
    const commonList = ['Amharic', 'isiZulu', 'Kiswahili', 'Afaan Oromoo', 'Tigrinya', 'isiXhosa', 'French', 'Arabic', 'Yoruba'];
    commonList.forEach(lang => {
      const langLower = lang.toLowerCase();
      counts[lang] = allTeachers.filter(t => 
        t.languagesTaught.some(l => l.toLowerCase().includes(langLower)) ||
        t.nativeLanguage.toLowerCase().includes(langLower)
      ).length;
    });
    return counts;
  }, [allTeachers]);

  // Multi-dimensional filtered & searched teacher list
  const filteredTeachers = useMemo(() => {
    return allTeachers.filter(teacher => {
      // 1. Text Search across name, languages, title, bio, location, and specialties
      const q = teacherSearchQuery.trim().toLowerCase();
      if (q) {
        const nameMatch = teacher.name.toLowerCase().includes(q);
        const titleMatch = teacher.title.toLowerCase().includes(q);
        const bioMatch = teacher.bio.toLowerCase().includes(q);
        const locationMatch = teacher.location.toLowerCase().includes(q);
        const nativeMatch = teacher.nativeLanguage.toLowerCase().includes(q);
        const languagesMatch = teacher.languagesTaught.some(l => l.toLowerCase().includes(q));
        const specialtiesMatch = teacher.specialties.some(s => s.toLowerCase().includes(q));
        if (!nameMatch && !titleMatch && !bioMatch && !locationMatch && !nativeMatch && !languagesMatch && !specialtiesMatch) {
          return false;
        }
      }

      // 2. Language Filter
      if (selectedLanguageFilter !== 'All') {
        const langLower = selectedLanguageFilter.toLowerCase();
        const teaches = teacher.languagesTaught.some(l => l.toLowerCase().includes(langLower)) ||
          teacher.nativeLanguage.toLowerCase().includes(langLower);
        if (!teaches) return false;
      }

      // 3. Specialty / Domain Expertise Filter
      if (selectedSpecialtyFilter !== 'All') {
        const specLower = selectedSpecialtyFilter.toLowerCase();
        const hasSpec = teacher.specialties.some(s => s.toLowerCase().includes(specLower));
        if (!hasSpec) return false;
      }

      // 4. Rate Filter
      if (selectedRateFilter === 'UNDER_15' && teacher.rateUSD > 15) return false;
      if (selectedRateFilter === 'UNDER_25' && teacher.rateUSD > 25) return false;
      if (selectedRateFilter === 'OVER_25' && teacher.rateUSD <= 25) return false;

      // 5. Verified credentials only
      if (onlyVerifiedCredentials && !teacher.verified && teacher.isLiveFirestore && !teacher.credentialFileName) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price_asc') return a.rateUSD - b.rateUSD;
      if (sortBy === 'price_desc') return b.rateUSD - a.rateUSD;
      if (sortBy === 'lessons') return b.lessonsTaught - a.lessonsTaught;
      return 0;
    });
  }, [allTeachers, teacherSearchQuery, selectedLanguageFilter, selectedSpecialtyFilter, selectedRateFilter, onlyVerifiedCredentials, sortBy]);

  const activeFiltersCount = (teacherSearchQuery.trim() ? 1 : 0) +
    (selectedLanguageFilter !== 'All' ? 1 : 0) +
    (selectedSpecialtyFilter !== 'All' ? 1 : 0) +
    (selectedRateFilter !== 'ALL' ? 1 : 0) +
    (onlyVerifiedCredentials ? 1 : 0);

  const resetAllTeacherFilters = () => {
    setTeacherSearchQuery('');
    setSelectedLanguageFilter('All');
    setSelectedSpecialtyFilter('All');
    setSelectedRateFilter('ALL');
    setSortBy('rating');
    setOnlyVerifiedCredentials(false);
  };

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
    { id: 'school', label: 'School & Teachers', icon: GraduationCap, desc: 'Education & Tutors' },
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

        {/* ==================================================== */}
        {/* MODULE 7: SCHOOL SECTION & TEACHERS REGISTRATION    */}
        {/* ==================================================== */}
        {activeModule === 'school' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* School Master Hero */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-500/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"></div>

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 border border-emerald-500/30">
                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                      E-Digital Pan-African Language School
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black uppercase tracking-wider border border-cyan-500/30">
                      Digital Wallet Integration
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black font-display text-white">
                    African Language Education & Verified Tutors Hub
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Learn Amharic, isiZulu, Kiswahili, Afaan Oromoo, and regional dialects with certified native teachers on WhatsApp. Self-register as an accredited instructor to earn directly in USD and ZAR with zero platform cuts.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                  <button
                    onClick={() => setSchoolSubTab('register')}
                    className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg ${
                      schoolSubTab === 'register'
                        ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25 ring-2 ring-emerald-400'
                        : 'bg-emerald-600/80 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Register as Teacher</span>
                  </button>

                  <button
                    onClick={() => setSchoolSubTab('browse')}
                    className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      schoolSubTab === 'browse'
                        ? 'bg-white text-slate-900 shadow-md ring-2 ring-white'
                        : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    <Eye className="w-4 h-4 text-cyan-400" />
                    <span>Browse Certified Tutors ({VERIFIED_LANGUAGE_TEACHERS.length + firestoreTeachers.length})</span>
                  </button>
                </div>
              </div>

              {/* Quick stats ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Languages Offered</span>
                  <span className="text-base font-black text-white">{LANGUAGE_COURSES.length}+ African Tongues</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Teacher Payouts</span>
                  <span className="text-base font-black text-emerald-400">100% Retained (0% Fees)</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Lesson Format</span>
                  <span className="text-base font-black text-amber-300">WhatsApp Audio & Video</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Firestore Database</span>
                  <span className="text-base font-black text-cyan-300 font-mono">teachers (Live)</span>
                </div>
              </div>
            </div>

            {/* Sub-View Switcher Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
              <button
                onClick={() => setSchoolSubTab('register')}
                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  schoolSubTab === 'register'
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-emerald-400" />
                <span>1. Register as Teacher (Form)</span>
              </button>

              <button
                onClick={() => setSchoolSubTab('browse')}
                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  schoolSubTab === 'browse'
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <User className="w-4 h-4 text-amber-400" />
                <span>2. Certified Language Tutors ({VERIFIED_LANGUAGE_TEACHERS.length + firestoreTeachers.length})</span>
              </button>

              <button
                onClick={() => setSchoolSubTab('courses')}
                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  schoolSubTab === 'courses'
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4 text-purple-400" />
                <span>3. Pan-African Courses ({LANGUAGE_COURSES.length})</span>
              </button>
            </div>

            {/* SUB-TAB 1: REGISTER AS TEACHER (FORM COMPONENT) */}
            {schoolSubTab === 'register' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2">
                  <RegisterTeacherForm
                    onSuccess={(teacherId, name) => {
                      setFeedbackMsg({
                        type: 'success',
                        text: `Congratulations! ${name} has been registered as a Language Teacher (ID: ${teacherId}) in the Firestore 'teachers' collection.`
                      });
                      setTimeout(() => setFeedbackMsg(null), 6000);
                    }}
                  />
                </div>

                {/* Teacher Perks & Accreditation Guidelines */}
                <div className="space-y-4">
                  <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-sm">Teacher Benefits & Sovereignty</h4>
                        <p className="text-[11px] text-slate-400">Why teach on EABAY Digital Wallet</p>
                      </div>
                    </div>

                    <ul className="space-y-3 text-xs text-slate-600">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span><strong>Direct WhatsApp Student Connect:</strong> Students initiate audio and video lessons straight on your personal WhatsApp line.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span><strong>0% Commission Policy:</strong> Keep 100% of your hourly rates in USD or ZAR without platform deduction.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span><strong>Instant Wallet Credit:</strong> Students can prepay lessons directly using their EABAY Cash balance.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span><strong>Credentials Verified:</strong> Upload your degrees, TEFL certificates, or university diplomas for an official badge.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl p-6 border border-slate-800 text-white shadow-sm space-y-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-300">Firestore Integration</h4>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Every submission writes directly to the Firestore <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-300 font-mono">teachers</code> collection with full teacher expertise, biography, WhatsApp contact, hourly rates, and credentials metadata.
                    </p>
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-400">
                      Collection: <span className="text-emerald-400">teachers</span><br />
                      Database: <span className="text-cyan-300">EABAY Cloud Vault (Firestore)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 2: BROWSE CERTIFIED TUTORS WITH SEARCH & FILTER INTERFACE */}
            {schoolSubTab === 'browse' && (
              <div className="space-y-6">
                
                {/* Search & Filter Header Container */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                  
                  {/* Top Bar: Search Input & Quick Controls */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    
                    {/* Search Input */}
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={teacherSearchQuery}
                        onChange={(e) => setTeacherSearchQuery(e.target.value)}
                        placeholder="Search by language expertise (Amharic, isiZulu, Swahili...), dialect, script, or teacher name..."
                        className="w-full pl-10 pr-10 py-3 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      />
                      {teacherSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setTeacherSearchQuery('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filter Toggle & Counter */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsFilterDrawerOpen(prev => !prev)}
                        className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 border transition-all ${
                          isFilterDrawerOpen || activeFiltersCount > 0
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                        <span>Filters</span>
                        {activeFiltersCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center">
                            {activeFiltersCount}
                          </span>
                        )}
                      </button>

                      {/* Sort Dropdown */}
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="px-3.5 py-3 rounded-2xl text-xs font-bold bg-slate-50 border border-slate-200 text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                      >
                        <option value="rating">Sort: Top Rated ⭐</option>
                        <option value="price_asc">Price: Low to High ($)</option>
                        <option value="price_desc">Price: High to Low ($)</option>
                        <option value="lessons">Most Lessons Taught</option>
                      </select>
                    </div>
                  </div>

                  {/* Language Expertise Quick-Filter Chips */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-bold flex items-center gap-1.5 text-slate-700">
                        <Languages className="w-3.5 h-3.5 text-emerald-600" />
                        Filter by Language Expertise:
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {filteredTeachers.length} {filteredTeachers.length === 1 ? 'instructor' : 'instructors'} found
                      </span>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 -mx-1 px-1">
                      {[
                        { id: 'All', label: 'All Languages', count: languageCounts['All'] || allTeachers.length },
                        { id: 'Amharic', label: 'Amharic (አማርኛ)', count: languageCounts['Amharic'] || 0 },
                        { id: 'isiZulu', label: 'isiZulu (South Africa)', count: languageCounts['isiZulu'] || 0 },
                        { id: 'Kiswahili', label: 'Kiswahili (East Africa)', count: languageCounts['Kiswahili'] || 0 },
                        { id: 'Afaan Oromoo', label: 'Afaan Oromoo', count: languageCounts['Afaan Oromoo'] || 0 },
                        { id: 'Tigrinya', label: 'Tigrinya (ትግርኛ)', count: languageCounts['Tigrinya'] || 0 },
                        { id: 'isiXhosa', label: 'isiXhosa', count: languageCounts['isiXhosa'] || 0 },
                        { id: 'French', label: 'French (Français)', count: languageCounts['French'] || 0 },
                        { id: 'Arabic', label: 'Arabic (العربية)', count: languageCounts['Arabic'] || 0 },
                        { id: 'Yoruba', label: 'Yoruba', count: languageCounts['Yoruba'] || 0 }
                      ].map((item) => {
                        const isSelected = selectedLanguageFilter === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => setSelectedLanguageFilter(item.id)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 border cursor-pointer ${
                              isSelected
                                ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                                : 'bg-slate-50 border-slate-200/90 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                          >
                            <span>{item.label}</span>
                            <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono font-black ${
                              isSelected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-200/80 text-slate-600'
                            }`}>
                              {item.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Advanced Filters Expandable Drawer */}
                  {(isFilterDrawerOpen || activeFiltersCount > 0) && (
                    <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in fade-in duration-200">
                      
                      {/* Specialty / Pedagogical Focus */}
                      <div>
                        <label className="block text-[11px] font-black uppercase text-slate-400 mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          Teaching Specialty
                        </label>
                        <select
                          value={selectedSpecialtyFilter}
                          onChange={(e) => setSelectedSpecialtyFilter(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                        >
                          <option value="All">All Specialties</option>
                          <option value="Conversational Fluency">Conversational Fluency</option>
                          <option value="Alphabet & Fidel Script">Alphabet & Fidel Script</option>
                          <option value="Kids & Diaspora Heritage">Kids & Diaspora Heritage</option>
                          <option value="Pronunciation & Clicks">Pronunciation & Clicks</option>
                          <option value="Business & Trade">Business & Trade Dialect</option>
                          <option value="Grammar">Grammar & Literature</option>
                        </select>
                      </div>

                      {/* Hourly Rate Budget */}
                      <div>
                        <label className="block text-[11px] font-black uppercase text-slate-400 mb-1.5 flex items-center gap-1">
                          <DollarSign className="w-3 h-3 text-emerald-500" />
                          Hourly Budget
                        </label>
                        <select
                          value={selectedRateFilter}
                          onChange={(e) => setSelectedRateFilter(e.target.value as any)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                        >
                          <option value="ALL">All Price Ranges</option>
                          <option value="UNDER_15">Under $15 / R270 per hr</option>
                          <option value="UNDER_25">Under $25 / R450 per hr</option>
                          <option value="OVER_25">Premium / Academic ($25+)</option>
                        </select>
                      </div>

                      {/* Verified Badges Only Toggle & Clear */}
                      <div className="flex flex-col justify-end gap-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer p-2 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100">
                          <input
                            type="checkbox"
                            checked={onlyVerifiedCredentials}
                            onChange={(e) => setOnlyVerifiedCredentials(e.target.checked)}
                            className="accent-emerald-600 w-4 h-4 rounded"
                          />
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          <span>Verified Credentials Only</span>
                        </label>
                      </div>

                    </div>
                  )}

                  {/* Active Filter Tags Summary */}
                  {activeFiltersCount > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                      <span className="text-slate-400 text-[11px] font-bold">Active Filters:</span>
                      
                      {teacherSearchQuery && (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1">
                          Search: "{teacherSearchQuery}"
                          <button onClick={() => setTeacherSearchQuery('')} className="hover:text-emerald-950 font-black">×</button>
                        </span>
                      )}

                      {selectedLanguageFilter !== 'All' && (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold flex items-center gap-1">
                          Language: {selectedLanguageFilter}
                          <button onClick={() => setSelectedLanguageFilter('All')} className="hover:text-slate-950 font-black">×</button>
                        </span>
                      )}

                      {selectedSpecialtyFilter !== 'All' && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1">
                          Specialty: {selectedSpecialtyFilter}
                          <button onClick={() => setSelectedSpecialtyFilter('All')} className="hover:text-amber-950 font-black">×</button>
                        </span>
                      )}

                      {selectedRateFilter !== 'ALL' && (
                        <span className="px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-800 border border-cyan-200 text-xs font-bold flex items-center gap-1">
                          Budget: {selectedRateFilter === 'UNDER_15' ? '< $15' : selectedRateFilter === 'UNDER_25' ? '< $25' : '> $25'}
                          <button onClick={() => setSelectedRateFilter('ALL')} className="hover:text-cyan-950 font-black">×</button>
                        </span>
                      )}

                      {onlyVerifiedCredentials && (
                        <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 text-xs font-bold flex items-center gap-1">
                          Verified Only
                          <button onClick={() => setOnlyVerifiedCredentials(false)} className="hover:text-purple-950 font-black">×</button>
                        </span>
                      )}

                      <button
                        onClick={resetAllTeacherFilters}
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 underline ml-auto cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  )}

                </div>

                {/* Teacher Directory Section Title */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center gap-2">
                      <span>Available Language Instructors</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-black">
                        {filteredTeachers.length} of {allTeachers.length}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Book direct 1-on-1 WhatsApp voice coaching or pay seamlessly via EABAY Digital Wallet escrow
                    </p>
                  </div>
                </div>

                {/* EMPTY STATE: When No Teachers Match Search/Filter */}
                {filteredTeachers.length === 0 && (
                  <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-4 shadow-sm animate-in fade-in">
                    <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                      <Languages className="w-8 h-8" />
                    </div>
                    <div className="max-w-md mx-auto space-y-1.5">
                      <h4 className="text-base font-black text-slate-900">
                        No teachers found matching your language filter
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        We couldn't find any instructors teaching <strong className="text-slate-800">"{teacherSearchQuery || selectedLanguageFilter}"</strong> with your current filter criteria.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        onClick={resetAllTeacherFilters}
                        className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
                      >
                        Clear Search & Reset Filters
                      </button>
                      <button
                        onClick={() => {
                          setSchoolSubTab('register');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-1.5"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>Register as a Teacher for this Language</span>
                      </button>
                    </div>
                  </div>
                )}

                  {/* TEACHER CARDS GRID */}
                {filteredTeachers.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredTeachers.map((t) => {
                      const teacherReviews = teacherReviewsList.filter(r => r.teacherId === t.id);
                      const liveReviewsCount = teacherReviews.length;
                      const liveAvgRating = liveReviewsCount > 0 
                        ? (teacherReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / liveReviewsCount).toFixed(1)
                        : (t.rating ? t.rating.toFixed(1) : '5.0');
                      const latestReview = teacherReviews[0];

                      return (
                      <div 
                        key={t.id} 
                        className={`p-5 rounded-3xl bg-white border transition-all shadow-sm space-y-4 relative overflow-hidden flex flex-col justify-between ${
                          t.isLiveFirestore ? 'border-emerald-500/40 hover:border-emerald-500' : 'border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div className="space-y-3.5">
                          {/* Top row: Avatar, Name, Title, and Rates */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={t.avatarUrl}
                                alt={t.name}
                                className="w-13 h-13 rounded-2xl object-cover border border-slate-100 shrink-0 bg-emerald-50"
                              />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="font-black text-slate-900 text-sm">{t.name}</h4>
                                  {t.isLiveFirestore ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                                      <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                                      Live Firestore Registrant
                                    </span>
                                  ) : (
                                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                  )}
                                </div>
                                <p className="text-xs text-slate-500">{t.title}</p>
                                <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 text-slate-400" />
                                  {t.location}
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-sm font-black text-slate-900 font-mono">${t.rateUSD}</span>
                              <span className="text-[10px] text-slate-400 block font-mono">/ hr (R{t.rateZAR})</span>
                            </div>
                          </div>

                          {/* Biography snippet */}
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {t.bio}
                          </p>

                          {/* Language Expertise Badges */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">
                              Language Expertise:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {t.languagesTaught.map((lang: string, i: number) => {
                                const isMatched = selectedLanguageFilter !== 'All' && 
                                  lang.toLowerCase().includes(selectedLanguageFilter.toLowerCase());
                                return (
                                  <span 
                                    key={i} 
                                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                                      isMatched
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                                    }`}
                                  >
                                    {lang}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          {/* Pedagogical Specialties */}
                          {t.specialties && t.specialties.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {t.specialties.slice(0, 3).map((spec: string, i: number) => (
                                <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                                  • {spec}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Footer: Credentials, Ratings & Action CTAs */}
                        <div className="pt-3 border-t border-slate-100 space-y-2.5">
                          {/* Live student review snippet if present */}
                          {latestReview && (
                            <div 
                              onClick={() => setSelectedTeacherForReviews(t)}
                              className="p-2.5 rounded-xl bg-emerald-50/60 hover:bg-emerald-100/70 border border-emerald-100 text-slate-700 transition-colors cursor-pointer group"
                              title="Click to view all student reviews"
                            >
                              <div className="flex items-center justify-between text-[10px] mb-0.5">
                                <span className="font-bold text-emerald-900 flex items-center gap-1">
                                  <MessageSquare className="w-2.5 h-2.5 text-emerald-600" />
                                  "{latestReview.studentName}":
                                </span>
                                <span className="text-amber-500 font-bold">★ {latestReview.rating}</span>
                              </div>
                              <p className="text-[11px] text-slate-600 line-clamp-1 italic">
                                "{latestReview.comment}"
                              </p>
                            </div>
                          )}

                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 text-[11px] flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-cyan-600" />
                              <span className="truncate max-w-[120px]">{t.credentialFileName}</span>
                            </span>

                            <button
                              onClick={() => setSelectedTeacherForReviews(t)}
                              className="text-[11px] text-slate-700 hover:text-emerald-700 font-bold flex items-center gap-1 group transition-colors cursor-pointer"
                              title="View teacher reviews or submit a rating"
                            >
                              <span className="text-amber-500">★</span>
                              <strong className="text-slate-900">{liveAvgRating}</strong>
                              <span className="text-slate-400 group-hover:underline">
                                ({liveReviewsCount > 0 ? `${liveReviewsCount} ${liveReviewsCount === 1 ? 'review' : 'reviews'}` : `${t.lessonsTaught} lessons`})
                              </span>
                              <span className="text-[10px] text-emerald-600 ml-0.5 underline">Reviews</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <button
                              onClick={() => {
                                const msg = encodeURIComponent(
                                  `Hello ${t.name}! 🎓\nI found your teacher profile on the EABAY Digital Wallet Language School.\nI would like to inquire about language lessons in ${t.nativeLanguage || t.languagesTaught[0]}.`
                                );
                                window.open(`https://wa.me/${t.whatsapp.replace(/\+/g, '')}?text=${msg}`, '_blank');
                              }}
                              className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 transition-all shadow-xs cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </button>

                            <button
                              onClick={() => setSelectedTeacherForReviews(t)}
                              className="py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 font-black text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                              title="View or post reviews"
                            >
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span>Reviews</span>
                            </button>

                            <button
                              onClick={() => setSelectedTeacherForBooking(t)}
                              className="py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <Lock className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Book</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                    })}
                  </div>
                )}

                {firestoreTeachers.length >= teacherLimit && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setTeacherLimit((prev) => prev + 20)}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Load More Tutors
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* SUB-TAB 3: PAN-AFRICAN LANGUAGE COURSES */}
            {schoolSubTab === 'courses' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {LANGUAGE_COURSES.map((course) => (
                  <div key={course.id} className="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{course.flag}</span>
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold font-mono">
                        {course.speakerCount}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-slate-900 text-base flex items-center justify-between">
                        <span>{course.name}</span>
                        <span className="text-sm font-normal text-emerald-600 font-serif">{course.nativeScript}</span>
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{course.country}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Greeting & Cultural Meaning</span>
                      <p className="text-xs font-bold text-slate-800">"{course.greeting}"</p>
                      <p className="text-[11px] text-slate-500">→ {course.meaning}</p>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Curriculum Highlights</span>
                      <div className="flex flex-wrap gap-1">
                        {course.popularTopics.map((topic, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-medium">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedLanguageFilter(course.name.split(' ')[0]);
                        setSchoolSubTab('browse');
                      }}
                      className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Find {course.name} Tutors</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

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

      {/* Lesson Booking Modal via Digital Wallet */}
      {selectedTeacherForBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">
                  Digital Wallet Escrow Checkout
                </span>
                <h4 className="font-black text-slate-900 text-lg">
                  Book Lesson with {selectedTeacherForBooking.fullName || selectedTeacherForBooking.name}
                </h4>
              </div>
              <button 
                onClick={() => setSelectedTeacherForBooking(null)} 
                className="text-slate-400 hover:text-slate-600 font-black p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Instructor:</span>
                <span className="font-bold text-slate-800">{selectedTeacherForBooking.fullName || selectedTeacherForBooking.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Languages Taught:</span>
                <span className="font-bold text-emerald-600">
                  {Array.isArray(selectedTeacherForBooking.languagesTaught) 
                    ? selectedTeacherForBooking.languagesTaught.join(', ')
                    : selectedTeacherForBooking.nativeLanguage || 'African Languages'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hourly Rate:</span>
                <span className="font-bold text-slate-900 font-mono">
                  ${selectedTeacherForBooking.rateUSD || 18} USD / R{selectedTeacherForBooking.rateZAR || 320} ZAR
                </span>
              </div>
            </div>

            {/* Hours selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-700 block">Select Lesson Package</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { hours: '1', label: '1 Hour', sub: 'Single Trial' },
                  { hours: '2', label: '2 Hours', sub: 'Standard Session' },
                  { hours: '5', label: '5 Hours', sub: 'Fluency Pack' }
                ].map((pkg) => (
                  <button
                    type="button"
                    key={pkg.hours}
                    onClick={() => setLessonBookingHours(pkg.hours)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      lessonBookingHours === pkg.hours
                        ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <span className="font-black text-sm block">{pkg.label}</span>
                    <span className="text-[10px] text-slate-400">{pkg.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price calculation and Wallet balance preview */}
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/60 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-emerald-800 font-medium">Your EABAY Cash Balance:</span>
                <span className="font-black text-emerald-900 font-mono">{currencySymbol}{wallet.balance.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-black pt-2 border-t border-emerald-200/50">
                <span className="text-slate-900">Total Lesson Fee:</span>
                <span className="text-emerald-700 font-mono">
                  {currencySymbol === 'R'
                    ? `R${((selectedTeacherForBooking.rateZAR || 320) * parseInt(lessonBookingHours)).toFixed(2)}`
                    : `$${((selectedTeacherForBooking.rateUSD || 18) * parseInt(lessonBookingHours)).toFixed(2)}`
                  }
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTeacherForBooking(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isBookingProcessing}
                onClick={async () => {
                  setIsBookingProcessing(true);
                  try {
                    const hrs = parseInt(lessonBookingHours) || 1;
                    const amount = currencySymbol === 'R'
                      ? (selectedTeacherForBooking.rateZAR || 320) * hrs
                      : (selectedTeacherForBooking.rateUSD || 18) * hrs;

                    if (wallet.balance < amount) {
                      setFeedbackMsg({
                        type: 'error',
                        text: `Insufficient wallet balance. Please top up your EABAY Cash balance first.`
                      });
                      setSelectedTeacherForBooking(null);
                      setShowTopUpModal(true);
                      return;
                    }

                    const chargeResult = walletService.charge({
                      userId,
                      amount,
                      description: `Escrow Lesson (${hrs}hr) with ${selectedTeacherForBooking.fullName || selectedTeacherForBooking.name}`,
                      orderId: `LESSON-${Date.now()}`
                    });

                    if (chargeResult.success) {
                      refreshWallet();
                      setFeedbackMsg({
                        type: 'success',
                        text: `Lesson booked! Paid ${currencySymbol}${amount.toFixed(2)} with Digital Wallet escrow.`
                      });

                      // Launch WhatsApp to connect directly with the teacher
                      const teacherWhatsApp = (selectedTeacherForBooking.whatsapp || '').replace(/\+/g, '');
                      const msg = encodeURIComponent(
                        `Hello ${selectedTeacherForBooking.fullName || selectedTeacherForBooking.name}! 🎓\n\nI have successfully booked and paid for a ${hrs}-hour language lesson with you on the EABAY Digital Wallet School!\n• Student: ${user?.displayName || 'Student'}\n• Escrow Payment: CONFIRMED (${currencySymbol}${amount.toFixed(2)})\n\nLooking forward to scheduling our session!`
                      );
                      if (teacherWhatsApp) {
                        window.open(`https://wa.me/${teacherWhatsApp}?text=${msg}`, '_blank');
                      }
                      setSelectedTeacherForBooking(null);
                    } else {
                      setFeedbackMsg({
                        type: 'error',
                        text: chargeResult.error || 'Failed to process wallet payment.'
                      });
                    }
                  } finally {
                    setIsBookingProcessing(false);
                    setTimeout(() => setFeedbackMsg(null), 5000);
                  }
                }}
                className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Confirm Escrow Booking</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TEACHER REVIEWS & RATINGS MODAL */}
      <TeacherReviewsModal
        isOpen={Boolean(selectedTeacherForReviews)}
        onClose={() => setSelectedTeacherForReviews(null)}
        teacher={selectedTeacherForReviews}
      />

    </div>
  );
};
