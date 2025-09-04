import {AfterViewChecked, ChangeDetectorRef, Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {ICompanyGeneralInfo} from 'app/location-management/models/company-general-info.model';
import {ILocationGeneralInfo} from 'app/location-management/models/location-general-info.model';
import {LocationManagementTrackByService} from 'app/location-management/utils/location-management-track-by.service';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { COMPANY_MANAGEMENT_OVERVIEW_LOCATIONS_DIALOG_COLUMNS } from './company-management-overview-locations-dialog.constants';
import { ICompanyManagementLocationsDialogData } from 'app/location-management/models/company-management-location-dialog-data.model';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-company-management-overview-locations-dialog',
    templateUrl: './company-management-overview-locations-dialog.component.html',
    styleUrls: ['../../location-management.scss']
})
export class CompanyManagementOverviewLocationsDialogComponent implements OnInit, AfterViewChecked {
    tableColumns: IGridColumn[];
    company: ICompanyGeneralInfo;
    requestStatus: string;
    loading$ = new BehaviorSubject<boolean>(false);
    tableRows: ILocationGeneralInfo[];

    constructor(
        private readonly cdr: ChangeDetectorRef,
        private readonly helperService: HelperService,
        private readonly router: Router,
        @Inject(MAT_DIALOG_DATA) private readonly data: ICompanyManagementLocationsDialogData,
        private readonly dialogRef: MatDialogRef<CompanyManagementOverviewLocationsDialogComponent>,
        public readonly locationManagementTrackByService: LocationManagementTrackByService
    ) {}

    ngOnInit() {
        queueMicrotask(() => this.loading$.next(true));
        this.tableColumns = COMPANY_MANAGEMENT_OVERVIEW_LOCATIONS_DIALOG_COLUMNS;
        this.company = this.data.company;
        this.tableRows = this.mapResponseToTableRows(this.data.locations);
        queueMicrotask(() => this.loading$.next(false));
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    private mapResponseToTableRows(body: ILocationGeneralInfo[]): ILocationGeneralInfo[] {
        const clusterColumn: IGridColumn = this.tableColumns.find((c: IGridColumn) => c.field === 'cluster');
        const divisionColumn: IGridColumn = this.tableColumns.find((c: IGridColumn) => c.field === 'division');
        const countryColumn: IGridColumn = this.tableColumns.find((c: IGridColumn) => c.field === 'country');

        return body.map(row => {
            if(row?.cluster) {
                row.cluster.label = this.helperService.setLabelOnEntity(row.cluster, clusterColumn.labelComposition);
            }
            if (row?.division) {
                row.division.label = this.helperService.setLabelOnEntity(row.division, divisionColumn.labelComposition);
            }
            if (row?.country) {
                row.country.label = this.helperService.setLabelOnEntity(row.country, countryColumn.labelComposition);
            }
            return row;
        });
    }

    routeToViewPage(location: ILocationGeneralInfo): void {
        this.router.navigate([`location-management/locations/view/${location.id}`]);
        this.close();
    }

    close() {
        this.dialogRef.close();
    }
}
