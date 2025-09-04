import { IsCompanyActivePipe } from './is-company-active.pipe';

describe('IsCompanyActivePipe', () => {
    let pipe: IsCompanyActivePipe;

    beforeEach(() => {
        pipe = new IsCompanyActivePipe();
    });

    it('should return "active" when status matches ACTIVE (case-insensitive)', () => {
        expect(pipe.transform('ACTIVE')).toBe('active');
        expect(pipe.transform('active')).toBe('active');
        expect(pipe.transform('AcTiVe')).toBe('active');
    });

    it('should return "inactive" when status is anything else', () => {
        expect(pipe.transform('INACTIVE')).toBe('inactive');
        expect(pipe.transform('')).toBe('inactive');
        expect(pipe.transform('suspended')).toBe('inactive');
    });

    it('should return "inactive" when status is null or undefined', () => {
        expect(pipe.transform(null as any)).toBe('inactive');
        expect(pipe.transform(undefined as any)).toBe('inactive');
    });
});
