import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {CompanyKPI, ICompanyKPI} from 'app/location-management/models/company-kpi.model';
import {CompanyManagementOverviewDataService} from '../company-management-overview-data.service';
import {CompanyManagementOverviewService} from '../company-management-overview.service';
import {
  DRAFT_REQUESTS_KPI,
  SUBMITTED_REQUESTS_KPI,
  TOTAL_COMPANIES_KPI
} from './company-management-overview-kpis-constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-overview-interactive-kpis',
    templateUrl: './company-management-overview-interactive-kpis.component.html',
    styleUrls: ['../../location-management.scss']
})
export class CompanyManagementOverviewInteractiveKpisComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    TOTAL_COMPANIES_KPI = TOTAL_COMPANIES_KPI;
    SUBMITTED_REQUESTS_KPI = SUBMITTED_REQUESTS_KPI;
    DRAFT_REQUESTS_KPI = DRAFT_REQUESTS_KPI;

    kpiInfo: ICompanyKPI;
    selectedKPIList: string[];

    constructor(
        private companyManagementOverviewService: CompanyManagementOverviewService,
        private companyManagementOverviewDataService: CompanyManagementOverviewDataService
    ) {
        this.kpiInfo = new CompanyKPI(0, 0, 0, 0, 0);
    }

    ngOnInit() {
        this.getKpiInfo();
        this.listenToKPIChanges();
    }

    private getKpiInfo(): void {
        this.companyManagementOverviewService.getKpiInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.kpiInfo = resp.body;
        });
    }

    listenToKPIChanges(): void {
        this.companyManagementOverviewDataService.getCurrentKpiStatusList().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: string[]) => {
            this.selectedKPIList = resp;
        });
    }

    getCompaniesByKpiStatus(statusList: string[]): void {
        this.getKpiInfo();
        this.companyManagementOverviewDataService.setCurrentKpiStatusList(statusList);
    }
}
