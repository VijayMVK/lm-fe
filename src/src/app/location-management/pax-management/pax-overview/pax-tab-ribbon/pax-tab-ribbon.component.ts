import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';

@Component({
    selector: 'jhi-pax-tab-ribbon',
    templateUrl: './pax-tab-ribbon.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxTabRibbonComponent {
    @Input() configuration: IPaxOverviewSelection;
    @Input() paxDataType;
    @Output() onPeriodUpdate: EventEmitter<IPaxPeriod> = new EventEmitter();
    @Output() onGridRefresh: EventEmitter<void> = new EventEmitter();
    @Output() onGranularityUpdate: EventEmitter<any> = new EventEmitter();

    period: IPaxPeriod;
    granularity: any;

    constructor() {}

    updatePeriod(period: IPaxPeriod): void {
        this.period = period;
        this.onPeriodUpdate.emit(period);
    }

    updateGranularity(granularity: any): void {
        this.granularity = granularity;
        this.onGranularityUpdate.emit(granularity);
    }

    emitRefreshGrid(): void {
        this.onGridRefresh.emit();
    }
}
