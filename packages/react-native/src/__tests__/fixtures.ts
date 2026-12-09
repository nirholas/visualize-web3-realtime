import type { TopToken, TraderEdge } from '@web3viz/core';
import { PERFORMANCE_CONFIGS, THEME_COLORS } from '../themes';

export const themeColors = THEME_COLORS.dark;
export const performanceConfig = PERFORMANCE_CONFIGS.high;

export function token(symbol: string, volume = 100): TopToken {
  return {
    tokenAddress: `token-${symbol}`,
    symbol,
    name: `Token ${symbol}`,
    chain: 'solana',
    trades: 10,
    volume,
    nativeSymbol: 'SOL',
  };
}

export function edge(trader: string, tokenAddress: string, volume = 5): TraderEdge {
  return { trader, tokenAddress, chain: 'solana', trades: 1, volume };
}
