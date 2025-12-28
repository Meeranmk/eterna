
import React, { useState, useEffect, useMemo, useRef, useCallback, memo } from 'react';
import { Token, TokenStatus, TokenCategory } from './types';
import { fetchInitialTokens, simulatePriceUpdates } from './services/mockDataService';
import { PulseColumn } from './components/PulseColumn';
import { TokenModal } from './components/TokenModal';
import { ICONS } from './constants';

type Tab = 'pulse' | 'assets' | 'rank';
const CATEGORY_OPTIONS: (TokenCategory | 'ALL')[] = ['ALL', 'MEME', 'AI', 'GAMEFI', 'DEFI', 'RWA'];

const App: React.FC = () => {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<TokenCategory | 'ALL'>('ALL');
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('pulse'); // Default to PULSE as requested
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const mobileSearchRef = useRef<HTMLInputElement>(null);

  const filteredTokens = useMemo(() => {
    let result = tokens;
    if (activeCategory !== 'ALL') {
      result = result.filter(t => t.category === activeCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q)
      );
    }
    return result;
  }, [tokens, searchQuery, activeCategory]);

  const newPairs = useMemo(() => filteredTokens.filter(t => t.status === TokenStatus.NEW), [filteredTokens]);
  const finalStretch = useMemo(() => filteredTokens.filter(t => t.status === TokenStatus.FINAL_STRETCH), [filteredTokens]);
  const migrated = useMemo(() => filteredTokens.filter(t => t.status === TokenStatus.MIGRATED), [filteredTokens]);

  // Mock Portfolio Data - Using subset of real tokens
  const portfolioTokens = useMemo(() => {
    return tokens.slice(0, 5).map((t, idx) => ({
      ...t,
      balance: (idx + 1) * 1250.5,
      value: (idx + 1) * 1250.5 * t.price
    }));
  }, [tokens]);

  const totalBalance = useMemo(() =>
    portfolioTokens.reduce((acc, curr) => acc + curr.value, 12450.60),
    [portfolioTokens]
  );

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const data = await fetchInitialTokens();
        setTokens(data);
      } catch (err) {
        setError('Connection interrupted.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (loading) return;
    const interval = setInterval(() => {
      setTokens(prev => simulatePriceUpdates(prev));
    }, 2000); // 1 second updates for a live feel
    return () => clearInterval(interval);
  }, [loading]);

  const handleConnect = useCallback(() => {
    setIsWalletConnected(!isWalletConnected);
  }, [isWalletConnected]);

  const renderPortfolio = () => (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto no-scrollbar animate-in fade-in">
      <div className="shrink-0 mb-8 px-1">
        <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter mb-2">PORTFOLIO</h2>
        <div className="flex items-baseline gap-2">
          <span className="text-muted text-xs font-black uppercase tracking-widest">Total Value:</span>
          <span className="text-primary text-2xl font-mono font-black">${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
        {/* Assets Table */}
        <div className="lg:col-span-2 bg-surface/10 border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border bg-[#0a0a0a] flex items-center justify-between">
            <h3 className="text-[10px] font-black uppercase tracking-widest">YOUR ASSETS</h3>
            <button className="text-primary text-[10px] font-black uppercase tracking-widest hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-muted">ASSET</th>
                  <th className="px-4 py-4 text-[9px] font-black uppercase tracking-widest text-muted">BALANCE</th>
                  <th className="px-4 py-4 text-[9px] font-black uppercase tracking-widest text-muted text-right">VALUE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {portfolioTokens.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.03] transition-colors group cursor-pointer" onClick={() => setSelectedToken(p)}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.logo} className="w-8 h-8 rounded-full bg-surface" alt="" />
                        <div>
                          <div className="font-bold text-sm leading-none mb-1">{p.symbol}</div>
                          <div className="text-[10px] text-muted font-mono">${p.price.toFixed(6)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-mono font-bold">{p.balance.toLocaleString()}</div>
                      <div className={`text-[9px] font-black ${p.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                        {p.change24h >= 0 ? '+' : ''}{p.change24h.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="text-sm font-mono font-bold text-white/90">${p.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Sidebar */}
        <div className="space-y-6">
          <div className="bg-surface/10 border border-border rounded-2xl overflow-hidden p-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted mb-4">RECENT ACTIVITY</h3>
            <div className="space-y-5">
              {[
                { type: 'BUY', asset: 'PEPE', time: '2m ago', val: '+$450', status: 'success' },
                { type: 'SELL', asset: 'SOL', time: '15m ago', val: '-$120', status: 'danger' },
                { type: 'SWAP', asset: 'WIF', time: '1h ago', val: '0.5 SOL', status: 'primary' },
              ].map((act, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${act.type === 'BUY' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                      {act.type[0]}
                    </div>
                    <div>
                      <div className="text-[11px] font-black uppercase leading-none mb-1">{act.type} {act.asset}</div>
                      <div className="text-[9px] text-muted font-medium">{act.time}</div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono font-bold">{act.val}</div>
                </div>
              ))}
            </div>
          </div>
          <button className="w-full py-4 bg-primary text-black font-black uppercase tracking-widest text-[11px] rounded-xl shadow-[0_0_20px_rgba(0,255,189,0.2)] hover:scale-[1.02] transition-transform">
            TRANSFER FUNDS
          </button>
        </div>
      </div>
    </div>
  );

  const renderLeaderboard = () => (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto no-scrollbar animate-in fade-in">
      <div className="shrink-0 mb-8 px-1">
        <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter mb-2">LEADERBOARD</h2>
        <p className="text-muted text-xs md:text-sm font-medium">
          The best traders on <span className="text-primary font-bold">Eterna Pulse</span> based on total profit, win rate, and volume.
        </p>
      </div>

      <div className="flex bg-[#0d0d0d] border border-border p-1 rounded-xl w-full mb-8 shrink-0 max-w-4xl">
        <button className="flex-1 py-3 text-[11px] font-black uppercase tracking-widest bg-primary text-black rounded-lg transition-transform active:scale-95 shadow-[0_0_20px_rgba(0,255,189,0.3)]">24H</button>
        <button className="flex-1 py-3 text-[11px] font-black uppercase tracking-widest text-muted hover:text-white transition-colors">7D</button>
        <button className="flex-1 py-3 text-[11px] font-black uppercase tracking-widest text-muted hover:text-white transition-colors">ALL TIME</button>
      </div>

      <div className="bg-surface/10 border border-border rounded-2xl overflow-hidden shadow-2xl flex-1 min-h-0 mb-20">
        <div className="h-full overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[850px] border-collapse">
            <thead className="bg-[#0a0a0a] border-b border-border sticky top-0 z-10">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted w-[140px]">RANK</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-muted w-[280px]">TRADER</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-muted w-[180px]">NET PNL</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-muted w-[200px]">WIN RATE</th>
                <th className="px-4 py-5 text-[10px) font-black uppercase tracking-widest text-muted w-[180px]">VOLUME</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-muted text-right pr-8">FOLLOW</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {[
                { rank: 1, name: 'AlphaWhale.sol', pnl: '+$2,420,690', winRate: '78%', vol: '$12.4M', avatar: 'https://i.pravatar.cc/150?u=1' },
                { rank: 2, name: 'DiamondHands_42', pnl: '+$1,128,400', winRate: '65%', vol: '$8.2M', avatar: 'https://i.pravatar.cc/150?u=2' },
                { rank: 3, name: 'PumpIt_Eterna', pnl: '+$989,200', winRate: '82%', vol: '$4.1M', avatar: 'https://i.pravatar.cc/150?u=3' },
                { rank: 4, name: 'SolDev_X', pnl: '+$445,100', winRate: '54%', vol: '$2.9M', avatar: 'https://i.pravatar.cc/150?u=4' },
                { rank: 5, name: 'VoidTrader', pnl: '+$290,042', winRate: '49%', vol: '$1.8M', avatar: 'https://i.pravatar.cc/150?u=5' },
                { rank: 6, name: 'MoonShot_Gen', pnl: '+$180,442', winRate: '51%', vol: '$1.2M', avatar: 'https://i.pravatar.cc/150?u=6' },
              ].map((trader) => (
                <tr key={trader.rank} className="hover:bg-white/[0.03] transition-colors group h-20">
                  <td className="px-8 py-5 align-middle">
                    <div className="flex items-center gap-4">
                      <span className="text-xl shrink-0">
                        {trader.rank === 1 ? '🥇' : trader.rank === 2 ? '🥈' : trader.rank === 3 ? '🥉' : ''}
                      </span>
                      <span className={`font-mono font-black text-sm leading-none ${trader.rank <= 3 ? 'text-primary' : 'text-muted'}`}>
                        #{trader.rank}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-5 align-middle">
                    <div className="flex items-center gap-4">
                      <img src={trader.avatar} className="w-10 h-10 rounded-full border border-border group-hover:border-primary/50 transition-all shrink-0 object-cover shadow-lg" alt="" />
                      <span className="font-bold text-base tracking-tight text-white/90">{trader.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-5 align-middle">
                    <span className="text-primary font-mono font-black text-base leading-none tracking-tight">{trader.pnl}</span>
                  </td>
                  <td className="px-4 py-5 align-middle">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-2 bg-[#1a1a1a] rounded-full overflow-hidden shrink-0 border border-white/5">
                        <div className="h-full bg-primary shadow-[0_0_12px_rgba(0,255,189,0.6)]" style={{ width: trader.winRate }} />
                      </div>
                      <span className="text-xs font-mono font-bold text-muted/80">{trader.winRate}</span>
                    </div>
                  </td>
                  <td className="px-4 py-5 align-middle">
                    <span className="font-mono text-sm text-muted/60 font-medium">{trader.vol}</span>
                  </td>
                  <td className="px-4 py-5 text-right align-middle pr-8">
                    <button className="text-[10px] font-black uppercase tracking-widest border border-border px-6 py-2.5 rounded-xl group-hover:border-primary group-hover:text-primary transition-all active:scale-95 bg-surface/5 hover:bg-primary/5">FOLLOW</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#050505] font-sans text-white">
      {/* Desktop Header with Navigation */}
      <header className="h-20 border-b border-border flex items-center justify-between px-6 z-50 bg-[#0a0a0a] sticky top-0 shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('pulse')}>
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(0,255,189,0.3)] hover:scale-105 transition-transform">
              <span className="text-black font-black text-2xl italic leading-none">E</span>
            </div>
            <h1 className="font-black text-xl tracking-tighter uppercase leading-none hidden sm:block">
              ETERNA<span className="text-white/30 font-medium ml-1">PULSE</span>
            </h1>
          </div>

          {/* Nav Container Styled Exactly like Screenshot */}
          <nav className="hidden lg:flex items-center bg-[#0d0d0d] p-1.5 rounded-2xl border border-border/50">
            <DesktopTab active={activeTab === 'pulse'} label="PULSE" onClick={() => setActiveTab('pulse')} />
            <DesktopTab active={activeTab === 'assets'} label="ASSETS" onClick={() => setActiveTab('assets')} />
            <DesktopTab active={activeTab === 'rank'} label="RANK" onClick={() => setActiveTab('rank')} />
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-primary/[0.03] rounded-full border border-primary/10 mr-4">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(0,255,189,1)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-primary/80">LIVE FEED</span>
          </div>

          <button
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`w-11 h-11 border border-border rounded-xl flex items-center justify-center transition-all ${isSettingsOpen ? 'bg-primary/10 border-primary text-primary' : 'text-muted hover:text-white hover:bg-[#121212]'}`}
          >
            <ICONS.Settings className="w-5 h-5" />
          </button>

          <button
            onClick={handleConnect}
            className={`font-black text-[12px] tracking-widest uppercase px-8 h-11 rounded-xl shadow-[0_0_20px_rgba(0,255,189,0.15)] active:scale-95 transition-all ${isWalletConnected ? 'bg-surface-light border border-primary/40 text-primary' : 'bg-primary text-black hover:brightness-110'}`}
          >
            {isWalletConnected ? '0x82...E12' : 'CONNECT WALLET'}
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="h-16 border-b border-border flex items-center px-6 bg-[#080808] justify-between shrink-0">
        <div className="flex gap-3 overflow-x-auto no-scrollbar py-2">
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${activeCategory === cat ? 'bg-primary border-primary text-black shadow-[0_0_20px_rgba(0,255,189,0.2)]' : 'border-border text-muted bg-[#121212] hover:border-muted hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative hidden md:block">
            <ICONS.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="SEARCH ASSETS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#121212] border border-border rounded-xl pl-12 pr-4 py-2.5 text-[10px] font-black tracking-widest uppercase focus:outline-none focus:border-primary/50 transition-all w-64"
            />
          </div>
          <button className="text-muted hover:text-white transition-colors p-2 bg-[#121212] border border-border rounded-xl">
            <ICONS.Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-hidden flex flex-col bg-[#050505]">
        {activeTab === 'pulse' && (
          <div className="flex-1 flex overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory no-scrollbar">
            <div className="snap-center h-full min-w-[100vw] md:min-w-[400px] flex-1">
              <PulseColumn title="NEW PAIRS" tokens={newPairs} loading={loading} status={TokenStatus.NEW} onTokenClick={setSelectedToken} />
            </div>
            <div className="snap-center h-full min-w-[100vw] md:min-w-[400px] flex-1">
              <PulseColumn title="FINAL STRETCH" tokens={finalStretch} loading={loading} status={TokenStatus.FINAL_STRETCH} onTokenClick={setSelectedToken} />
            </div>
            <div className="snap-center h-full min-w-[100vw] md:min-w-[400px] flex-1">
              <PulseColumn title="MIGRATED" tokens={migrated} loading={loading} status={TokenStatus.MIGRATED} onTokenClick={setSelectedToken} />
            </div>
          </div>
        )}
        {activeTab === 'rank' && renderLeaderboard()}
        {activeTab === 'assets' && renderPortfolio()}
      </main>

      {/* Mobile Nav */}
      <div className="lg:hidden border-t border-border bg-[#0a0a0a] h-20 flex items-center justify-around z-50 shrink-0 px-2 pb-safe">
        <NavButton active={activeTab === 'pulse'} label="Pulse" onClick={() => setActiveTab('pulse')} icon={<ICONS.Globe />} />
        <NavButton active={activeTab === 'assets'} label="Assets" onClick={() => setActiveTab('assets')} icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect width="18" height="12" x="3" y="8" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>} />
        <NavButton active={activeTab === 'rank'} label="Rank" onClick={() => setActiveTab('rank')} icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>} />
        <NavButton active={isMobileSearchOpen} label="Search" onClick={() => setIsMobileSearchOpen(true)} icon={<ICONS.Search />} />
      </div>

      {selectedToken && <TokenModal token={selectedToken} onClose={() => setSelectedToken(null)} />}
    </div>
  );
};

// Desktop Nav Tab Component - Styled per Screenshot
const DesktopTab = ({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`px-8 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all duration-200 min-w-[120px] ${active ? 'bg-surface-light text-primary border border-primary/40 shadow-[0_0_15px_rgba(0,255,189,0.15)] scale-[1.02]' : 'text-muted hover:text-white/60'}`}
  >
    {label}
  </button>
);

const NavButton = memo(({ active, label, icon, onClick }: { active: boolean, label: string, icon: React.ReactNode, onClick: () => void }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1.5 transition-all w-1/4 ${active ? 'text-primary' : 'text-muted'}`}>
    <div className={`p-2.5 rounded-xl transition-all ${active ? 'bg-primary/10 shadow-[0_0_15px_rgba(0,255,189,0.15)]' : 'hover:bg-surface-light'}`}>
      {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: 'w-6 h-6' }) : icon}
    </div>
    <span className="text-[9px] font-black uppercase tracking-[0.1em]">{label}</span>
  </button>
));

export default App;
