import { Component, Input, ViewChild } from '@angular/core';
import { PAX_BY_TERMINAL } from 'app/location-management/utils/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { PaxByTerminalGridComponent } from './pax-by-terminal-grid/pax-by-terminal-grid.component';

@Component({
    selector: 'jhi-pax-by-terminal',
    templateUrl: './pax-by-terminal.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxByTerminalComponent {
    @Input() configuration: IPaxOverviewSelection;
    @ViewChild('paxByTerminalGrid') paxByTerminalGrid: PaxByTerminalGridComponent;

    paxByTerminal = PAX_BY_TERMINAL;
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
        this.paxByTerminalGrid?.refreshGrid();
    }
}
