import fs from 'fs'
import path from 'path'
import { Config } from './types'
import { createLogger } from './logger'
import { AutoSeller } from './autoSeller'

async function main() {
  // Load config
  const configPath = process.env.CONFIG_FILE || path.resolve(__dirname, '../config.json')

  if (!fs.existsSync(configPath)) {
    console.error(`❌ Config file not found: ${configPath}`)
    console.error('   Copy config.example.json to config.json and edit it')
    process.exit(1)
  }

  const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf8'))

  // Create logger
  const logger = createLogger(config)

  logger.info('═══════════════════════════════════════════')
  logger.info('   HASH Token Auto-Seller')
  logger.info('═══════════════════════════════════════════')

  // Validate config
  if (!config.mnemonic || config.mnemonic === 'your wallet mnemonic here') {
    logger.error('❌ Invalid mnemonic in config.json')
    process.exit(1)
  }

  if (config.dex.poolId === 'TBD') {
    logger.warn('⚠️  DEX pool ID not configured')
    logger.warn('   Update config.json with actual pool ID from Cetus/Turbos')
  }

  // Create and start auto-seller
  const seller = new AutoSeller(config, logger)

  // Graceful shutdown
  process.on('SIGINT', () => {
    logger.info('\n👋 Received SIGINT, shutting down...')
    seller.stop()
    process.exit(0)
  })

  process.on('SIGTERM', () => {
    logger.info('\n👋 Received SIGTERM, shutting down...')
    seller.stop()
    process.exit(0)
  })

  // Start
  await seller.start()
}

main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
})
