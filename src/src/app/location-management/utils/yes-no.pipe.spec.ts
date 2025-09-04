import { YesNoPipe } from './yes-no.pipe';

describe('YesNoPipe', () => {
    let pipe: YesNoPipe;

    beforeEach(() => {
        pipe = new YesNoPipe();
    });

    it('should return "Yes" when value is true', () => {
        expect(pipe.transform(true)).toBe('Yes');
    });

    it('should return "No" when value is false', () => {
        expect(pipe.transform(false)).toBe('No');
    });

    it('should return the original value for non-boolean input (null)', () => {
        expect(pipe.transform(null)).toBe(null);
    });

    it('should return the original value for non-boolean input (string)', () => {
        expect(pipe.transform('maybe')).toBe('maybe');
    });

    it('should return the original value for non-boolean input (number)', () => {
        expect(pipe.transform(123)).toBe(123);
    });
});
