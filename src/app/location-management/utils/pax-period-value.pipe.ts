import { Pipe, PipeTransform } from '@angular/core';
import { IPaxByTerminalGridColumn } from 'app/location-management/utils/pax-by-terminal-column.model';
import { PaxGridService } from '../pax-management/pax-overview/pax-grid.service';
import { IPaxPeriodColumn } from 'app/location-management/utils/pax-table-period.model';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';
import { IPaxByDestinationGridColumn } from 'app/location-management/utils/pax-by-destination-column.model';

@Pipe({
    name: 'paxPeriodValue'
})
export class PaxPeriodValuePipe implements PipeTransform {
    constructor(private paxGridService: PaxGridService) { }

    transform(rowData, col: IPaxByTerminalGridColumn | IPaxByDestinationGridColumn, granularity: IPaxData, isPaxByDestination?: boolean): boolean {
        const data = isPaxByDestination ? rowData?.values : rowData?.periods;
        const currentPeriod = data?.find(
            (period: IPaxPeriodColumn) => col.header === this.paxGridService.getColumnHeader(period, granularity)
        );
        return currentPeriod?.value || 0;
    }
}
