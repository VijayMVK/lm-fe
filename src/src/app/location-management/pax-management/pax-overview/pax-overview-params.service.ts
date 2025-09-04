import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';
import { PAX_BY_TERMINAL } from 'app/location-management/utils/pax-data-type-options.constants';
import { MONTHLY_GRANULARITY } from 'app/location-management/utils/pax-granularity-options.constants';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { moment } from '../../utils/moment-util';
import { Calendar } from 'primeng/calendar';

@Injectable({
    providedIn: 'root'
})
export class PaxOverviewParamsService {
    storedPeriod: IPaxPeriod;
    storedGranularity;
    minimumPaxDate = new Date(2016, 0, 1);
    constructor(public readonly datePipe: DatePipe) {}

    getIsMonthlyParam(granularity: IPaxData): boolean {
        return granularity && granularity.value === MONTHLY_GRANULARITY.value;
    }

    getPeriodParam(period: IPaxPeriod, granularity: IPaxData): string[] {
        const isMonthly = this.getIsMonthlyParam(granularity);
        return isMonthly ? this.getMonthlyPeriodParam(period) : this.getWeeklyPeriodParam(period);
    }

    getMonthlyPeriodParam(period: IPaxPeriod): string[] {
        return [period.startDate, period.endDate].map(date => this.datePipe.transform(date, 'yyyyMM'));
    }

    getWeeklyPeriodParam(period: IPaxPeriod): string[] {
        return [period.startDate, period.endDate].map((date: Date) => {
            const weekNumber = moment(date).isoWeek();
            let month = moment(date).month();
            let year = moment(date).year();

            ({ year } = this.updateCornerCaseDates(weekNumber, month, year));

            return weekNumber <= 9 ? `${year}0${weekNumber}` : `${year}${weekNumber}`;
        });
    }

    getWeekNumberFormat(date: Date): string {
        const weekNumber = moment(date).isoWeek();
        let month = moment(date).month();
        let year = moment(date).year();

        ({ year } = this.updateCornerCaseDates(weekNumber, month, year));

        return weekNumber <= 9 ? `'Week' 0${weekNumber}/${year}` : `'Week' ${weekNumber}/${year}`;
    }

    updateCornerCaseDates(weekNumber: number, month: number, year: number): { month: number; year: number } {
        if (weekNumber > 50 && !month) {
            year--;
        }

        if (weekNumber === 1 && month === 11) {
            year++;
            month = 0;
        }
        return { month, year };
    }

    getIsPaxByTerminalParam(paxDataType): boolean {
        return paxDataType && paxDataType.value === PAX_BY_TERMINAL.value;
    }

    isLowestYear(calendar: Calendar): boolean {
        return !!calendar && calendar.currentYear === this.minimumPaxDate.getFullYear();
    }

    hasTheSameWeekNumber(calendarDate: any, periodDate: Date): boolean {
        calendarDate = new Date(calendarDate.year, calendarDate.month, calendarDate.day);

        const periodDateFormat = this.getWeekNumberFormat(periodDate);
        const calendarDateFormat = this.getWeekNumberFormat(calendarDate);

        return periodDateFormat === calendarDateFormat;
    }

    getStoredPeriod(): IPaxPeriod {
        return this.storedPeriod;
    }

    setStoredPeriod(period: IPaxPeriod): void {
        this.storedPeriod = period;
    }

    getStoredGranularity() {
        return this.storedGranularity;
    }

    setStoredGranularity(granularity): void {
        this.storedGranularity = granularity;
    }
}
