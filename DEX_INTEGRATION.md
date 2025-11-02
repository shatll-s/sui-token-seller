# DEX Integration Guide

Для полноценной работы нужно интегрировать SDK от DEX (Cetus или Turbos).

## Вариант 1: Cetus DEX

### Установка
```bash
npm install @cetusprotocol/cetus-sui-clmm-sdk
```

### Интеграция в `priceChecker.ts`

```typescript
import { CetusClmmSDK } from '@cetusprotocol/cetus-sui-clmm-sdk'

// В конструкторе:
private cetusSDK: CetusClmmSDK

constructor(client: SuiClient, config: Config, logger: winston.Logger) {
  this.cetusSDK = new CetusClmmSDK({
    fullNodeUrl: config.rpcUrl,
    // ... другие параметры
  })
}

// В методе getQuote():
async getQuote(amountIn: number): Promise<PriceQuote> {
  // Получить пул
  const pool = await this.cetusSDK.Pool.getPool(this.config.dex.poolId)

  // Рассчитать выход
  const { amountOut, priceImpact } = pool.getOutputAmount({
    amountIn: amountIn.toString(),
    aToB: true, // HASH → USDC
    byAmountIn: true
  })

  // Получить цену USDC в USD (обычно 1:1)
  const usdcPriceUsd = 1

  // Рассчитать цену HASH
  const amountInHash = amountIn / 1e9
  const amountOutUsdc = parseInt(amountOut) / 1e6 // USDC has 6 decimals
  const priceUsd = (amountOutUsdc * usdcPriceUsd) / amountInHash

  const slippagePercent = parseFloat(priceImpact) * 100

  // ... остальная логика проверки условий
}
```

### Интеграция в `trader.ts`

```typescript
async executeTrade(amountIn: number, minAmountOut: number): Promise<TradeResult> {
  const tx = new Transaction()

  // Получить HASH coins
  const address = this.wallet.getAddress()
  const hashCoinType = `${this.config.hashContract}::hash::HASH`
  const hashCoins = await this.wallet.getClient().getCoins({
    owner: address,
    coinType: hashCoinType
  })

  // Merge coins if needed
  if (hashCoins.data.length > 1) {
    const [firstCoin, ...restCoins] = hashCoins.data
    tx.mergeCoins(
      tx.object(firstCoin.coinObjectId),
      restCoins.map(c => tx.object(c.coinObjectId))
    )
  }

  // Split amount to swap
  const [swapCoin] = tx.splitCoins(
    tx.object(hashCoins.data[0].coinObjectId),
    [tx.pure.u64(amountIn)]
  )

  // Build swap transaction using Cetus SDK
  await this.cetusSDK.Swap.createSwapTransactionPayload({
    pool: this.config.dex.poolId,
    coinTypeA: hashCoinType,
    coinTypeB: USDC_COIN_TYPE, // 0x...::usdc::USDC
    a2b: true,
    amount: amountIn.toString(),
    amountLimit: minAmountOut.toString(),
  }, tx)

  // Sign and execute
  const result = await this.wallet.getClient().signAndExecuteTransaction({
    signer: this.wallet.getKeypair(),
    transaction: tx
  })

  return {
    success: result.effects?.status?.status === 'success',
    txDigest: result.digest,
    amountIn,
    amountOut: minAmountOut, // TODO: parse actual from events
    priceUsd: minAmountOut / (amountIn / 1e9)
  }
}
```

## Вариант 2: Turbos DEX

Аналогично Cetus, но используя Turbos SDK.

## Поиск Pool ID

### Через Cetus Explorer
1. Открой https://app.cetus.zone/
2. Найди пару HASH/USDC
3. Скопируй Pool ID из URL

### Через Turbos
1. Открой https://turbos.finance/
2. Найди пару HASH/USDC
3. Скопируй Pool ID

### Через Sui Explorer
```bash
# Найти все pools с HASH
sui client call --package CETUS_PACKAGE \
  --module pool \
  --function get_pools \
  --args HASH_TYPE
```

## Тестирование

1. Используй testnet перед mainnet
2. Начни с малых сумм
3. Проверь slippage на реальных данных
4. Мониторь газ-комиссии

## Безопасность

- Храни мнемоник в секрете
- Используй отдельный кошелек только для продажи
- Ограничь доступ к config.json (chmod 600)
- Регулярно проверяй балансы

## Мониторинг

Логи пишутся в `seller.log`. Мониторь:
- Цены и slippage
- Успешность сделок
- Балансы HASH и SUI (для gas)
