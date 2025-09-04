import { Pipe, PipeTransform } from '@angular/core';
import { BYTES, CONVERSION_VALUE_BYTES_TO_MEGA_BYTES, MEGA_BYTES } from './file-size.constants';

@Pipe({
    name: 'fileSizeConversion'
})
export class FileSizeConversionPipe implements PipeTransform {
    transform(value: number, currentUnit: string, expectedUnit: string): string {
        if (!value) {
            value = 0;
        }

        if (currentUnit === expectedUnit) {
            return `${value.toFixed(2)} MB`;
        }
        if (currentUnit === BYTES && expectedUnit === MEGA_BYTES) {
            return `${(value * CONVERSION_VALUE_BYTES_TO_MEGA_BYTES).toFixed(2)} MB`;
        }
        return null;
    }
}
