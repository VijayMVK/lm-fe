import { Component, Input, ViewChild } from '@angular/core';
import { PAX_BY_DESTINATION } from 'app/location-management/utils/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { PaxByDestinationGridComponent } from './pax-by-destination-grid/pax-by-destination-grid.component';

@Component({
    selector: 'jhi-pax-by-destination',
    templateUrl: './pax-by-destination.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxByDestinationComponent {
    @Input() configuration: IPaxOverviewSelection;
    @ViewChild('paxByDestinationGrid') paxByDestinationGrid: PaxByDestinationGridComponent;

    paxByDestination = PAX_BY_DESTINATION;
    period: IPaxPeriod;
    updateInProgress: boolean;
    granularity: any;

    constructor() {}

    updatePeriod(period: IPaxPeriod): void {
        this.updateInProgress = true;
        setTimeout(() => {
            this.period = period;
            this.updateInProgress = false;
        });
    }

    updateGranularity(granularity): void {
        this.granularity = granularity;
    }

    refreshGrid(): void {
        this.paxByDestinationGrid.refreshGrid();
    }
}
