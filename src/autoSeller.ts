import winston from 'winston'
import { Config } from './types'
import { Wallet } from './wallet'
import { PriceChecker } from './priceChecker'
import { Trader } from './trader'

export class AutoSeller {
  private config: Config
  private logger: winston.Logger
  private wallet: Wallet
  private priceChecker: PriceChecker
  private trader: Trader
  private checkTimer?: NodeJS.Timeout
  private running = false

  constructor(config: Config, logger: winston.Logger) {
    this.config = config
    this.logger = logger
    this.wallet = new Wallet(config.mnemonic, config.rpcUrl, logger)
    this.priceChecker = new PriceChecker(this.wallet.getClient(), config, logger)
    this.trader = new Trader(this.wallet, config, logger)
  }

  async start(): Promise<void> {
    this.logger.info('🚀 Starting Auto-Seller...')
    this.logger.info(`   Wallet: ${this.wallet.getAddress()}`)
    this.logger.info(`   Min Price: $${this.config.trading.minPriceUsd}`)
    this.logger.info(`   Batch Size: ${this.config.trading.batchSize} HASH`)
    this.logger.info(`   Min Total: $${this.config.trading.minTotalUsd}`)
    this.logger.info(`   Max Slippage: ${this.config.trading.maxSlippagePercent}%`)
    this.logger.info(`   Check Interval: ${this.config.trading.checkIntervalSeconds}s`)

    // Check initial balances
    await this.logBalances()

    this.running = true
    this.scheduleNextCheck()

    this.logger.info('✅ Auto-Seller started')
  }

  stop(): void {
    this.logger.info('🛑 Stopping Auto-Seller...')
    this.running = false
    if (this.checkTimer) {
      clearTimeout(this.checkTimer)
      this.checkTimer = undefined
    }
    this.logger.info('✅ Auto-Seller stopped')
  }

  private scheduleNextCheck(): void {
    if (!this.running) return

    this.checkTimer = setTimeout(() => {
      this.checkAndSell().finally(() => {
        this.scheduleNextCheck()
      })
    }, this.config.trading.checkIntervalSeconds * 1000)
  }

  private async checkAndSell(): Promise<void> {
    try {
      // Get HASH balance
      const hashBalance = await this.wallet.getHashBalance(this.config.token.contract)
      const hashBalanceAmount = hashBalance / 1e9

      if (hashBalance === 0) {
        this.logger.debug('⏭️  No HASH tokens to sell')
        return
      }

      // Calculate amount to sell (batch size or remaining balance)
      const batchSizeUnits = this.config.trading.batchSize * 1e9
      const amountToSell = Math.min(hashBalance, batchSizeUnits)
      const amountToSellHash = amountToSell / 1e9

      this.logger.info(`📊 Checking price... (Balance: ${hashBalanceAmount.toFixed(2)} HASH, Selling: ${amountToSellHash.toFixed(2)} HASH)`)

      // Get price quote
      const quote = await this.priceChecker.getQuote(amountToSell)
      this.logger.info(`   ${this.priceChecker.formatQuote(quote, amountToSell)}`)

      // Execute trade if conditions met
      if (quote.viable) {
        this.logger.info('✅ Conditions met! Executing trade...')

        // Calculate minimum output with slippage protection
        const minAmountOut = quote.amountOut * 0.98 // 2% additional slippage protection

        const result = await this.trader.executeTrade(amountToSell, minAmountOut)

        if (result.success) {
          this.logger.info(`🎉 Trade successful!`)
          this.logger.info(`   TX: ${result.txDigest}`)
          this.logger.info(`   Sold: ${(result.amountIn / 1e9).toFixed(2)} HASH`)
          this.logger.info(`   Received: $${result.amountOut.toFixed(2)}`)
          this.logger.info(`   Price: $${result.priceUsd.toFixed(4)}/HASH`)

          await this.logBalances()
        } else {
          this.logger.error(`❌ Trade failed: ${result.error}`)
        }
      } else {
        this.logger.debug(`⏭️  Skipping trade: ${quote.reason}`)
      }

    } catch (error: any) {
      this.logger.error(`Error in check cycle: ${error.message}`)
    }
  }

  private async logBalances(): Promise<void> {
    const hashBalance = await this.wallet.getHashBalance(this.config.token.contract)
    const suiBalance = await this.wallet.getSuiBalance()

    this.logger.info(`💰 Balances:`)
    this.logger.info(`   HASH: ${(hashBalance / 1e9).toFixed(2)}`)
    this.logger.info(`   SUI: ${(suiBalance / 1e9).toFixed(4)}`)
  }
}
