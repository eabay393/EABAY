import { AdCampaign, AdPlacement, AdStatus } from '../../types';

const STORAGE_KEY = 'eabay_ad_campaigns_v1';

const INITIAL_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'camp-1',
    merchantId: 'rest-1',
    merchantName: 'Mama Put Kitchen',
    merchantType: 'RESTAURANT',
    title: 'Top Rated Authentic Nigerian Jollof',
    tagline: 'Order today and get free plantains with every combo!',
    targetPlacement: 'HOME_BANNER',
    dailyBudget: 25.00,
    totalBudget: 150.00,
    spendToDate: 48.50,
    costPerClick: 0.35,
    impressions: 4320,
    clicks: 138,
    startDate: Date.now() - 1000 * 60 * 60 * 24 * 4,
    endDate: Date.now() + 1000 * 60 * 60 * 24 * 10,
    status: 'ACTIVE',
    bannerUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800',
    targetUrl: '/food'
  },
  {
    id: 'camp-2',
    merchantId: 'rest-1',
    merchantName: 'Mama Put Kitchen',
    merchantType: 'RESTAURANT',
    title: 'Sponsored Search: Best African Cuisine',
    tagline: 'Featured #1 in African Dining Category',
    targetPlacement: 'SEARCH_TOP',
    dailyBudget: 15.00,
    totalBudget: 100.00,
    spendToDate: 31.20,
    costPerClick: 0.25,
    impressions: 2890,
    clicks: 124,
    startDate: Date.now() - 1000 * 60 * 60 * 24 * 3,
    endDate: Date.now() + 1000 * 60 * 60 * 24 * 7,
    status: 'ACTIVE'
  }
];

class AdService {
  private campaigns: AdCampaign[] = [];

  constructor() {
    this.campaigns = this.load();
  }

  private load(): AdCampaign[] {
    if (typeof window === 'undefined') return [...INITIAL_CAMPAIGNS];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      this.save(INITIAL_CAMPAIGNS);
      return [...INITIAL_CAMPAIGNS];
    } catch {
      return [...INITIAL_CAMPAIGNS];
    }
  }

  private save(data: AdCampaign[]) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.campaigns = data;
    } catch {
      // Ignore write errors
    }
  }

  public getCampaignsForMerchant(merchantId: string): AdCampaign[] {
    return this.campaigns.filter(c => c.merchantId === merchantId);
  }

  public getActiveCampaigns(placement?: AdPlacement): AdCampaign[] {
    return this.campaigns.filter(c => 
      c.status === 'ACTIVE' && (!placement || c.targetPlacement === placement)
    );
  }

  public createCampaign(params: {
    merchantId: string;
    merchantName: string;
    merchantType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE';
    title: string;
    tagline: string;
    targetPlacement: AdPlacement;
    dailyBudget: number;
    totalBudget: number;
    daysDuration: number;
    bannerUrl?: string;
  }): AdCampaign {
    const newCamp: AdCampaign = {
      id: `camp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      merchantId: params.merchantId,
      merchantName: params.merchantName,
      merchantType: params.merchantType,
      title: params.title,
      tagline: params.tagline,
      targetPlacement: params.targetPlacement,
      dailyBudget: params.dailyBudget,
      totalBudget: params.totalBudget,
      spendToDate: 0,
      costPerClick: 0.30,
      impressions: 0,
      clicks: 0,
      startDate: Date.now(),
      endDate: Date.now() + params.daysDuration * 24 * 60 * 60 * 1000,
      status: 'ACTIVE',
      bannerUrl: params.bannerUrl
    };

    const updated = [newCamp, ...this.campaigns];
    this.save(updated);
    return newCamp;
  }

  public toggleStatus(campaignId: string): AdStatus {
    const camp = this.campaigns.find(c => c.id === campaignId);
    if (!camp) return 'PAUSED';

    camp.status = camp.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    this.save([...this.campaigns]);
    return camp.status;
  }

  public recordClick(campaignId: string) {
    const camp = this.campaigns.find(c => c.id === campaignId);
    if (!camp) return;

    camp.clicks += 1;
    camp.spendToDate = Math.min(camp.totalBudget, camp.spendToDate + camp.costPerClick);
    if (camp.spendToDate >= camp.totalBudget) {
      camp.status = 'EXHAUSTED';
    }
    this.save([...this.campaigns]);
  }

  public recordImpression(campaignId: string) {
    const camp = this.campaigns.find(c => c.id === campaignId);
    if (!camp) return;

    camp.impressions += 1;
    this.save([...this.campaigns]);
  }
}

export const adService = new AdService();
