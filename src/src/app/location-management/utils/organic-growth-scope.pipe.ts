import { Pipe, PipeTransform } from '@angular/core';
import { ORGANIC_GROWTH_SCOPES } from '../utils/organic-growth-general.constants';

@Pipe({ name: 'scope' })
export class ScopePipe implements PipeTransform {
    transform(value: boolean): string | null {
        if (value === true) {
            return ORGANIC_GROWTH_SCOPES.IN_SCOPE;
        } else if (value === false) {
            return ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE;
        }
        return null;
    }
}
