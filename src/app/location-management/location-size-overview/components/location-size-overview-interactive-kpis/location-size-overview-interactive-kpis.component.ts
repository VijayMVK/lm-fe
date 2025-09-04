import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { ILocationSizeKPI, LocationSizeKPI } from 'app/location-management/models/location-size-kpi.model';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { Router } from '@angular/router';
import { SQM_VALUE } from 'app/location-management/units-of-measure/units-of-measure.constants';
import { LocationSizeDataMappingService } from '../location-size-overview-right-panel/location-size-data-mapping.service';
import { _isEmpty } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-overview-interactive-kpis',
    templateUrl: './location-size-overview-interactive-kpis.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationSizeOverviewInteractiveKpisComponent implements OnInit {
    @Input() unitOfMeasure: string;

    private readonly destroyRef = inject(DestroyRef);

    SQM_VALUE = SQM_VALUE;
    kpiInfo: ILocationSizeKPI;
    selectedKPI: string;
    noSqmKpi = 'noSqmKpi';
    allActiveLocationsKpi = 'allActiveLocationsKpi';
    locationsWithWarningsKpi = 'locationsWithWarningsKpi';
    selectedPeriod: Date;

    constructor(
        private readonly locationSizeDataMappingService: LocationSizeDataMappingService,
        public locationSizeOverviewService: LocationSizeOverviewService,
        public locationSizeOverviewDataService: LocationSizeOverviewDataService,
        public datePipe: DatePipe,
        public router: Router
    ) {
        this.kpiInfo = new LocationSizeKPI(0, 0, 0, 0, 0);
        this.extractCurrentNavigation();
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.selectedPeriod = state.period;
        }
    }

    ngOnInit() {
        this.getKpiInfo();
        this.listenToKPIChanges();
        this.listenToPeriodChanges();
        this.listenToKpisRefresh();
    }

    getKpiInfo(): void {
        const params = {
            period: this.datePipe.transform(this.selectedPeriod || this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date()), 'dd/MM/yyyy')
        };
        this.locationSizeOverviewService.getKpiInfo(params).subscribe(res => {
            this.kpiInfo = res.body;
        });
    }

    isKPISelected(kpi: string): boolean {
        return this.selectedKPI === kpi;
    }

    listenToPeriodChanges(): void {
        this.locationSizeOverviewDataService
            .getSelectedPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: Date) => {
                this.selectedPeriod = resp;
                this.getKpiInfo();
            });
    }

    listenToKPIChanges(): void {
        this.locationSizeOverviewDataService
            .getTableParamsSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: any) => {
                if (!resp) {
                    return;
                }

                if (!!resp && _isEmpty(resp)) {
                    this.selectedKPI = this.allActiveLocationsKpi;
                } else if (!!resp && resp.totalSqm === null) {
                    this.selectedKPI = this.noSqmKpi;
                } else if (!!resp && !!resp.warnings) {
                    this.selectedKPI = this.locationsWithWarningsKpi;
                } else {
                    this.selectedKPI = null;
                }
            });
    }

    listenToKpisRefresh(): void {
        this.locationSizeOverviewDataService
            .getKpisRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getKpiInfo();
            });
    }

    getLocationsWithWarnings(): void {
        this.getKpiInfo();
        const params = {
            warnings: true
        };
        this.locationSizeOverviewDataService.setTableParamsSubject(params);
    }

    getLocationsWithNoSqm(): void {
        this.getKpiInfo();
        const params = {
            totalSqm: null
        };
        this.locationSizeOverviewDataService.setTableParamsSubject(params);
    }
}
