import { Pipe, PipeTransform } from '@angular/core';
import { PaxOverviewParamsService } from '../pax-management/pax-overview/pax-overview-params.service';

@Pipe({
    name: 'paxSameWeekNumber'
})
export class PaxSameWeekNumberPipe implements PipeTransform {
    constructor(private paxOverviewParamsService: PaxOverviewParamsService) { }

    transform(calendarDate: string | number | Date, periodDate: Date): boolean {
        if (!calendarDate || !periodDate) {
            return false;
        }
        return this.paxOverviewParamsService.hasTheSameWeekNumber(calendarDate, periodDate);
    }
}
