export interface Config {
  mnemonic: string
  rpcUrl: string
  token: {
    name: string
    contract: string
    decimals: number
  }
  trading: {
    minPriceUsd: number
    batchSize: number
    minTotalUsd: number
    maxSlippagePercent: number
    checkIntervalSeconds: number
  }
  dex: {
    poolId: string
    type: 'cetus' | 'turbos'
  }
  logging: {
    level: string
    file: string
  }
}

export interface PriceQuote {
  priceUsd: number
  amountOut: number
  slippagePercent: number
  liquidity: number
  viable: boolean
  reason?: string
}

export interface TradeResult {
  success: boolean
  txDigest?: string
  amountIn: number
  amountOut: number
  priceUsd: number
  error?: string
}
