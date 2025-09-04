import { Pipe, PipeTransform } from '@angular/core';
import { PaxOverviewParamsService } from '../pax-management/pax-overview/pax-overview-params.service';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';

@Pipe({
    name: 'paxCheckMonth'
})
export class PaxCheckMonthPipe implements PipeTransform {
    constructor(private readonly paxOverviewParamsService: PaxOverviewParamsService) { }

    transform(granularity: IPaxData): boolean {
        if (!granularity) {
            return false;
        }
        return this.paxOverviewParamsService.getIsMonthlyParam(granularity);
    }
}
