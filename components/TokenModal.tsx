
import React, { useEffect, useState } from 'react';
import { Token } from '../types';
import { ICONS } from '../constants';

interface TokenModalProps {
  token: Token;
  onClose: () => void;
}

export const TokenModal: React.FC<TokenModalProps> = ({ token, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleCopy = () => {
    navigator.clipboard.writeText(token.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAction = (action: string) => {
    console.log(`${action} triggered for ${token.symbol} (${token.id})`);
    // Placeholder for future trading logic
    alert(`${action} order initialized for ${token.symbol}`);
  };

  const formatCompact = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(2) + 'K';
    return n.toFixed(2);
  };

  const formatPrice = (p: number) => {
    if (p < 0.000001) return p.toExponential(6);
    return p.toFixed(8);
  };

  const formatAge = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    return `${Math.floor(seconds / 86400)}d`;
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" />
      
      <div 
        className="relative bg-[#0d0d0d] border border-border w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl shadow-primary/5 animate-in fade-in zoom-in duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* Decorative Header */}
        <div className="h-32 bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b border-border relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </div>
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 rounded-full transition-all text-white border border-white/5 hover:scale-110 active:scale-95 z-10"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>

        <div className="px-6 pb-8 -mt-14">
          <div className="flex items-end gap-5 mb-8">
            <div className="relative group">
              <img 
                src={token.logo} 
                alt={token.symbol} 
                className="w-24 h-24 rounded-2xl bg-surface border-4 border-[#0d0d0d] shadow-2xl transition-transform group-hover:scale-105"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full border-[5px] border-[#0d0d0d] shadow-lg" />
            </div>
            <div className="pb-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h2 className="text-2xl font-black tracking-tight truncate">
                  {token.name}
                </h2>
                <span className="text-muted text-[10px] font-mono font-black bg-surface-light px-2 py-0.5 rounded-md border border-border uppercase">
                  {token.symbol}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-primary font-mono text-xl font-black">${formatPrice(token.price)}</div>
                <div className={`text-xs font-black px-1.5 py-0.5 rounded ${token.change24h >= 0 ? 'text-success bg-success/10' : 'text-danger bg-danger/10'}`}>
                  {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          {/* Contract Address Bar */}
          <div className="bg-surface-light/30 border border-border rounded-xl p-2.5 mb-8 flex items-center justify-between group">
            <div className="flex flex-col">
              <span className="text-[9px] uppercase font-black text-muted tracking-widest ml-1 mb-0.5">Contract Address</span>
              <span className="text-[11px] font-mono text-muted group-hover:text-white transition-colors ml-1 truncate max-w-[280px]">
                {token.id}
              </span>
            </div>
            <button 
              onClick={handleCopy}
              className={`p-2 rounded-lg transition-all ${copied ? 'bg-success/20 text-success' : 'hover:bg-surface-light text-muted hover:text-white'}`}
            >
              {copied ? <span className="text-[10px] font-bold px-1">COPIED!</span> : <ICONS.Copy className="w-4 h-4" />}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
            <StatBox label="Market Cap" value={`$${formatCompact(token.marketCap)}`} />
            <StatBox label="Liquidity" value={`$${formatCompact(token.liquidity)}`} />
            <StatBox label="24h Volume" value={`$${formatCompact(token.volume24h)}`} />
            <StatBox label="Progress" value={`${token.progress || 0}%`} color="text-accent" />
            <StatBox label="Age" value={formatAge(token.age)} />
            <StatBox label="Pair Status" value={token.status.replace('_', ' ')} color="text-primary" />
          </div>

          <div className="space-y-6">
            {/* Socials Section */}
            <div className="space-y-3">
              <h3 className="text-[10px] uppercase font-black tracking-[0.2em] text-muted ml-1">Connect with {token.symbol}</h3>
              <div className="grid grid-cols-3 gap-3">
                <SocialLink 
                  href={token.socials.twitter} 
                  icon={<ICONS.Twitter className="w-5 h-5" />} 
                  label="X / Twitter"
                  color="hover:text-[#1DA1F2] hover:border-[#1DA1F2]/40 hover:bg-[#1DA1F2]/5 hover:shadow-[0_0_15px_rgba(29,161,242,0.15)]"
                />
                <SocialLink 
                  href={token.socials.telegram} 
                  icon={<ICONS.Telegram className="w-5 h-5" />} 
                  label="Telegram"
                  color="hover:text-[#0088cc] hover:border-[#0088cc]/40 hover:bg-[#0088cc]/5 hover:shadow-[0_0_15px_rgba(0,136,204,0.15)]"
                />
                <SocialLink 
                  href={token.socials.website} 
                  icon={<ICONS.Globe className="w-5 h-5" />} 
                  label="Website"
                  color="hover:text-primary hover:border-primary/40 hover:bg-primary/5 hover:shadow-[0_0_15px_rgba(0,255,189,0.15)]"
                />
              </div>
            </div>

            {/* Trading Actions */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handleAction('BUY')}
                  className="group relative py-3 bg-success/10 border border-success/30 text-success font-black rounded-xl transition-all hover:bg-success/20 hover:border-success/50 active:scale-95 overflow-hidden uppercase tracking-widest text-xs"
                >
                  <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-in-out skew-x-12" />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                    Buy
                  </span>
                </button>
                <button 
                  onClick={() => handleAction('SELL')}
                  className="group relative py-3 bg-danger/10 border border-danger/30 text-danger font-black rounded-xl transition-all hover:bg-danger/20 hover:border-danger/50 active:scale-95 overflow-hidden uppercase tracking-widest text-xs"
                >
                  <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-in-out skew-x-12" />
                  <span className="relative z-10">Sell</span>
                </button>
              </div>

              <button 
                onClick={() => handleAction('TRADE')}
                className="group relative w-full py-5 bg-primary text-black font-black rounded-xl transition-all shadow-[0_0_20px_rgba(0,255,189,0.15)] hover:shadow-[0_0_30px_rgba(0,255,189,0.4)] hover:-translate-y-1 active:translate-y-0 active:brightness-90 overflow-hidden uppercase tracking-[0.2em] text-base"
              >
                <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out skew-x-12" />
                <span className="relative z-10">TRADE NOW</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, color = "text-white" }: { label: string, value: string, color?: string }) => (
  <div className="bg-surface-light/40 border border-border p-3 rounded-xl hover:border-white/10 transition-colors">
    <div className="text-[9px] uppercase tracking-widest text-muted font-black mb-1.5">{label}</div>
    <div className={`text-sm font-mono font-bold truncate ${color}`}>{value}</div>
  </div>
);

const SocialLink = ({ href, icon, label, color }: { href?: string, icon: React.ReactNode, label: string, color: string }) => (
  <a 
    href={href || "#"} 
    target="_blank" 
    rel="noreferrer" 
    className={`flex flex-col items-center justify-center gap-2.5 py-4 bg-surface-light/50 border border-border rounded-xl transition-all duration-300 group ${color}`}
  >
    <div className="transition-transform duration-300 group-hover:scale-110">
      {icon}
    </div>
    <span className="text-[9px] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">{label}</span>
  </a>
);
