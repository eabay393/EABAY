import { FavoriteItem, FavoriteTargetType } from '../../types';

export const INITIAL_FAVORITES: FavoriteItem[] = [
  {
    id: 'fav-demo-1',
    userId: 'cust-demo-1',
    targetType: 'RESTAURANT',
    targetId: 'rest-001',
    targetName: 'Addis Spice',
    targetSubtitle: 'Authentic Ethiopian • Injera & Wot',
    targetImage: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&auto=format&fit=crop&q=80',
    targetRating: 4.8,
    location: 'Bole, Addis Ababa, Ethiopia',
    createdAt: Date.now() - 86400000 * 5
  },
  {
    id: 'fav-demo-2',
    userId: 'cust-demo-1',
    targetType: 'PRODUCT',
    targetId: 'prod-001',
    targetName: 'Organic Sidama Coffee Beans (1kg)',
    targetSubtitle: 'Hand-picked Grade 1 Arabica',
    targetImage: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=200&auto=format&fit=crop&q=80',
    targetRating: 4.9,
    targetPrice: 380,
    currency: 'ETB',
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: 'fav-demo-3',
    userId: 'cust-demo-1',
    targetType: 'SHOP',
    targetId: 'shop-001',
    targetName: 'Bole Leather Crafts',
    targetSubtitle: 'Artisanal Handcrafted Leather',
    targetImage: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200&auto=format&fit=crop&q=80',
    targetRating: 4.9,
    location: 'Addis Ababa, Ethiopia',
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: 'fav-demo-4',
    userId: 'cust-demo-1',
    targetType: 'HOTEL',
    targetId: 'hotel-001',
    targetName: 'Skylight Luxury Grand Hotel',
    targetSubtitle: '5-Star Luxury Resort & Suites',
    targetImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200&auto=format&fit=crop&q=80',
    targetRating: 4.8,
    targetPrice: 2200,
    currency: 'ETB',
    location: 'Airport Road, Addis Ababa',
    createdAt: Date.now() - 86400000 * 2
  }
];

class FavoritesService {
  private favorites: FavoriteItem[] = [];
  private storageKey = 'eabay_favorites_store_v1';

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.favorites = JSON.parse(stored);
      } else {
        this.favorites = [...INITIAL_FAVORITES];
        this.saveState();
      }
    } catch {
      this.favorites = [...INITIAL_FAVORITES];
    }
  }

  private saveState() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.favorites));
    } catch {
      // Storage unavailable
    }
  }

  public isFavorite(userId: string, targetType: FavoriteTargetType, targetId: string): boolean {
    if (!userId) return false;
    return this.favorites.some(
      f => f.userId === userId && f.targetType === targetType && f.targetId === targetId
    );
  }

  public toggleFavorite(
    userId: string,
    item: {
      targetType: FavoriteTargetType;
      targetId: string;
      targetName: string;
      targetSubtitle?: string;
      targetImage?: string;
      targetRating?: number;
      targetPrice?: number;
      currency?: string;
      location?: string;
    }
  ): { isFav: boolean; count: number } {
    if (!userId) {
      return { isFav: false, count: 0 };
    }

    const index = this.favorites.findIndex(
      f => f.userId === userId && f.targetType === item.targetType && f.targetId === item.targetId
    );

    if (index >= 0) {
      // Remove
      this.favorites.splice(index, 1);
      this.saveState();
      return { 
        isFav: false, 
        count: this.favorites.filter(f => f.userId === userId).length 
      };
    } else {
      // Add ensuring no duplicate
      const newFav: FavoriteItem = {
        id: `fav-${userId}-${item.targetType}-${item.targetId}`,
        userId,
        targetType: item.targetType,
        targetId: item.targetId,
        targetName: item.targetName,
        targetSubtitle: item.targetSubtitle,
        targetImage: item.targetImage,
        targetRating: item.targetRating,
        targetPrice: item.targetPrice,
        currency: item.currency,
        location: item.location,
        createdAt: Date.now()
      };
      this.favorites.unshift(newFav);
      this.saveState();
      return { 
        isFav: true, 
        count: this.favorites.filter(f => f.userId === userId).length 
      };
    }
  }

  public removeFavorite(userId: string, favoriteId: string): void {
    this.favorites = this.favorites.filter(f => !(f.userId === userId && f.id === favoriteId));
    this.saveState();
  }

  public getFavoritesForUser(userId: string, categoryFilter?: FavoriteTargetType | 'ALL'): FavoriteItem[] {
    if (!userId) return [];
    return this.favorites.filter(f => {
      if (f.userId !== userId) return false;
      if (!categoryFilter || categoryFilter === 'ALL') return true;
      return f.targetType === categoryFilter;
    });
  }
}

export const favoritesService = new FavoritesService();
