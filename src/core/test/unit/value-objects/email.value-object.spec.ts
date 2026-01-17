import { EmailAddress } from '../../../domain/value-objects/email.value-object';

describe('EmailAddress', () => {
  it('should create valid email address', () => {
    const email = 'test@example.com';
    const emailAddress = EmailAddress.create(email);
    expect(emailAddress.toValue()).toBe(email);
  });

  it('should throw error for invalid email', () => {
    const invalidEmail = 'invalid-email';
    expect(() => EmailAddress.create(invalidEmail)).toThrow(
      'Invalid email address',
    );
  });
});
