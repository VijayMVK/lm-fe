import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepicker } from '@angular/material/datepicker';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MONTH_YEAR_FORMAT } from 'app/location-management/utils/datepicker-formats.constants';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { LocationSizeOverviewMassUpdateDialogComponent } from '../location-size-overview-mass-update-dialog/location-size-overview-mass-update-dialog.component';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { LocationSizeIncludePaxDialogComponent } from './location-size-include-pax-dialog/location-size-include-pax-dialog.component';
import { LocationSizeSpecificFiltersService } from '../../location-size-specific-filters.service';
import { PAX_ROLES } from 'app/location-management/utils/constants/user-types.constants';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { LOCATION_SIZE_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import {
    LOCATION_SIZE_DETAILED_VIEW_TOOLTIP,
    LOCATION_SIZE_FILTERED_VIEW_TOOLTIP
} from 'app/location-management/utils/location-management-messages.constants';
import { Router } from '@angular/router';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from '../../../utils/dayjs-date-adapter/dayjs-date-adapter';
import { LocationSizeDataMappingService } from '../location-size-overview-right-panel/location-size-data-mapping.service';
import * as fileSaver from 'file-saver';
import { LOCATION_SIZE_ALL_COLS } from '../location-size-overview-table/location-size-overview-table.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-overview-actions',
    templateUrl: './location-size-overview-actions.component.html',
    styleUrls: ['../../../location-management.scss'],
    providers: [
        {
            provide: DateAdapter,
            useClass: DayjsDateAdapter,
            deps: [MAT_DATE_LOCALE, MAT_DAYJS_DATE_ADAPTER_OPTIONS]
        },
        { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT }
    ]
})
export class LocationSizeOverviewActionsComponent implements OnInit {
    @Input() unitOfMeasure: string;

    private readonly destroyRef = inject(DestroyRef);

    LOCATION_SIZE_FILTERED_VIEW_TOOLTIP = LOCATION_SIZE_FILTERED_VIEW_TOOLTIP;
    LOCATION_SIZE_DETAILED_VIEW_TOOLTIP = LOCATION_SIZE_DETAILED_VIEW_TOOLTIP;
    selectedPeriod: Date;
    gridHasRows: boolean;
    exportParams: any;
    dialogWidth = '700px';
    paxIncludedDialogWidth = '500px';
    showInactive: boolean;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(
        public locationSizeOverviewDataService: LocationSizeOverviewDataService,
        public locationSizeSpecificFiltersService: LocationSizeSpecificFiltersService,
        public locationSizeOverviewService: LocationSizeOverviewService,
        private readonly locationSizeDataMappingService: LocationSizeDataMappingService,
        private parsingInProgressService: ParsingInProgressService,
        public paxPermissionService: PaxPermissionsService,
        public dialog: MatDialog,
        private router: Router
    ) {
        this.extractCurrentNavigation();
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.selectedPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(state.period);
        }
    }

    ngOnInit() {
        this.listenToExportParamsChange();
        this.setSelectedPeriod();
    }

    listenToExportParamsChange() {
        this.locationSizeOverviewDataService
            .getExportDataSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
                this.showInactive = resp.showInactive;
            });
    }

    setSelectedPeriod() {
        if (this.selectedPeriod) {
            return;
        }
        this.selectedPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date());
    }

    exportExcel(filtersEnabled: boolean): void {
        const requestParams = this.exportParams;

        requestParams.filtersEnabled = filtersEnabled;
        requestParams.uom = this.unitOfMeasure;
        const mostPermissivePaxRole = this.paxPermissionService.getMostPermissiveRoleAvailable();
        const displayPaxDialog = !!mostPermissivePaxRole && PAX_ROLES.includes(mostPermissivePaxRole.value);
        if (!this.showInactive) {
            requestParams.specificFilters = this.locationSizeSpecificFiltersService.addSpecificFilters();
        }

        if (displayPaxDialog) {
            this.dialog
                .open(LocationSizeIncludePaxDialogComponent, {
                    width: this.paxIncludedDialogWidth,
                    autoFocus: false,
                    restoreFocus: false
                })
                .afterClosed()
                .subscribe(resp => {
                    if (resp !== undefined) {
                        requestParams.paxIncluded = resp;
                        this.displayParsingInProgressDialog();
                        this.launchExport(requestParams, fileSaver);
                    }
                });
        } else {
            this.displayParsingInProgressDialog();
            this.launchExport(requestParams, fileSaver);
        }
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
    }

    private launchExport(requestParams: any, fileSaver: any) {
        if (!requestParams?.filtersEnabled) {
            const filterFields = LOCATION_SIZE_ALL_COLS?.map(col => col.filterField)?.filter(Boolean);

            Object.keys(requestParams)?.forEach(key => {
                if (key?.toLowerCase()?.includes('ids') || filterFields?.includes(key)) {
                    delete requestParams[key];
                }
            });
        }

        this.locationSizeOverviewService.exportExcel(requestParams).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    updateModel(eventValue, datepicker: MatDatepicker<Date>) {
        this.selectedPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(eventValue?.$d);
        datepicker.close();
        this.locationSizeOverviewDataService.setSelectedPeriod(this.selectedPeriod);
    }

    openMassUpdateDialog(): void {
        this.dialog.open(LocationSizeOverviewMassUpdateDialogComponent, {
            panelClass: 'update-dialog-panel',
            width: this.dialogWidth,
            disableClose: true,
            data: { unitOfMeasure: this.unitOfMeasure }
        });
    }
}
