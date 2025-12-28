
import React from 'react';
import { Token, ColumnProps } from '../types';
import { TokenRow } from './TokenRow';
import { TokenRowSkeleton } from './UI/Skeleton';

interface ExtendedColumnProps extends ColumnProps {
  onTokenClick: (token: Token) => void;
}

export const PulseColumn: React.FC<ExtendedColumnProps> = ({ title, tokens, loading, status, onTokenClick }) => {
  return (
    <div className="flex flex-col h-full border-r border-border md:min-w-[320px] last:border-r-0">
      {/* Column Header */}
      <div className="shrink-0 z-20 bg-background/80 backdrop-blur-md p-3 md:p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-[10px] md:text-xs font-black uppercase tracking-widest text-muted">{title}</h2>
          <span className="text-[9px] bg-surface-light px-1.5 py-0.5 rounded text-muted font-mono font-bold">
            {tokens.length}
          </span>
        </div>
        <div className="flex gap-2">
          <button className="p-1 hover:bg-surface-light rounded transition-colors text-muted">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => <TokenRowSkeleton key={i} />)
        ) : (
          <div className="divide-y divide-border pb-20 md:pb-4">
            {tokens.map((token) => (
              <TokenRow key={token.id} token={token} onClick={onTokenClick} />
            ))}
            {tokens.length === 0 && (
              <div className="flex flex-col items-center justify-center p-12 text-center opacity-40">
                <div className="text-2xl mb-2">🔍</div>
                <div className="text-[10px] font-black uppercase tracking-widest">No pulse found</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
