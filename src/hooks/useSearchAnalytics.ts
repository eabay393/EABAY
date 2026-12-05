import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

export interface SearchTermAnalytics {
  term: string;
  count: number;
  lastSearchedAt: number;
  category?: string;
  clicksCount?: number;
}

export interface SearchEventMetadata {
  vertical?: string;
  resultCount?: number;
}

const STORAGE_KEY = 'eabay_marketplace_search_analytics_v1';

// Seeded initial frequent marketplace searches to bootstrap discovery immediately
const SEED_DISCOVERY_TERMS: SearchTermAnalytics[] = [
  { term: 'Ethiopian Injera', count: 48, lastSearchedAt: Date.now() - 3600000 * 2, category: 'food', clicksCount: 39 },
  { term: 'Yirgacheffe Coffee', count: 42, lastSearchedAt: Date.now() - 3600000 * 4, category: 'food', clicksCount: 35 },
  { term: 'Fresh Shisanyama', count: 36, lastSearchedAt: Date.now() - 3600000 * 6, category: 'food', clicksCount: 28 },
  { term: 'Suya Spices & Beef', count: 29, lastSearchedAt: Date.now() - 3600000 * 10, category: 'food', clicksCount: 22 },
  { term: 'Smartphone Accessories', count: 24, lastSearchedAt: Date.now() - 3600000 * 12, category: 'shops', clicksCount: 19 },
  { term: 'Organic Teff Flour', count: 21, lastSearchedAt: Date.now() - 3600000 * 18, category: 'groceries', clicksCount: 17 },
  { term: 'Boutique Hotel Sandton', count: 18, lastSearchedAt: Date.now() - 3600000 * 24, category: 'hotels', clicksCount: 14 },
  { term: 'Courier Express Delivery', count: 16, lastSearchedAt: Date.now() - 3600000 * 30, category: 'services', clicksCount: 12 },
  { term: 'Commercial Banner Printing', count: 12, lastSearchedAt: Date.now() - 3600000 * 36, category: 'printing', clicksCount: 9 },
  { term: 'Delivery Rider Jobs', count: 11, lastSearchedAt: Date.now() - 3600000 * 48, category: 'jobs', clicksCount: 8 }
];

function loadStoredAnalytics(): SearchTermAnalytics[] {
  if (typeof window === 'undefined') return SEED_DISCOVERY_TERMS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DISCOVERY_TERMS));
      return SEED_DISCOVERY_TERMS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return SEED_DISCOVERY_TERMS;
  } catch (err) {
    console.warn('Failed to load search analytics from localStorage', err);
    return SEED_DISCOVERY_TERMS;
  }
}

function saveStoredAnalytics(data: SearchTermAnalytics[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Failed to save search analytics to localStorage', err);
  }
}

/**
 * useSearchAnalytics
 * 
 * Tracks the most frequent search terms in the marketplace to improve product discovery for users.
 * Provides live rankings of top terms, category-specific popular searches, recent query tracking,
 * and discovery recommendations.
 */
export function useSearchAnalytics() {
  const [analytics, setAnalytics] = useState<SearchTermAnalytics[]>(() => loadStoredAnalytics());
  const lastRecordedRef = useRef<{ term: string; time: number }>({ term: '', time: 0 });

  // Sync state if storage changes across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setAnalytics(parsed);
          }
        } catch {
          // ignore parsing error
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  /**
   * Records a search term, incrementing its frequency count and updating timestamp.
   * Debounces identical repeated queries within 2 seconds.
   */
  const recordSearch = useCallback((term: string, metadata?: SearchEventMetadata) => {
    const cleanTerm = term.trim();
    if (cleanTerm.length < 2) return; // ignore 1-letter noise

    const now = Date.now();
    const normalizedKey = cleanTerm.toLowerCase();

    // Prevent immediate repeated logging of the same keystroke within 2 seconds
    if (
      lastRecordedRef.current.term.toLowerCase() === normalizedKey &&
      now - lastRecordedRef.current.time < 2000
    ) {
      return;
    }
    lastRecordedRef.current = { term: cleanTerm, time: now };

    setAnalytics((prev) => {
      const existingIdx = prev.findIndex(item => item.term.toLowerCase() === normalizedKey);
      let updated: SearchTermAnalytics[];

      if (existingIdx >= 0) {
        const item = prev[existingIdx];
        const updatedItem: SearchTermAnalytics = {
          ...item,
          // Preserve proper casing of latest search
          term: cleanTerm,
          count: item.count + 1,
          lastSearchedAt: now,
          category: metadata?.vertical && metadata.vertical !== 'all' ? metadata.vertical : item.category
        };
        updated = [...prev];
        updated[existingIdx] = updatedItem;
      } else {
        const newItem: SearchTermAnalytics = {
          term: cleanTerm,
          count: 1,
          lastSearchedAt: now,
          category: metadata?.vertical && metadata.vertical !== 'all' ? metadata.vertical : undefined,
          clicksCount: 0
        };
        updated = [newItem, ...prev];
      }

      // Keep top 60 terms max to prevent uncontrolled storage growth
      updated.sort((a, b) => b.count - a.count || b.lastSearchedAt - a.lastSearchedAt);
      const capped = updated.slice(0, 60);
      saveStoredAnalytics(capped);
      return capped;
    });
  }, []);

  /**
   * Records a click on a search result to enhance discovery weight and track click-through.
   */
  const recordSearchClick = useCallback((term: string, resultId: string, resultTitle?: string) => {
    const normalizedKey = term.trim().toLowerCase();
    if (!normalizedKey) return;

    setAnalytics((prev) => {
      const existingIdx = prev.findIndex(item => item.term.toLowerCase() === normalizedKey);
      if (existingIdx >= 0) {
        const item = prev[existingIdx];
        const updated = [...prev];
        updated[existingIdx] = {
          ...item,
          clicksCount: (item.clicksCount || 0) + 1
        };
        saveStoredAnalytics(updated);
        return updated;
      }
      return prev;
    });
  }, []);

  /**
   * Ranked list of most frequent search terms in the marketplace.
   */
  const frequentSearches = useMemo(() => {
    return [...analytics].sort((a, b) => b.count - a.count || b.lastSearchedAt - a.lastSearchedAt);
  }, [analytics]);

  /**
   * Trending searches: Terms with high frequency and recent activity (last 7 days).
   */
  const trendingSearches = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return [...analytics]
      .filter(item => item.lastSearchedAt >= sevenDaysAgo || item.count >= 20)
      .sort((a, b) => b.count * 1.5 + (b.clicksCount || 0) - (a.count * 1.5 + (a.clicksCount || 0)))
      .slice(0, 8)
      .map(item => item.term);
  }, [analytics]);

  /**
   * Returns top N frequent search terms optionally filtered by category.
   */
  const getTopTerms = useCallback((limit = 6, category?: string): SearchTermAnalytics[] => {
    let filtered = analytics;
    if (category && category !== 'all') {
      filtered = filtered.filter(item => !item.category || item.category === category);
    }
    return [...filtered]
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }, [analytics]);

  /**
   * Search suggestions auto-complete matching a user prefix query, ranked by search popularity.
   */
  const getSuggestionsForPrefix = useCallback((prefix: string, limit = 5): string[] => {
    const q = prefix.trim().toLowerCase();
    if (!q) return [];
    return analytics
      .filter(item => item.term.toLowerCase().includes(q))
      .sort((a, b) => {
        // Exact prefix match ranks highest
        const aStarts = itemStarts(a.term, q);
        const bStarts = itemStarts(b.term, q);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return b.count - a.count;
      })
      .slice(0, limit)
      .map(item => item.term);
  }, [analytics]);

  /**
   * Removes a single term from history/analytics.
   */
  const removeSearchTerm = useCallback((term: string) => {
    setAnalytics(prev => {
      const updated = prev.filter(item => item.term.toLowerCase() !== term.toLowerCase());
      saveStoredAnalytics(updated);
      return updated;
    });
  }, []);

  /**
   * Resets all analytics back to initial baseline discovery terms.
   */
  const clearAnalytics = useCallback(() => {
    setAnalytics(SEED_DISCOVERY_TERMS);
    saveStoredAnalytics(SEED_DISCOVERY_TERMS);
  }, []);

  return {
    analytics,
    frequentSearches,
    trendingSearches,
    recordSearch,
    recordSearchClick,
    getTopTerms,
    getSuggestionsForPrefix,
    removeSearchTerm,
    clearAnalytics
  };
}

function itemStarts(term: string, prefix: string): boolean {
  return term.toLowerCase().startsWith(prefix);
}
