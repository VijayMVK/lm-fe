import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';

@Component({
    selector: 'jhi-pax-overview',
    templateUrl: './pax-overview.component.html',
    styleUrls: ['../../pax-management.scss']
})
export class PaxOverviewComponent implements OnInit {
    @Output() onViewConfiguration = new EventEmitter<IPaxOverviewSelection>();
    configuration: IPaxOverviewSelection;
    tabIndex: number;
    constructor() {}

    ngOnInit() {
        this.tabIndex = 0;
    }

    updateSelectedConfiguration(configuration: IPaxOverviewSelection): void {
        this.configuration = configuration;
    }

    emitConfiguration(configuration: IPaxOverviewSelection): void {
        this.onViewConfiguration.emit(configuration);
    }
}
