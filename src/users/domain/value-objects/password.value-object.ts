import { DomainException } from '../../../core/domain/exceptions/domain.exception';
import * as bcrypt from 'bcrypt';

export class Password {
  private readonly value: string;
  private static readonly SALT_ROUNDS = 10;

  private constructor(value: string) {
    this.value = value;
  }

  static async createHashed(password: string): Promise<Password> {
    if (!this.isValidPassword(password)) {
      throw new DomainException('Invalid password format');
    }

    const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS);
    return new Password(hashedPassword);
  }

  static fromHashed(hashedPassword: string): Password {
    return new Password(hashedPassword);
  }

  private static isValidPassword(password: string): boolean {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  }

  async compare(plainPassword: string): Promise<boolean> {
    const result = await bcrypt.compare(plainPassword, this.value);

    return result;
  }

  toString(): string {
    return this.value;
  }
}
