
import React, { useEffect, useRef, useState, memo } from 'react';
import { Token, TokenStatus } from '../types';
import { Tooltip } from './UI/Tooltip';
import { ICONS } from '../constants';

interface TokenRowProps {
  token: Token;
  onClick: (token: Token) => void;
}

export const TokenRow: React.FC<TokenRowProps> = memo(({ token, onClick }) => {
  const prevPriceRef = useRef<number>(token.price);
  const [flashClass, setFlashClass] = useState<string>('');

  useEffect(() => {
    if (token.price > prevPriceRef.current) {
      setFlashClass('price-up');
    } else if (token.price < prevPriceRef.current) {
      setFlashClass('price-down');
    }
    
    // 600ms flash duration
    const timer = setTimeout(() => setFlashClass(''), 600);
    prevPriceRef.current = token.price;
    return () => clearTimeout(timer);
  }, [token.price]);

  const formatCompact = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(2) + 'K'; // Higher precision for visibility
    return n.toFixed(0);
  };

  const formatAge = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    return `${Math.floor(seconds / 3600)}h`;
  };

  return (
    <div 
      onClick={() => onClick(token)}
      className={`group flex items-center gap-3 p-3.5 md:p-3 border-b border-border hover:bg-[#161616] transition-all cursor-pointer relative active:bg-surface-light ${flashClass}`}
    >
      {/* Token Image */}
      <div className="relative shrink-0">
        <img 
          src={token.logo} 
          alt={token.symbol} 
          className="w-9 h-9 md:w-8 md:h-8 rounded-full bg-surface object-cover border border-white/5"
          loading="lazy"
        />
        {token.status === TokenStatus.NEW && (
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 overflow-hidden">
          <span className="font-bold text-sm truncate leading-tight group-hover:text-primary transition-colors">{token.name}</span>
          <span className="text-muted text-[9px] font-black font-mono uppercase bg-surface-light px-1 rounded-sm shrink-0">
            {token.symbol}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-0.5 text-[10px] text-muted font-medium">
          <Tooltip content="Age">
            <span className="flex items-center gap-1">
               {formatAge(token.age)}
            </span>
          </Tooltip>
          <Tooltip content="Replies">
            <span className="flex items-center gap-1">
              💬 {token.replies || 0}
            </span>
          </Tooltip>
          <div className="hidden xs:flex gap-2 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
            <ICONS.Twitter className="w-3 h-3 hover:text-white" />
            <ICONS.Telegram className="w-3 h-3 hover:text-white" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="text-right shrink-0 w-24">
        <div className="text-xs font-bold font-mono tracking-tighter text-white/90">
          ${formatCompact(token.marketCap)}
        </div>
        <div className={`text-[9px] font-black transition-colors ${token.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
          {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(1)}%
        </div>
      </div>

      {/* Progress Bar (Final Stretch only) */}
      {token.status === TokenStatus.FINAL_STRETCH && token.progress !== undefined && (
        <div className="absolute bottom-0 left-0 h-0.5 bg-border/30 w-full overflow-hidden">
           <div 
             className="h-full bg-primary transition-all duration-1000 shadow-[0_0_5px_rgba(0,255,189,0.5)]" 
             style={{ width: `${token.progress}%` }}
           />
        </div>
      )}
    </div>
  );
});
