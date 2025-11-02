# Quick Setup Guide

## 1. Установка

```bash
cd /home/user/WebstormProjects/hash-seller
npm install
```

## 2. Конфигурация

```bash
cp config.example.json config.json
nano config.json
```

Заполни:
- `mnemonic` - seed phrase от Sui кошелька
- `trading.minPriceUsd` - минимальная цена (например 0.10 = $0.10)
- `trading.batchSize` - сколько HASH продавать за раз (например 1000)
- `trading.minTotalUsd` - минимальная сумма сделки (например 50 = $50)
- `trading.maxSlippagePercent` - максимальный slippage (например 5 = 5%)
- `trading.checkIntervalSeconds` - как часто проверять (например 60 = каждую минуту)

## 3. Интеграция с DEX

**⚠️ ВАЖНО:** Сейчас код использует mock-данные!

Для реальной работы нужно:
1. Выбрать DEX (Cetus или Turbos)
2. Найти Pool ID для пары HASH/USDC
3. Установить SDK (см. `DEX_INTEGRATION.md`)
4. Реализовать методы в `priceChecker.ts` и `trader.ts`

Подробная инструкция: [DEX_INTEGRATION.md](./DEX_INTEGRATION.md)

## 4. Запуск

```bash
npm run build
npm start
```

## 5. Проверка

Смотри логи:
```bash
tail -f seller.log
```

## Пример вывода

```
2025-11-02 18:00:00 | info  | 🚀 Starting Auto-Seller...
2025-11-02 18:00:00 | info  |    Wallet: 0x10cd1756ff45fdc697ff8900ae764a5f47c102ece39afb0b1ccbc081c2fdc60c
2025-11-02 18:00:00 | info  |    Min Price: $0.1
2025-11-02 18:00:00 | info  |    Batch Size: 1000 HASH
2025-11-02 18:00:00 | info  |    Min Total: $50
2025-11-02 18:00:00 | info  |    Max Slippage: 5%
2025-11-02 18:00:00 | info  | 💰 Balances:
2025-11-02 18:00:00 | info  |    HASH: 5000.00
2025-11-02 18:00:00 | info  |    SUI: 10.5000
2025-11-02 18:00:00 | info  | ✅ Auto-Seller started
2025-11-02 18:01:00 | info  | 📊 Checking price... (Balance: 5000.00 HASH, Selling: 1000.00 HASH)
2025-11-02 18:01:00 | info  |    Price: $0.0800/HASH | Amount: 1000.00 HASH → $78.40 | Slippage: 2.50% | Viable: ❌ (Price 0.0800 < min 0.1)
2025-11-02 18:01:00 | debug |    ⏭️  Skipping trade: Price 0.0800 < min 0.1
```

## Остановка

Нажми `Ctrl+C` или отправь SIGTERM:
```bash
pkill -TERM -f "node dist/index.js"
```

## Тестирование

1. Начни с малых значений в config
2. Проверь на testnet перед mainnet
3. Мониторь первые несколько сделок вручную

## Безопасность

- ✅ config.json добавлен в .gitignore
- ✅ Используй отдельный кошелек
- ✅ Регулярно проверяй баланс SUI для gas
- ✅ Установи разумные лимиты в config
