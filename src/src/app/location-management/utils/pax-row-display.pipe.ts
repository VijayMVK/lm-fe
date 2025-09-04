import { Pipe, PipeTransform } from '@angular/core';
import { IPaxPeriodColumn } from 'app/location-management/utils/pax-table-period.model';

@Pipe({
    name: 'paxRowDisplay'
})
export class PaxRowDisplayPipe implements PipeTransform {
    transform(rowNode, hideZeros: boolean): boolean {
        const hide0 = hideZeros;
        if (!hide0 || rowNode?.level <= 1) {
            return true;
        } else {
            return rowNode?.node?.data?.periods?.some((period: IPaxPeriodColumn) => !!period?.value);
        }
    }
}
