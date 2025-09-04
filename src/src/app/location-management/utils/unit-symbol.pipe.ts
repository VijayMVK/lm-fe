import { Pipe, PipeTransform } from '@angular/core';
import { SQFT_VALUE, SQM_VALUE } from '../units-of-measure/units-of-measure.constants';

@Pipe({
    name: 'unitSymbol'
})
export class UnitSymbolPipe implements PipeTransform {
    transform(value: string, args?: string): any {
        if (args === SQM_VALUE) {
            return value.replace('ft<sup>2</sup>', 'm<sup>2</sup>');
        } else if (args === SQFT_VALUE) {
            return value.replace('m<sup>2</sup>', 'ft<sup>2</sup>');
        }
        return null;
    }
}
