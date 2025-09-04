import { Pipe, PipeTransform } from '@angular/core';
import { PaxOverviewParamsService } from '../pax-management/pax-overview/pax-overview-params.service';
import { Calendar } from 'primeng/calendar';

@Pipe({
    name: 'paxLowerYear'
})
export class PaxLowerYearPipe implements PipeTransform {
    constructor(private paxOverviewParamsService: PaxOverviewParamsService) { }

    transform(calendar: Calendar): boolean {
        if (!calendar) {
            return false;
        }
        return this.paxOverviewParamsService.isLowestYear(calendar);
    }
}
