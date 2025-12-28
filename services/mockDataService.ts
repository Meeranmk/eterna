
import { Token, TokenStatus, TokenCategory } from '../types';

const ADJECTIVES = ['Super', 'Cyber', 'Mega', 'Hyper', 'Turbo', 'Giga', 'Ultra', 'Neko', 'Pepe', 'Doge', 'Eterna'];
const NOUNS = ['Inu', 'Token', 'Pulse', 'Coin', 'Gem', 'Rocket', 'Moon', 'Cat', 'Frog', 'Alpha', 'Prime'];
const CATEGORIES: TokenCategory[] = ['MEME', 'AI', 'GAMEFI', 'DEFI', 'RWA'];

const generateRandomToken = (status: TokenStatus): Token => {
  const id = Math.random().toString(36).substring(7);
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const symbol = (adj.slice(0, 2) + noun.slice(0, 2)).toUpperCase();
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  
  return {
    id,
    name: `${adj} ${noun}`,
    symbol,
    logo: `https://picsum.photos/seed/${id}/64/64`,
    price: Math.random() * 0.0001 + 0.00001,
    marketCap: status === TokenStatus.NEW ? Math.random() * 50000 : status === TokenStatus.FINAL_STRETCH ? Math.random() * 150000 + 50000 : Math.random() * 1000000 + 200000,
    volume24h: Math.random() * 100000,
    liquidity: Math.random() * 50000,
    change24h: (Math.random() * 200) - 100,
    age: Math.floor(Math.random() * 3600),
    status,
    category,
    progress: status === TokenStatus.FINAL_STRETCH ? Math.floor(Math.random() * 30) + 70 : undefined,
    replies: Math.floor(Math.random() * 50),
    socials: {
      twitter: 'https://twitter.com',
      telegram: 'https://t.me',
      website: 'https://google.com'
    }
  };
};

export const fetchInitialTokens = async (): Promise<Token[]> => {
  // Simulate delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const tokens: Token[] = [];
  for (let i = 0; i < 25; i++) tokens.push(generateRandomToken(TokenStatus.NEW));
  for (let i = 0; i < 25; i++) tokens.push(generateRandomToken(TokenStatus.FINAL_STRETCH));
  for (let i = 0; i < 25; i++) tokens.push(generateRandomToken(TokenStatus.MIGRATED));
  
  return tokens;
};

export const simulatePriceUpdates = (tokens: Token[]): Token[] => {
  return tokens.map(token => {
    // Only update 40% of tokens each tick for higher visual activity
    if (Math.random() > 0.4) return token;
    
    // Slightly more volatile updates (+/- 1.5%)
    const change = (Math.random() * 0.03) - 0.015;
    const newPrice = token.price * (1 + change);
    const newMcap = token.marketCap * (1 + change);
    
    return {
      ...token,
      price: newPrice,
      marketCap: newMcap,
      change24h: token.change24h + (change * 100)
    };
  });
};
