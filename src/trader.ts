import { Transaction } from '@mysten/sui/transactions'
import winston from 'winston'
import { Config, TradeResult } from './types'
import { Wallet } from './wallet'

export class Trader {
  private wallet: Wallet
  private config: Config
  private logger: winston.Logger

  constructor(wallet: Wallet, config: Config, logger: winston.Logger) {
    this.wallet = wallet
    this.config = config
    this.logger = logger
  }

  /**
   * Execute swap: HASH → USDC (or other stablecoin)
   */
  async executeTrade(amountIn: number, minAmountOut: number): Promise<TradeResult> {
    try {
      this.logger.info(`🔄 Executing trade: ${(amountIn / 1e9).toFixed(2)} HASH → min $${minAmountOut.toFixed(2)}`)

      // TODO: Implement actual DEX swap
      // This needs to be connected to Cetus/Turbos SDK

      // Example using Cetus SDK:
      // const tx = new Transaction()
      // cetusSDK.swap.buildSwapTransaction(tx, {
      //   pool: this.config.dex.poolId,
      //   amountIn,
      //   minAmountOut,
      //   coinTypeA: `${this.config.token.contract}::hash::HASH`,
      //   coinTypeB: USDC_TYPE
      // })

      // For now, return mock result
      const mockResult: TradeResult = {
        success: false,
        amountIn,
        amountOut: 0,
        priceUsd: 0,
        error: 'DEX integration not implemented yet. See TODO in trader.ts'
      }

      this.logger.warn('⚠️  DEX swap not implemented - this is a placeholder!')
      this.logger.info('   To implement: Install Cetus/Turbos SDK and add swap logic')

      return mockResult

    } catch (error: any) {
      this.logger.error(`❌ Trade failed: ${error.message}`)
      return {
        success: false,
        amountIn,
        amountOut: 0,
        priceUsd: 0,
        error: error.message
      }
    }
  }

  /**
   * Get available gas coins for transaction
   */
  private async getGasCoins() {
    const address = this.wallet.getAddress()
    const coins = await this.wallet.getClient().getCoins({ owner: address })
    return coins.data.filter(c => parseInt(c.balance) > 10000000) // Has at least 0.01 SUI
  }
}
