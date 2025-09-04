import { Pipe, PipeTransform } from '@angular/core';
import { IPaxByTerminalGridColumn } from 'app/location-management/utils/pax-by-terminal-column.model';
import { PaxGridService } from '../pax-management/pax-overview/pax-grid.service';
import { IPaxPeriodColumn } from 'app/location-management/utils/pax-table-period.model';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';

@Pipe({
    name: 'paxEstimate'
})
export class PaxEstimatePipe implements PipeTransform {
    constructor(private paxGridService: PaxGridService) { }

    transform(rowData, col: IPaxByTerminalGridColumn, granularity: IPaxData): boolean {
        const currentPeriod = rowData?.periods?.find(
            (period: IPaxPeriodColumn) => col.header === this.paxGridService.getColumnHeader(period, granularity)
        );
        return currentPeriod?.isEstimated;
    }
}
