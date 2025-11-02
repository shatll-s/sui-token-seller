import winston from 'winston'
import { Config } from './types'

export function createLogger(config: Config): winston.Logger {
  return winston.createLogger({
    level: config.logging.level,
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.printf(({ timestamp, level, message }) => {
        return `${timestamp} | ${level.padEnd(5)} | ${message}`
      })
    ),
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ filename: config.logging.file })
    ]
  })
}
