import { WalletAccount, WalletTransaction, WalletTxType } from '../../types';

const STORAGE_KEY = 'eabay_customer_wallet_v1';

const INITIAL_WALLET: WalletAccount = {
  userId: 'current-user',
  balance: 245.50,
  currency: 'USD',
  loyaltyPoints: 340,
  pointsValueCash: 17.00,
  tier: 'SILVER',
  transactions: [
    {
      id: 'tx-1',
      userId: 'current-user',
      type: 'TOP_UP',
      amount: 150.00,
      currency: 'USD',
      description: 'Wallet top-up via Visa Card •••• 4242',
      referenceId: 'TOP-8921',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      status: 'COMPLETED'
    },
    {
      id: 'tx-2',
      userId: 'current-user',
      type: 'ORDER_PAYMENT',
      amount: -34.50,
      currency: 'USD',
      description: 'Payment for order #ORD-2026-9812 (Mama Put Kitchen)',
      referenceId: 'ORD-2026-9812',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
      status: 'COMPLETED'
    },
    {
      id: 'tx-3',
      userId: 'current-user',
      type: 'CASHBACK',
      amount: 5.00,
      currency: 'USD',
      description: 'EABAY Weekend Dining 5% Cashback Reward',
      referenceId: 'CB-309',
      createdAt: Date.now() - 1000 * 60 * 60 * 18,
      status: 'COMPLETED'
    },
    {
      id: 'tx-4',
      userId: 'current-user',
      type: 'TOP_UP',
      amount: 125.00,
      currency: 'USD',
      description: 'Direct Instant Bank Deposit Top-up',
      referenceId: 'TOP-9912',
      createdAt: Date.now() - 1000 * 60 * 60 * 5,
      status: 'COMPLETED'
    }
  ]
};

class WalletService {
  private wallet: WalletAccount;

  constructor() {
    this.wallet = this.load();
  }

  private load(): WalletAccount {
    if (typeof window === 'undefined') return { ...INITIAL_WALLET };
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      this.save(INITIAL_WALLET);
      return { ...INITIAL_WALLET };
    } catch {
      return { ...INITIAL_WALLET };
    }
  }

  private save(data: WalletAccount) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.wallet = data;
    } catch {
      // Ignore write errors
    }
  }

  public getWallet(userId: string = 'current-user'): WalletAccount {
    return { ...this.wallet };
  }

  public topUp(params: {
    userId: string;
    amount: number;
    method: string;
    currency?: string;
  }): WalletTransaction {
    if (params.amount <= 0) throw new Error('Top-up amount must be greater than zero');

    const tx: WalletTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: params.userId,
      type: 'TOP_UP',
      amount: params.amount,
      currency: params.currency || this.wallet.currency,
      description: `Wallet top-up via ${params.method}`,
      referenceId: `TOP-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: Date.now(),
      status: 'COMPLETED'
    };

    const newBalance = this.wallet.balance + params.amount;
    const updated: WalletAccount = {
      ...this.wallet,
      balance: Math.round(newBalance * 100) / 100,
      transactions: [tx, ...this.wallet.transactions]
    };

    this.save(updated);
    return tx;
  }

  public charge(params: {
    userId: string;
    amount: number;
    description: string;
    orderId?: string;
  }): { success: boolean; error?: string } {
    if (this.wallet.balance < params.amount) {
      return { success: false, error: 'Insufficient EABAY wallet balance' };
    }

    const tx: WalletTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: params.userId,
      type: 'ORDER_PAYMENT',
      amount: -Math.abs(params.amount),
      currency: this.wallet.currency,
      description: params.description,
      referenceId: params.orderId || `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: Date.now(),
      status: 'COMPLETED'
    };

    // Award loyalty points: 1 pt per $1
    const earnedPoints = Math.floor(params.amount);
    const newPoints = this.wallet.loyaltyPoints + earnedPoints;

    const newBalance = this.wallet.balance - Math.abs(params.amount);
    const updated: WalletAccount = {
      ...this.wallet,
      balance: Math.round(newBalance * 100) / 100,
      loyaltyPoints: newPoints,
      pointsValueCash: Math.round((newPoints * 0.05) * 100) / 100,
      transactions: [tx, ...this.wallet.transactions]
    };

    this.save(updated);
    return { success: true };
  }

  public refund(params: {
    userId: string;
    amount: number;
    reason: string;
    orderId?: string;
  }): WalletTransaction {
    const tx: WalletTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: params.userId,
      type: 'REFUND',
      amount: Math.abs(params.amount),
      currency: this.wallet.currency,
      description: `Refund credited: ${params.reason}`,
      referenceId: params.orderId || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: Date.now(),
      status: 'COMPLETED'
    };

    const newBalance = this.wallet.balance + Math.abs(params.amount);
    const updated: WalletAccount = {
      ...this.wallet,
      balance: Math.round(newBalance * 100) / 100,
      transactions: [tx, ...this.wallet.transactions]
    };

    this.save(updated);
    return tx;
  }

  public redeemPoints(params: {
    userId: string;
    pointsToRedeem: number;
  }): { success: boolean; cashAdded: number; error?: string } {
    if (this.wallet.loyaltyPoints < params.pointsToRedeem) {
      return { success: false, cashAdded: 0, error: 'Insufficient loyalty points' };
    }

    const cashValue = Math.round((params.pointsToRedeem * 0.05) * 100) / 100;
    const tx: WalletTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: params.userId,
      type: 'LOYALTY_REDEMPTION',
      amount: cashValue,
      currency: this.wallet.currency,
      description: `Redeemed ${params.pointsToRedeem} Loyalty Points for store cash credit`,
      referenceId: `PTS-${Date.now().toString().slice(-5)}`,
      createdAt: Date.now(),
      status: 'COMPLETED'
    };

    const newPoints = this.wallet.loyaltyPoints - params.pointsToRedeem;
    const newBalance = this.wallet.balance + cashValue;

    const updated: WalletAccount = {
      ...this.wallet,
      balance: Math.round(newBalance * 100) / 100,
      loyaltyPoints: newPoints,
      pointsValueCash: Math.round((newPoints * 0.05) * 100) / 100,
      transactions: [tx, ...this.wallet.transactions]
    };

    this.save(updated);
    return { success: true, cashAdded: cashValue };
  }
}

export const walletService = new WalletService();
