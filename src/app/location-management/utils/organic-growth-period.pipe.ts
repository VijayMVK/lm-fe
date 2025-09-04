import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MONTH_YEAR_FORMAT } from './organic-growth-general.constants';

@Pipe({
    name: 'period'
})
export class PeriodPipe implements PipeTransform {
    constructor(private readonly datePipe: DatePipe) {}
    transform(period: number | string): string {
        if (period) {
            period = period.toString();
            const fullDate = [period.slice(0, 4), '-', period.slice(4), '-01'].join('');
            return this.datePipe.transform(fullDate, MONTH_YEAR_FORMAT) || '';
        }
        return '';
    }
}
