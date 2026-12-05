import { MembershipPlan, UserMembershipStatus, MerchantSubscriptionTier } from '../../types';

const STORAGE_KEY = 'eabay_membership_status_v1';

export const CONSUMER_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'pass-monthly',
    name: 'EABAY VIP Pass (Monthly)',
    billingCycle: 'MONTHLY',
    price: 9.99,
    currency: '$',
    perks: [
      'Unlimited $0 delivery fees on food & grocery orders over $15',
      'Priority rider dispatch during peak hours',
      '5% extra cashback on all ride & food orders',
      'Exclusive member-only discounts and chef secret menus',
      'Zero cancellation fees up to 5 min after placing'
    ],
    freeDeliveryThreshold: 15.00,
    cashbackMultiplier: 1.5,
    isPopular: false
  },
  {
    id: 'pass-annual',
    name: 'EABAY VIP Pass (Annual VIP)',
    billingCycle: 'ANNUAL',
    price: 89.99,
    currency: '$',
    perks: [
      'Save 25% compared to monthly plan billing',
      'Unlimited $0 delivery fees on food & grocery orders over $15',
      'Priority rider dispatch during peak hours',
      '5% extra cashback on all ride & food orders',
      'Free hotel room upgrades when available',
      'Direct line to dedicated VIP concierge assistance'
    ],
    freeDeliveryThreshold: 15.00,
    cashbackMultiplier: 2.0,
    isPopular: true
  }
];

export const MERCHANT_SUBSCRIPTION_TIERS: MerchantSubscriptionTier[] = [
  {
    id: 'tier-starter',
    name: 'Starter Merchant',
    monthlyFee: 0,
    currency: '$',
    commissionRate: 15,
    sponsoredCreditsIncluded: 0,
    features: [
      'Standard listing in Food & Marketplace directories',
      'Standard 15% platform commission per order',
      'Basic sales & analytics dashboard',
      'Weekly automated payouts'
    ]
  },
  {
    id: 'tier-growth',
    name: 'Growth Partner Pro',
    monthlyFee: 49.00,
    currency: '$',
    commissionRate: 10,
    sponsoredCreditsIncluded: 25.00,
    features: [
      'Reduced 10% platform commission on all orders',
      '$25 monthly sponsored ad placement credits',
      'Featured badge on store profile',
      'Direct WhatsApp order notifications & webhook integrations',
      'Daily instant payout option'
    ]
  },
  {
    id: 'tier-enterprise',
    name: 'Enterprise Brand Flagship',
    monthlyFee: 149.00,
    currency: '$',
    commissionRate: 7,
    sponsoredCreditsIncluded: 100.00,
    features: [
      'Lowest 7% platform commission tier',
      '$100 monthly sponsored ad placement credits',
      'Guaranteed top-3 search ranking in local zone',
      'Dedicated partner account executive',
      'Custom branded receipt printing and packaging'
    ]
  }
];

class MembershipService {
  private status: UserMembershipStatus;

  constructor() {
    this.status = this.load();
  }

  private load(): UserMembershipStatus {
    if (typeof window === 'undefined') {
      return {
        isActive: true,
        planId: 'pass-annual',
        planName: 'EABAY VIP Pass (Annual VIP)',
        validUntil: Date.now() + 1000 * 60 * 60 * 24 * 280,
        totalSavedToDate: 142.80,
        freeDeliveriesClaimed: 26,
        autoRenew: true
      };
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      const initial: UserMembershipStatus = {
        isActive: true,
        planId: 'pass-annual',
        planName: 'EABAY VIP Pass (Annual VIP)',
        validUntil: Date.now() + 1000 * 60 * 60 * 24 * 280,
        totalSavedToDate: 142.80,
        freeDeliveriesClaimed: 26,
        autoRenew: true
      };
      this.save(initial);
      return initial;
    } catch {
      return {
        isActive: false,
        totalSavedToDate: 0,
        freeDeliveriesClaimed: 0,
        autoRenew: false
      };
    }
  }

  private save(data: UserMembershipStatus) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.status = data;
    } catch {
      // Ignore
    }
  }

  public getStatus(): UserMembershipStatus {
    return { ...this.status };
  }

  public subscribe(planId: string): UserMembershipStatus {
    const plan = CONSUMER_MEMBERSHIP_PLANS.find(p => p.id === planId) || CONSUMER_MEMBERSHIP_PLANS[0];
    const updated: UserMembershipStatus = {
      isActive: true,
      planId: plan.id,
      planName: plan.name,
      validUntil: Date.now() + (plan.billingCycle === 'ANNUAL' ? 365 : 30) * 86400000,
      totalSavedToDate: this.status.totalSavedToDate,
      freeDeliveriesClaimed: this.status.freeDeliveriesClaimed,
      autoRenew: true
    };
    this.save(updated);
    return updated;
  }

  public cancel(): UserMembershipStatus {
    const updated: UserMembershipStatus = {
      ...this.status,
      autoRenew: false
    };
    this.save(updated);
    return updated;
  }
}

export const membershipService = new MembershipService();
