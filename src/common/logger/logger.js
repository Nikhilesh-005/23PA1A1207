import env from '../config/env.js';

const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

// ANSI Color Codes
const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  blue: '\x1b[36m', 
  green: '\x1b[32m',  
  yellow: '\x1b[33m', 
  red: '\x1b[31m'     
};

class Logger {
  constructor() {
    this.currentLevel = LOG_LEVELS[env.LOG_LEVEL] !== undefined 
      ? LOG_LEVELS[env.LOG_LEVEL] 
      : LOG_LEVELS.info;
  }

  _shouldLog(levelName) {
    return LOG_LEVELS[levelName] >= this.currentLevel;
  }

  _formatMessage(levelName, color, message, meta) {
    const timestamp = new Date().toISOString();
    const formattedLevel = `${color}${levelName.toUpperCase().padEnd(5)}${COLORS.reset}`;
    let output = `[${timestamp}] [${formattedLevel}]: ${message}`;

    if (meta !== undefined && meta !== null) {
      if (meta instanceof Error) {
        output += `\n${COLORS.red}${meta.stack || meta.message}${COLORS.reset}`;
      } else if (typeof meta === 'object') {
        try {
          if (meta.error && meta.error instanceof Error) {
            const { error, ...rest } = meta;
            output += `\n${COLORS.red}${error.stack || error.message}${COLORS.reset}`;
            if (Object.keys(rest).length > 0) {
              output += `\n${COLORS.dim}Context: ${JSON.stringify(rest, null, 2)}${COLORS.reset}`;
            }
          } else {
            output += `\n${COLORS.dim}Context: ${JSON.stringify(meta, null, 2)}${COLORS.reset}`;
          }
        } catch (e) {
          output += ` [Meta serialization error: ${e.message}]`;
        }
      } else {
        output += ` ${meta}`;
      }
    }
    return output + '\n';
  }

  debug(message, meta) {
    if (this._shouldLog('debug')) {
      const formatted = this._formatMessage('debug', COLORS.blue, message, meta);
      process.stdout.write(formatted);
    }
  }

  info(message, meta) {
    if (this._shouldLog('info')) {
      const formatted = this._formatMessage('info', COLORS.green, message, meta);
      process.stdout.write(formatted);
    }
  }

  warn(message, meta) {
    if (this._shouldLog('warn')) {
      const formatted = this._formatMessage('warn', COLORS.yellow, message, meta);
      process.stdout.write(formatted);
    }
  }

  error(message, error, meta) {
    if (this._shouldLog('error')) {
      const combinedMeta = error ? { error, ...meta } : meta;
      const formatted = this._formatMessage('error', COLORS.red, message, combinedMeta);
      process.stderr.write(formatted);
    }
  }
}

export default new Logger();
