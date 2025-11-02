import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519'
import { SuiClient } from '@mysten/sui/client'
import winston from 'winston'

export class Wallet {
  private keypair: Ed25519Keypair
  private client: SuiClient
  private logger: winston.Logger
  private address: string

  constructor(
    mnemonic: string,
    rpcUrl: string,
    logger: winston.Logger
  ) {
    this.keypair = Ed25519Keypair.deriveKeypair(mnemonic, "m/44'/784'/0'/0'/0'")
    this.client = new SuiClient({ url: rpcUrl })
    this.logger = logger
    this.address = this.keypair.getPublicKey().toSuiAddress()
  }

  getAddress(): string {
    return this.address
  }

  getKeypair(): Ed25519Keypair {
    return this.keypair
  }

  getClient(): SuiClient {
    return this.client
  }

  async getHashBalance(hashContract: string): Promise<number> {
    try {
      const hashCoinType = `${hashContract}::hash::HASH`
      const balance = await this.client.getBalance({
        owner: this.address,
        coinType: hashCoinType
      })
      return parseInt(balance.totalBalance)
    } catch (error: any) {
      this.logger.error(`Failed to get HASH balance: ${error.message}`)
      return 0
    }
  }

  async getSuiBalance(): Promise<number> {
    try {
      const balance = await this.client.getBalance({
        owner: this.address,
        coinType: '0x2::sui::SUI'
      })
      return parseInt(balance.totalBalance)
    } catch (error: any) {
      this.logger.error(`Failed to get SUI balance: ${error.message}`)
      return 0
    }
  }
}
