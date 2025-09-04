import { FileSizeConversionPipe } from './file-size-conversion.pipe';
import { BYTES, CONVERSION_VALUE_BYTES_TO_MEGA_BYTES, MEGA_BYTES } from './file-size.constants';

describe('FileSizeConversionPipe', () => {
    let pipe: FileSizeConversionPipe;

    beforeEach(() => {
        pipe = new FileSizeConversionPipe();
    });

    it('should return 0.00 MB if value is null', () => {
        const result = pipe.transform(null, MEGA_BYTES, MEGA_BYTES);
        expect(result).toBe('0.00 MB');
    });

    it('should return the same value with 2 decimal places if units are the same', () => {
        const result = pipe.transform(123.456, MEGA_BYTES, MEGA_BYTES);
        expect(result).toBe('123.46 MB');
    });

    it('should convert BYTES to MEGA_BYTES correctly', () => {
        const bytesValue = 1000000;
        const expected = (bytesValue * CONVERSION_VALUE_BYTES_TO_MEGA_BYTES).toFixed(2) + ' MB';
        const result = pipe.transform(bytesValue, BYTES, MEGA_BYTES);
        expect(result).toBe(expected);
    });

    it('should return null if unit conversion is not handled', () => {
        const result = pipe.transform(100, BYTES, 'GB');
        expect(result).toBeNull();
    });

    it('should handle value of 0', () => {
        const result = pipe.transform(0, MEGA_BYTES, MEGA_BYTES);
        expect(result).toBe('0.00 MB');
    });
});
