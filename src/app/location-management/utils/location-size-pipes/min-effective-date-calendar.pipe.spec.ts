import { MinEffectiveDateCalendarPipe } from "./min-effective-date-calendar.pipe";

describe('MinEffectiveDateCalendarPipe', () => {
  it('create an instance', () => {
    const pipe = new MinEffectiveDateCalendarPipe();
    expect(pipe).toBeTruthy();
  });

  it('should return minEffectiveDate if id exists', () => {
    const pipe = new MinEffectiveDateCalendarPipe();
    const minEffectiveDate = new Date(2025, 1, 15);

    const result = pipe.transform(1, minEffectiveDate);

    expect(result).toEqual(minEffectiveDate);
  });

  it('should return null if id does not exist', () => {
    const pipe = new MinEffectiveDateCalendarPipe();
    const minEffectiveDate = new Date(2025, 1, 15);

    const result = pipe.transform(null, minEffectiveDate);

    expect(result).toBeNull();
  });
});
