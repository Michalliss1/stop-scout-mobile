// src/infrastructure/security/BcryptPasswordHasher.ts
import bcrypt from 'bcryptjs';
import { IPasswordHasher } from '../../domain/repositories/IPasswordHasher';

let isFallbackRegistered = false;

function ensureRandomFallback(): void {
  if (isFallbackRegistered) return;
  isFallbackRegistered = true;

  bcrypt.setRandomFallback((len: number) => {
    const array = new Uint8Array(len);
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Crypto = require('expo-crypto');
      if (Crypto && typeof Crypto.getRandomValues === 'function') {
        Crypto.getRandomValues(array);
        return Array.from(array);
      }
    } catch {
      // Fallback na wypadek wywołania przed inicjalizacją mostka natywnego (np. testy / SSR / Fast Refresh)
    }

    for (let i = 0; i < len; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(array);
  });
}

export class BcryptPasswordHasher implements IPasswordHasher {
  private readonly saltRounds = 10;

  public hash(plainText: string): string {
    ensureRandomFallback();
    const salt = bcrypt.genSaltSync(this.saltRounds);
    return bcrypt.hashSync(plainText, salt);
  }

  public verify(plainText: string, hash: string): boolean {
    ensureRandomFallback();
    return bcrypt.compareSync(plainText, hash);
  }
}