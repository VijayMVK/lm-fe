import { Pipe, PipeTransform } from '@angular/core';
import { ACTIVE_STATUS } from './location-management-general.constants';

@Pipe({
    name: 'isCompanyActive',
    pure: true
})

export class IsCompanyActivePipe implements PipeTransform {
    transform(status: string): string {
        return status?.toUpperCase() === ACTIVE_STATUS.ACTIVE
            ? ACTIVE_STATUS.ACTIVE.toLowerCase()
            : ACTIVE_STATUS.INACTIVE.toLowerCase();
    }
}
