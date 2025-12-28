
export enum TokenStatus {
  NEW = 'NEW',
  FINAL_STRETCH = 'FINAL_STRETCH',
  MIGRATED = 'MIGRATED'
}

export type TokenCategory = 'MEME' | 'AI' | 'GAMEFI' | 'DEFI' | 'RWA';

export interface Token {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  price: number;
  marketCap: number;
  volume24h: number;
  liquidity: number;
  change24h: number;
  age: number; // In seconds
  status: TokenStatus;
  category: TokenCategory;
  progress?: number; // 0-100 for bonding curve
  isPinned?: boolean;
  replies?: number;
  socials: {
    twitter?: string;
    telegram?: string;
    website?: string;
  };
}

export interface ColumnProps {
  title: string;
  tokens: Token[];
  loading: boolean;
  status: TokenStatus;
}
