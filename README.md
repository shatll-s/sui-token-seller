# HASH Token Auto-Seller

Автоматический продавец HASH токенов на Sui DEX с учетом ликвидности и slippage.

## Возможности

- Мониторинг цены HASH на DEX
- Расчет реальной цены с учетом slippage
- Автоматическая продажа при выполнении условий
- Защита от плохой ликвидности
- Настраиваемые параметры

## Установка

```bash
npm install
cp config.example.json config.json
# Отредактируй config.json
npm run build
npm start
```

## Конфигурация

- `minPriceUsd` - минимальная цена для продажи (USD)
- `batchSize` - размер одной партии (кол-во HASH токенов)
- `minTotalUsd` - минимальная сумма сделки (USD)
- `maxSlippagePercent` - максимальный допустимый slippage (%)
- `checkIntervalSeconds` - интервал проверки (секунды)

## Безопасность

- Храни `config.json` в секрете!
- Используй отдельный кошелек только для продажи
- Тестируй на testnet перед использованием на mainnet
