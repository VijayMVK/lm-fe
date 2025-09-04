import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ILocationKPI, LocationKPI } from 'app/location-management/models/location-kpi.model';
import { LocationManagementOverviewDataService } from '../../location-management-overview-data.service';
import { LocationManagementOverviewService } from '../../location-management-overview.service';
import {
    DRAFT_REQUESTS_KPI,
    PENDING_APPROVAL_REQUESTS_KPI,
    REJECTED_RETURNED_REQUESTS_KPI,
    SUBMITTED_REQUESTS_KPI,
    TOTAL_LOCATIONS_KPI
} from './location-management-overview-kpis-constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-overview-interactive-kpis',
    templateUrl: './location-management-overview-interactive-kpis.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationManagementOverviewInteractiveKpisComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    TOTAL_LOCATIONS_KPI = TOTAL_LOCATIONS_KPI;
    SUBMITTED_REQUESTS_KPI = SUBMITTED_REQUESTS_KPI;
    DRAFT_REQUESTS_KPI = DRAFT_REQUESTS_KPI;
    PENDING_APPROVAL_REQUESTS_KPI = PENDING_APPROVAL_REQUESTS_KPI;
    REJECTED_RETURNED_REQUESTS_KPI = REJECTED_RETURNED_REQUESTS_KPI;
    locationsWithWarningsKpi = 'locationsWithWarningsKpi';

    kpiInfo: ILocationKPI;
    selectedKPI: string;

    constructor(
        private locationManagementOverviewService: LocationManagementOverviewService,
        private locationManagementOverviewDataService: LocationManagementOverviewDataService
    ) {
        this.kpiInfo = new LocationKPI(0, 0, 0, 0, 0, 0, 0, 0);
    }

    ngOnInit() {
        this.getKpiInfo();
        this.listenToKPIChanges();
    }

    private getKpiInfo(): void {
        this.locationManagementOverviewService.getKpiInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(res => {
            this.kpiInfo = res.body;
        });
    }

    listenToKPIChanges(): void {
        this.locationManagementOverviewDataService.getTableParamsSubject().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!!resp && !!resp.warnings) {
                this.selectedKPI = this.locationsWithWarningsKpi;
            } else {
                this.selectedKPI = resp;
            }
        });
    }

    isKPISelected(statusList: any): boolean {
        return this.selectedKPI === statusList;
    }

    getLocationsWithWarnings(): void {
        this.getKpiInfo();
        const params = {
            warnings: true
        };
        this.locationManagementOverviewDataService.setTableParamsSubject(params);
    }

    getLocationsByKpiStatus(statusList: string[]): void {
        this.getKpiInfo();
        this.locationManagementOverviewDataService.setTableParamsSubject(statusList);
    }
}
