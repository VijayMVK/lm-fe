import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { LocationManagementOverviewDataService } from '../../location-management-overview-data.service';
import { LocationManagementOverviewService } from '../../location-management-overview.service';
import { LocationManagementPermissionsService } from '../../../utils/location-management-permissions.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { LOCATION_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-overview-actions',
    templateUrl: './location-management-overview-actions.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationManagementOverviewActionsComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    @Input() unitOfMeasure: string;

    exportStandardView = 'exportStandardView';
    exportDetailedView = 'exportDetailedView';

    gridHasRows: boolean;
    exportParams: any;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;
    isGuest: boolean;

    constructor(
        private readonly locationManagementOverviewService: LocationManagementOverviewService,
        private readonly locationManagementOverviewDataService: LocationManagementOverviewDataService,
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        private readonly parsingInProgressService: ParsingInProgressService
    ) {}

    ngOnInit() {
        this.checkIfGuest();
        this.listenToExportParamsChange();
    }

    private checkIfGuest(): void {
        this.isGuest = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_GUEST);
    }

    listenToExportParamsChange() {
        this.locationManagementOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(exportMethod: string): void {
        const { locationIds, ...requestParams } = this.exportParams;
        requestParams.uom = this.unitOfMeasure;

        this.displayParsingInProgressDialog();
        this.locationManagementOverviewService[exportMethod](requestParams, locationIds).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(LOCATION_CAROUSEL_ITEMS);
    }

    newLocationTooltip(): string {
        return this.isHavingCompanies() ? 'New Location' : 'No companies assigned to your user';
    }

    isHavingCompanies(): boolean {
        return this.locationManagementPermissionsService.isHavingCompanies();
    }
}
