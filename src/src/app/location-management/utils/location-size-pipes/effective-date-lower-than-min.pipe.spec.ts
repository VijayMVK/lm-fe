import { EffectiveDateLowerThanMinPipe } from './effective-date-lower-than-min.pipe';

describe('EffectiveDateLowerThanMinPipe', () => {
  it('create an instance', () => {
    const pipe = new EffectiveDateLowerThanMinPipe();
    expect(pipe).toBeTruthy();
  });

  it('should return true if sizeEffectiveDate is lower than minEffectiveDate', () => {
    const pipe = new EffectiveDateLowerThanMinPipe();
    const sizeEffectiveDate = new Date(2025, 5, 20);
    const minEffectiveDate = new Date(2025, 5, 21);

    const result = pipe.transform(sizeEffectiveDate, minEffectiveDate);

    expect(result).toBe(true);
  });

  it('should return false if sizeEffectiveDate is greater than minEffectiveDate', () => {
    const pipe = new EffectiveDateLowerThanMinPipe();
    const sizeEffectiveDate = new Date(2025, 5, 21);
    const minEffectiveDate = new Date(2025, 5, 20);

    const result = pipe.transform(sizeEffectiveDate, minEffectiveDate);

    expect(result).toBe(false);
  });

  it('should return false if sizeEffectiveDate is equal to minEffectiveDate', () => {
    const pipe = new EffectiveDateLowerThanMinPipe();
    const sizeEffectiveDate = new Date(2025, 5, 21);
    const minEffectiveDate = new Date(2025, 5, 21);

    const result = pipe.transform(sizeEffectiveDate, minEffectiveDate);

    expect(result).toBe(false);
  });
});
