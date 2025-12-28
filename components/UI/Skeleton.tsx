
import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`animate-shimmer rounded bg-surface-light ${className}`} />
);

export const TokenRowSkeleton: React.FC = () => (
  <div className="flex items-center gap-3 p-3 border-b border-border">
    <Skeleton className="w-8 h-8 rounded-full" />
    <div className="flex-1 space-y-2">
      <Skeleton className="w-24 h-4" />
      <Skeleton className="w-16 h-3" />
    </div>
    <div className="space-y-2 text-right">
      <Skeleton className="w-16 h-4 ml-auto" />
      <Skeleton className="w-12 h-3 ml-auto" />
    </div>
  </div>
);
