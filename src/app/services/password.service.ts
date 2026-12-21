import { Injectable } from '@angular/core';

export interface PasswordValidationOptions {
  username?: string;
  userId?: string;
  previousPasswords?: string[];
}

export interface PasswordValidationCheck {
  key: string;
  label: string;
  passed: boolean;
}

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
  checks: PasswordValidationCheck[];
}

@Injectable({
  providedIn: 'root',
})
export class PasswordService {
  private readonly commonWords: string[] = [
    'password',
    'p@ssword',
    'p@ssw0rd',
    'passw0rd',
    'admin',
    'administrator',
    'welcome',
    'letmein',
    'changeme',
    'qwerty',
    'iloveyou',
    'sunshine',
    'princess',
    'football',
    'superman',
    'trustno1',
    'india',
    'dragon',
    'master',
    'shadow',
    'monkey',
  ];

  private readonly commonPasswords = new Set<string>([
    'password',
    'password1',
    'password12',
    'password123',
    'p@ssword',
    'p@ssw0rd',
    'pass@123',
    'pass@1234',
    'admin123',
    'admin@123',
    'admin@1234',
    'administrator',
    'welcome',
    'welcome1',
    'welcome@1',
    'welcome123',
    'welcome@123',
    'letmein',
    'changeme',
    'qwerty',
    'qwerty123',
    'qwerty@123',
    '12345678',
    '123456789',
    '1234567890',
    'abc12345',
    'abcd1234',
    'india@123',
    'india123',
    'nic@1234',
    'nic@12345',
    'user@123',
    'user1234',
    'iloveyou',
    'sunshine',
    'princess',
    'football',
    'superman',
    'trustno1',
  ]);

  private readonly keyboardSequences: string[] = [
    'qwertyuiop',
    'asdfghjkl',
    'zxcvbnm',
    '1234567890',
    'qazwsxedcrfvtgbyhnujmikolp',
    '1qaz2wsx3edc4rfv',
    'zaq12wsxcde34rfv',
    'qweasdzxc',
    'poiuytr',
    'lkjhgfd',
    'mnbvcxz',
  ];

  validatePassword(
    password: string,
    options: PasswordValidationOptions = {},
  ): PasswordValidationResult {
    const pwd = password ?? '';
    const lower = pwd.toLowerCase();

    const lengthPassed = pwd.length >= 8 && pwd.length <= 15;
    const upperLowerPassed = /[A-Z]/.test(pwd) && /[a-z]/.test(pwd);
    const numberSpecialPassed = /[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd);
    const usernamePassed = !this.containsUsernameOrParts(
      lower,
      options.username,
      options.userId,
    );
    const commonPassed = !this.isCommonPassword(lower);
    const sequentialPassed = !this.hasSequentialChars(lower);
    const repeatedPassed = !this.hasFourConsecutiveRepeated(pwd);
    const keyboardPassed = !this.hasKeyboardPattern(lower);
    const testWordPassed = !lower.includes('test');
    const historyPassed = !this.matchesLastThreePasswords(
      pwd,
      options.previousPasswords,
    );

    const checks: PasswordValidationCheck[] = [
      {
        key: 'length',
        label: 'Be between 8 and 15 characters.',
        passed: lengthPassed,
      },
      {
        key: 'upperLower',
        label: 'Contain uppercase and lowercase letters.',
        passed: upperLowerPassed,
      },
      {
        key: 'numberSpecial',
        label: 'Contain at least one number and special character.',
        passed: numberSpecialPassed,
      },
      {
        key: 'username',
        label: 'Not contain your username or its parts.',
        passed: usernamePassed,
      },
      {
        key: 'common',
        label: 'Not be a common or predictable password.',
        passed: commonPassed,
      },
      {
        key: 'sequential',
        label: 'Not contain sequential numbers or alphabets.',
        passed: sequentialPassed,
      },
      {
        key: 'repeated',
        label: 'Not contain four consecutive repeated characters.',
        passed: repeatedPassed,
      },
      {
        key: 'keyboard',
        label: 'Not contain common keyboard patterns.',
        passed: keyboardPassed,
      },
      {
        key: 'noTest',
        label: 'Not contain the word test.',
        passed: testWordPassed,
      },
      {
        key: 'history',
        label: 'Not match any of your last 3 passwords.',
        passed: historyPassed,
      },
    ];

    const errors = checks.filter((c) => !c.passed).map((c) => c.label);

    return {
      valid: errors.length === 0,
      errors,
      checks,
    };
  }

  isValid(
    password: string,
    options: PasswordValidationOptions = {},
  ): boolean {
    return this.validatePassword(password, options).valid;
  }

  getFirstError(
    password: string,
    options: PasswordValidationOptions = {},
  ): string | null {
    const result = this.validatePassword(password, options);
    return result.errors.length > 0 ? result.errors[0] : null;
  }

  private containsUsernameOrParts(
    lowerPassword: string,
    username?: string,
    userId?: string,
  ): boolean {
    if (!lowerPassword) return false;

    const candidates = [username, userId]
      .filter((v): v is string => Boolean(v && v.trim()))
      .map((v) => v.trim().toLowerCase());

    for (const candidate of candidates) {
      if (candidate.length >= 3 && lowerPassword.includes(candidate)) {
        return true;
      }

      const parts = candidate
        .split(/[\s._@\-/\\]+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 3);

      for (const part of parts) {
        if (lowerPassword.includes(part)) {
          return true;
        }
      }
    }

    return false;
  }

  private isCommonPassword(lowerPassword: string): boolean {
    if (!lowerPassword) return false;
    if (this.commonPasswords.has(lowerPassword)) {
      return true;
    }

    const alphaOnly = lowerPassword.replace(/[^a-z]/g, '');
    if (alphaOnly.length >= 5 && this.commonPasswords.has(alphaOnly)) {
      return true;
    }

    const leetNormalized = lowerPassword
      .replace(/@/g, 'a')
      .replace(/0/g, 'o')
      .replace(/[1!]/g, 'i')
      .replace(/3/g, 'e')
      .replace(/\$/g, 's')
      .replace(/[^a-z]/g, '');

    for (const word of this.commonWords) {
      if (
        lowerPassword.includes(word) ||
        alphaOnly.includes(word) ||
        leetNormalized.includes(word)
      ) {
        return true;
      }
    }

    return false;
  }

  private hasSequentialChars(lowerPassword: string): boolean {
    if (lowerPassword.length < 3) return false;

    for (let i = 0; i <= lowerPassword.length - 3; i++) {
      const c1 = lowerPassword.charCodeAt(i);
      const c2 = lowerPassword.charCodeAt(i + 1);
      const c3 = lowerPassword.charCodeAt(i + 2);

      const isDigitSeq =
        this.isDigitCode(c1) && this.isDigitCode(c2) && this.isDigitCode(c3);
      const isAlphaSeq =
        this.isLowerAlphaCode(c1) &&
        this.isLowerAlphaCode(c2) &&
        this.isLowerAlphaCode(c3);

      if (isDigitSeq || isAlphaSeq) {
        const diff1 = c2 - c1;
        const diff2 = c3 - c2;
        if ((diff1 === 1 && diff2 === 1) || (diff1 === -1 && diff2 === -1)) {
          return true;
        }
      }
    }

    return false;
  }

  private hasFourConsecutiveRepeated(password: string): boolean {
    return /(.)\1{3}/.test(password);
  }

  private hasKeyboardPattern(lowerPassword: string): boolean {
    if (lowerPassword.length < 4) return false;

    for (const seq of this.keyboardSequences) {
      const reversed = seq.split('').reverse().join('');
      for (let i = 0; i <= seq.length - 4; i++) {
        const chunk = seq.substring(i, i + 4);
        const revChunk = reversed.substring(i, i + 4);
        if (lowerPassword.includes(chunk) || lowerPassword.includes(revChunk)) {
          return true;
        }
      }
    }

    return false;
  }

  private matchesLastThreePasswords(
    password: string,
    previousPasswords?: string[],
  ): boolean {
    if (!password || !Array.isArray(previousPasswords) || previousPasswords.length === 0) {
      return false;
    }

    const lastThree = previousPasswords.slice(-3).filter(Boolean);
    return lastThree.some((prev) => prev === password);
  }

  private isDigitCode(code: number): boolean {
    return code >= 48 && code <= 57;
  }

  private isLowerAlphaCode(code: number): boolean {
    return code >= 97 && code <= 122;
  }
}
