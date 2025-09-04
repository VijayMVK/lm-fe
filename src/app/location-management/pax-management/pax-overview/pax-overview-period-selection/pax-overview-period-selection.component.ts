import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, HostListener, OnInit, Output, ViewChild } from '@angular/core';
import {
    MONTHLY_GRANULARITY,
    PAX_GRANULARITY_OPTIONS,
    WEEKLY_GRANULARITY
} from 'app/location-management/utils/pax-granularity-options.constants';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { moment } from '../../../utils/moment-util';
import { Calendar } from 'primeng/calendar';
import { PaxOverviewParamsService } from '../pax-overview-params.service';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';

@Component({
    selector: 'jhi-pax-overview-period-selection',
    templateUrl: './pax-overview-period-selection.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxOverviewPeriodSelectionComponent implements OnInit, AfterViewInit {
    @Output() onPeriodSelection: EventEmitter<IPaxPeriod> = new EventEmitter();
    @Output() onGranularitySelectionChange: EventEmitter<any> = new EventEmitter();
    @ViewChild('fromCalendar') fromCalendar: Calendar;
    @ViewChild('toCalendar') toCalendar: Calendar;

    @HostListener('window:visibilitychange')
    handleVisibilityChange() {
        if (document.visibilityState === 'hidden') {
            const fromCalendarInput = this.fromCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            const toCalendarInput = this.toCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            if (fromCalendarInput) {
                fromCalendarInput.blur();
            }
            if (toCalendarInput) {
                toCalendarInput.blur();
            }
        }
    }

    defaultGranularity = MONTHLY_GRANULARITY;
    paxGranularityOptions = PAX_GRANULARITY_OPTIONS;
    selectedGranularity;
    period: IPaxPeriod;
    minimumPaxDate: Date;
    btnIsDoubleClicked: boolean;

    constructor(
        private readonly helperService: HelperService,
        private readonly cdr: ChangeDetectorRef,
        private readonly paxOverviewParamsService: PaxOverviewParamsService
    ) { }

    ngOnInit() {
        this.setDataGranularity();
        this.setPeriod();
        this.emitPeriod();
        this.emitGranularity();
        this.setMinimumPaxDate();
    }

    ngAfterViewInit() {
        const fromCalendarInput = this.fromCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        const toCalendarInput = this.toCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        fromCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                fromCalendarInput.blur();
            }
        });
        toCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                toCalendarInput.blur();
            }
        });
    }

    setDataGranularity(): void {
        const granularity = this.paxOverviewParamsService.getStoredGranularity();
        if (granularity) {
            this.selectedGranularity = granularity;
        } else {
            this.selectedGranularity = this.defaultGranularity;
        }
    }

    setPeriod(): void {
        const period = this.paxOverviewParamsService.getStoredPeriod();
        if (period) {
            this.period = period;
        } else {
            this.setDefaultPeriod();
        }
    }

    setDefaultPeriod(event?: any): void {
        if (!this.selectedGranularity) {
            return;
        }
        switch (this.selectedGranularity.value) {
            case MONTHLY_GRANULARITY.value:
                this.setDefaultPeriodForMonthGranularity();
                break;

            case WEEKLY_GRANULARITY.value:
                this.setDefaultPeriodForWeekGranularity();
                break;
        }
    }

    setDefaultPeriodForMonthGranularity(): void {
        this.period = {
            startDate: getFirstDayOfMonth(new Date()),
            endDate: getFirstDayOfMonth(new Date())
        };
    }

    setDefaultPeriodForWeekGranularity(): void {
        this.period = {
            startDate: this.getMondayOfWeeksAgo(3),
            endDate: this.getSundayOfCurrentWeek()
        };
    }

    getMondayOfWeeksAgo(numberOfWeeksAgo: number): Date {
        const currentWeekMonday = moment()
            .startOf('week')
            .add(1, 'days');
        const mondayFromWeeksAgo = currentWeekMonday.subtract(numberOfWeeksAgo, 'weeks');
        return mondayFromWeeksAgo.toDate();
    }

    getSundayOfCurrentWeek(): Date {
        const sunday = moment()
            .startOf('week')
            .add(7, 'days');
        return sunday.toDate();
    }

    setMinimumPaxDate(): void {
        this.minimumPaxDate = this.paxOverviewParamsService.minimumPaxDate;
    }

    onGranularityChange(event: any): void {
        this.btnIsDoubleClicked = this.selectedGranularity === null;
        this.selectedGranularity = event.option || event.value;

        this.setDefaultPeriod();
        this.emitPeriod();
        this.emitGranularity();
    }

    emitGranularity(): void {
        this.onGranularitySelectionChange.emit(this.selectedGranularity);
    }

    emitPeriod(): void {
        if (!this.period?.startDate || !this.period?.endDate) {
            return;
        }

        this.paxOverviewParamsService.setStoredGranularity(this.selectedGranularity);
        this.paxOverviewParamsService.setStoredPeriod(this.period);

        this.onPeriodSelection.emit(this.period);
        this.helperService.detectChanges(this.cdr);
    }
}
