import * as React from "react";

export default function GroundsStatsLoading() {
  return (
    <div className="min-h-screen pb-16">
      {/* PageHero Skeleton */}
      <div className="h-[230px] bg-surface-2 animate-pulse border-b border-border flex items-end">
        <div className="max-w-[1160px] mx-auto px-6 pb-6 w-full space-y-2">
          <div className="h-4 w-36 bg-surface rounded" />
          <div className="h-9 w-64 bg-surface rounded-md" />
          <div className="h-4 w-96 max-w-full bg-surface rounded" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 space-y-6 animate-pulse">
        <div className="flex gap-2 overflow-hidden pb-4 border-b border-border">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-36 bg-surface-2 rounded-xl shrink-0" />
          ))}
        </div>

        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="h-11 bg-surface-2/70 border-b border-border" />
          <div className="divide-y divide-border/70">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-surface-2" />
                  <div className="h-4 w-44 bg-surface-2 rounded" />
                </div>
                <div className="h-6 w-10 bg-surface-2 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
