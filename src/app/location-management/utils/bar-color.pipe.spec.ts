import { BarColorPipe } from './bar-color.pipe';

describe('BarColorPipe', () => {
    let pipe: BarColorPipe;

    beforeEach(() => {
        pipe = new BarColorPipe();
    });

    it('should return "warn" when completion is undefined', () => {
        expect(pipe.transform(undefined as any)).toBe('warn');
    });

    it('should return "warn" when completion is null', () => {
        expect(pipe.transform(null as any)).toBe('warn');
    });

    it('should return "warn" when completion is less than 50', () => {
        expect(pipe.transform(30)).toBe('warn');
    });

    it('should return "accent" when completion is 50', () => {
        expect(pipe.transform(50)).toBe('accent');
    });

    it('should return "accent" when completion is between 50 and 99', () => {
        expect(pipe.transform(75)).toBe('accent');
    });

    it('should return "primary" when completion is 100', () => {
        expect(pipe.transform(100)).toBe('primary');
    });
});
