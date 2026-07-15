import winston from "winston";

export const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({
      format: "HH:mm:ss",
    }),
    winston.format.errors({ stack: true }),
    winston.format.metadata({
      fillExcept: ["message", "level", "timestamp"],
    }),
    winston.format.printf(({ timestamp, level, message, metadata }) => {
      const meta =
        metadata && Object.keys(metadata).length
          ? ` ${JSON.stringify(metadata, null, 2)}`
          : "";

      return `[${timestamp}] ${level}: ${message}${meta}`;
    }),
  ),
  transports: [
    new winston.transports.File({
      filename: "logs/app.log",
    }),
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
    }),
    new winston.transports.Console(),
  ],
});
