import React, { useState } from 'react';
import { 
  Gift, Sparkles, X, Trophy, CheckCircle2, Award, 
  ArrowRight, ShieldCheck, Flame, Coins, Zap 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAppStore } from '../../store/useAppStore';
import { notificationService } from '../../lib/notifications/notificationService';
import { getAuthHeaders } from '../../lib/authHeaders';

interface Prize {
  id: string;
  title: string;
  type: string;
  value: number;
}

export const PaymentGiveawayModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  qualifyingOrderAmount?: number;
  paymentGateway?: string;
}> = ({ isOpen, onClose, qualifyingOrderAmount, paymentGateway }) => {
  const { user } = useAppStore();
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<Prize | null>(null);
  const [isClaimed, setIsClaimed] = useState(false);
  const [spinError, setSpinError] = useState<string | null>(null);

  const prizes: Prize[] = [
    { id: 'prize_free_delivery_month', title: '1 Month Free Delivery Pass', type: 'PASS', value: 150 },
    { id: 'prize_wallet_r100', title: 'R100 / 500 ETB Wallet Credit', type: 'CASH', value: 100 },
    { id: 'prize_food_discount_50', title: '50% OFF Next Restaurant Feast', type: 'DISCOUNT', value: 50 },
    { id: 'prize_wallet_r250', title: 'R250 / 1250 ETB Super App Cash', type: 'CASH', value: 250 },
    { id: 'prize_free_dessert', title: 'Free Authentic Dessert', type: 'GIFT', value: 45 },
    { id: 'prize_jackpot_r1000', title: '🏆 Grand Jackpot: R1,000 / 5,000 ETB', type: 'JACKPOT', value: 1000 }
  ];

  const handleSpin = async () => {
    if (isSpinning || wonPrize) return;
    setSpinError(null);
    if (!user) {
      setSpinError('Please sign in to spin the giveaway wheel.');
      return;
    }
    setIsSpinning(true);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/giveaway/spin', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderAmount: qualifyingOrderAmount || 100,
          paymentGateway: paymentGateway || 'Direct Transfer / COD'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.prize) {
        setIsSpinning(false);
        setSpinError(data?.error || 'Unable to verify your giveaway spin right now.');
        return;
      }

      const prize = data.prize as Prize;

      // Calculate rotation animation
      const prizeIndex = prizes.findIndex(p => p.id === prize.id);
      const segmentAngle = 360 / prizes.length;
      const targetAngle = 360 * 5 + (Math.max(0, prizeIndex) * segmentAngle) + (segmentAngle / 2);

      setRotation(targetAngle);

      setTimeout(() => {
        setIsSpinning(false);
        setWonPrize(prize);
        
        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        notificationService.createNotification({
          userId: user.uid,
          type: 'PAYMENT_VERIFIED',
          customTitle: '🎁 You Won a Giveaway Prize!',
          customMessage: `Congratulations! You unlocked: ${prize.title}`,
          relatedEntityType: 'PAYMENT',
          relatedEntityId: prize.id
        }).catch(() => {});
      }, 3500);

    } catch {
      setIsSpinning(false);
      setSpinError('Network error while checking giveaway spin eligibility.');
    }
  };

  const handleClaim = () => {
    setIsClaimed(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="w-full max-w-lg bg-gradient-to-b from-slate-900 to-[#0F172A] rounded-3xl overflow-hidden shadow-2xl border border-amber-500/30 text-white flex flex-col">
        
        {/* HEADER */}
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center shadow-lg font-black text-lg">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base text-amber-300">EABAY Payment Giveaway</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black border border-amber-400/30">
                  LIVE REWARDS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {paymentGateway ? `Unlocked with ${paymentGateway}` : 'Official Community Rewards Pool'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 flex flex-col items-center text-center space-y-6">
          {!wonPrize ? (
            <>
              <div>
                <h4 className="text-xl font-black text-white">Spin the Wheel & Win</h4>
                <p className="text-xs text-slate-300 mt-1 max-w-sm">
                  Every connected payment (FastPay, Paystack, Chapa, Google Pay, Pay Now, DLocal, Flutterwave) grants entry into our community jackpot!
                </p>
              </div>

              {/* WHEEL CONTAINER */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                {/* Pointer */}
                <div className="absolute -top-3 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[24px] border-t-amber-400 drop-shadow-md"></div>

                {/* Rotating Wheel */}
                <div 
                  className="w-full h-full rounded-full border-4 border-amber-400/60 shadow-2xl overflow-hidden relative transition-transform duration-[3500ms] cubic-bezier(0.15, 0.9, 0.2, 1)"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    background: 'conic-gradient(#059669 0deg 60deg, #D97706 60deg 120deg, #2563EB 120deg 180deg, #7C3AED 180deg 240deg, #DC2626 240deg 300deg, #EAB308 300deg 360deg)'
                  }}
                >
                  {/* Wheel center hub */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-slate-950 border-2 border-amber-400 flex items-center justify-center text-amber-300 font-black text-xs shadow-xl">
                      EABAY
                    </div>
                  </div>
                </div>
              </div>

              {spinError && (
                <div className="w-full max-w-xs px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
                  {spinError}
                </div>
              )}

              {/* SPIN BUTTON */}
              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className="w-full max-w-xs py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl transition-all cursor-pointer active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>{isSpinning ? 'Spinning...' : 'SPIN FOR REWARDS'}</span>
              </button>
            </>
          ) : (
            <div className="py-6 space-y-5 animate-in zoom-in-95">
              <div className="w-20 h-20 rounded-3xl bg-amber-400 text-slate-950 flex items-center justify-center mx-auto shadow-2xl text-4xl">
                🏆
              </div>

              <div>
                <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">You Just Won</span>
                <h3 className="text-2xl font-black text-white mt-1">{wonPrize.title}</h3>
                <p className="text-xs text-slate-300 mt-2 max-w-xs mx-auto">
                  Reward value: <strong className="text-amber-300">R {wonPrize.value} / {wonPrize.value * 5} ETB</strong>. Credited to your EABAY Wallet account!
                </p>
              </div>

              <button
                onClick={handleClaim}
                disabled={isClaimed}
                className="px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-2 mx-auto"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isClaimed ? 'Claimed to Wallet!' : 'CLAIM PRIZE NOW'}</span>
              </button>
            </div>
          )}

          {/* RECENT WINNERS BAR */}
          <div className="w-full pt-4 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 text-amber-300 font-bold">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Live Giveaway Winners:
            </span>
            <span className="truncate max-w-[200px] text-slate-300">
              Dawit T. won 5,000 ETB • Lerato M. won Free Delivery
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
