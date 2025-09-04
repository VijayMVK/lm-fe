import { RowSelectedPipe } from './row-selected.pipe';

describe('RowSelectedPipe', () => {
    let pipe: RowSelectedPipe;

    beforeEach(() => {
        pipe = new RowSelectedPipe();
    });

    it('should return true if id is in the selectedIds list', () => {
        const result = pipe.transform([1, 2, 3], 2);
        expect(result).toBe(true);
    });

    it('should return false if id is not in the selectedIds list', () => {
        const result = pipe.transform([1, 2, 3], 4);
        expect(result).toBe(false);
    });

    it('should return false for an empty selectedIds list', () => {
        const result = pipe.transform([], 1);
        expect(result).toBe(false);
    });

    it('should return undefined if selectedIds is undefined', () => {
        const result = pipe.transform(undefined as unknown as number[], 1);
        expect(result).toBe(undefined);
    });

    it('should return false if id is undefined', () => {
        const result = pipe.transform([1, 2, 3], undefined as unknown as number);
        expect(result).toBe(false);
    });
});
