import { UniqueEntityID } from '../../../domain/value-objects/id.value-object';

describe('UniqueEntityID', () => {
  it('should create ID with provided value', () => {
    const idValue = '123e4567-e89b-12d3-a456-426614174000';
    const id = new UniqueEntityID(idValue);
    expect(id.toValue()).toBe(idValue);
  });

  it('should create new ID when no value provided', () => {
    const id = new UniqueEntityID();
    expect(id.toValue()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('should correctly compare IDs', () => {
    const id1 = new UniqueEntityID('same-id');
    const id2 = new UniqueEntityID('same-id');
    const id3 = new UniqueEntityID('different-id');

    expect(id1.equals(id2)).toBe(true);
    expect(id1.equals(id3)).toBe(false);
  });
});
