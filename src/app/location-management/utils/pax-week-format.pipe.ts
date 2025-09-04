import { Pipe, PipeTransform } from '@angular/core';
import { PaxOverviewParamsService } from '../pax-management/pax-overview/pax-overview-params.service';

@Pipe({
    name: 'paxWeekNumberFormat'
})
export class PaxWeekNumberFormatPipe implements PipeTransform {
    constructor(private paxOverviewParamsService: PaxOverviewParamsService) { }

    transform(date: Date): string {
        if (!date) {
            return '';
        }
        return this.paxOverviewParamsService.getWeekNumberFormat(date);
    }
}
