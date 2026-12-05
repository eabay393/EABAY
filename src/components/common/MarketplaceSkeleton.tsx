import React from 'react';

/**
 * Reusable shimmer pulse skeleton component for marketplace elements.
 * Improves perceived loading performance during data fetching and search filtering.
 */

export const SkeletonBox: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 animate-pulse rounded-xl ${className}`} />
);

export const RestaurantCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-xs flex flex-col animate-pulse">
    {/* Cover image shimmer */}
    <div className="relative h-44 bg-slate-200">
      <div className="absolute top-3 left-3 w-16 h-5 rounded-lg bg-slate-300" />
      <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-300" />
    </div>
    {/* Body shimmer */}
    <div className="p-4 flex flex-col flex-1 justify-between gap-3">
      <div className="space-y-2">
        <div className="h-5 bg-slate-200 rounded-md w-3/4" />
        <div className="flex items-center gap-2">
          <div className="h-3.5 bg-slate-200 rounded w-12" />
          <div className="h-3.5 bg-slate-200 rounded w-16" />
        </div>
      </div>
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <div className="h-3 bg-slate-200 rounded w-16" />
        <div className="h-3 bg-slate-200 rounded w-20" />
      </div>
    </div>
  </div>
);

export const ProductCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-xs animate-pulse flex flex-col justify-between">
    <div className="w-full h-36 bg-slate-200 rounded-xl mb-3" />
    <div className="space-y-2">
      <div className="h-3 bg-slate-200 rounded w-1/3" />
      <div className="h-4 bg-slate-200 rounded w-4/5" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-4 bg-slate-200 rounded w-14" />
        <div className="h-7 w-7 bg-slate-200 rounded-lg" />
      </div>
    </div>
  </div>
);

export const CategoryGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4 animate-pulse">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl border border-slate-100 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-slate-200" />
        <div className="h-3 bg-slate-200 rounded w-12" />
      </div>
    ))}
  </div>
);

export const HeroBannerSkeleton: React.FC = () => (
  <div className="w-full h-72 sm:h-96 rounded-3xl bg-slate-900/90 border border-slate-800 p-8 flex flex-col justify-between animate-pulse">
    <div className="flex items-center gap-3">
      <div className="w-28 h-6 bg-slate-800 rounded-full" />
      <div className="w-20 h-6 bg-slate-800 rounded-full" />
    </div>
    <div className="space-y-3 max-w-xl">
      <div className="h-10 bg-slate-800 rounded-xl w-4/5" />
      <div className="h-4 bg-slate-800 rounded w-3/4" />
      <div className="h-4 bg-slate-800 rounded w-1/2" />
    </div>
    <div className="flex gap-3">
      <div className="w-32 h-11 bg-slate-800 rounded-2xl" />
      <div className="w-28 h-11 bg-slate-800 rounded-2xl" />
    </div>
  </div>
);

export const SearchResultSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between gap-4 animate-pulse">
    <div className="flex items-center gap-3.5 flex-1 min-w-0">
      <div className="w-16 h-16 rounded-xl bg-slate-200 shrink-0" />
      <div className="space-y-2 flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div className="h-3 bg-slate-200 rounded w-14" />
          <div className="h-3 bg-slate-200 rounded w-12" />
        </div>
        <div className="h-4 bg-slate-200 rounded w-3/5" />
        <div className="h-3 bg-slate-200 rounded w-2/5" />
      </div>
    </div>
    <div className="h-8 w-20 bg-slate-200 rounded-xl shrink-0" />
  </div>
);

export const SearchGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
    {Array.from({ length: count }).map((_, i) => (
      <SearchResultSkeleton key={i} />
    ))}
  </div>
);
