import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { IOrganicGrowthFilterType } from 'app/location-management/utils/organic-growth-filter-type.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { IOrganicGrowthPeriod } from 'app/location-management/models/organic-growth.model';
import { IRequestParameter } from 'app/location-management/models/organic-growth-general-info.model';
import { MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { ORGANIC_GROWTH_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { REPORT_DOWNLOAD_ERROR_MESSAGE } from 'app/location-management/utils/location-management-messages.constants';
import { OrganicGrowthUtilsService } from '../organic-growth-utils.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-organic-growth-overview-actions',
    templateUrl: './organic-growth-overview-actions.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class OrganicGrowthOverviewActionsComponent implements OnInit {
    selectedPeriodControl: FormControl;
    filterTypeControl: FormControl;
    periods: IOrganicGrowthPeriod[] = [];
    filterTypes: IOrganicGrowthFilterType[];
    defaultOptionName = 'All Locations';
    requestParam: IRequestParameter = <IRequestParameter>{};
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly organicGrowthOverviewDataService: OrganicGrowthOverviewDataService,
        private readonly alertService: AlertService,
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        private readonly organicGrowthUtilsService: OrganicGrowthUtilsService
    ) { }

    ngOnInit() {
        this.instantiateControls();
        this.listenToPeriodChanges();
        this.listenToFilterTypeChanges();
        this.listenToExportParamsChange();
        this.listenToPeriodRefreshChanges();
        this.getOGPeriods();
        this.getFilterTypeOptions();
    }

    private instantiateControls(): void {
        this.filterTypeControl = new FormControl();
        this.selectedPeriodControl = new FormControl();
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(ORGANIC_GROWTH_CAROUSEL_ITEMS);
    }

    private listenToFilterTypeChanges(): void {
        this.filterTypeControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: number) => {
            this.organicGrowthOverviewDataService.setCurrentFilterType(resp);
        });
    }

    private listenToPeriodChanges(): void {
        this.selectedPeriodControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: IOrganicGrowthPeriod) => {
            this.organicGrowthOverviewDataService.setCurrentPeriod(resp);
        });
    }

    listenToPeriodRefreshChanges(): void {
        this.organicGrowthOverviewDataService
            .getRefreshedPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(periodId => {
                this.getOGPeriods(periodId);
            });
    }

    listenToExportParamsChange() {
        this.organicGrowthOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestParam = resp ?? <IRequestParameter>{};
            });
    }

    exportExcel(): void {
        this.displayParsingInProgressDialog();
        const exportParams: IRequestParameter = this.requestParam.exportParams;

        this.organicGrowthOverviewService
            .exportExcel(exportParams, this.requestParam?.ids)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: (resp) => {
                        const blob = new Blob([resp.body], { type: 'octet/stream' });
                        const filename = resp.headers.get('filename');
                        const downloadFile = fileSaver.saveAs(blob, filename);
                        window.open(downloadFile, '_self');
                        this.parsingInProgressDialogRef.close();
                    },
                    error: (error: HttpErrorResponse) => {
                        this.parsingInProgressDialogRef.close();
                        try {
                            const reader = new FileReader();
                            reader.onload = () => {
                                this.displayAlertByReaderText(reader);
                            };
                            reader.readAsText(error.error);
                        } catch (error) {
                            console.error(error);
                            this.alertService.error(REPORT_DOWNLOAD_ERROR_MESSAGE, null, null);
                        }
                    }
                }
            );
    }

    displayAlertByReaderText(reader: FileReader) {
        const errText = reader?.result as string;
        this.alertService.error(errText ?? REPORT_DOWNLOAD_ERROR_MESSAGE, null, null);
    }

    private getFilterTypeOptions(): void {
        this.organicGrowthOverviewService
            .getFilterTypes()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.filterTypes = resp.body;
                const defaultValue = resp.body.find(filter => filter.name === this.defaultOptionName).id;
                this.filterTypeControl.setValue(defaultValue);
            });
    }

    private getOGPeriods(periodId?: number) {
        this.periods = [];
        this.organicGrowthOverviewService
            .getPeriods()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.periods = this.organicGrowthUtilsService.sortPeriods(resp);
                this.setDefaultPeriod(periodId);
            });
    }

    private setDefaultPeriod(periodId?: number) {
        let selectedPeriod: IOrganicGrowthPeriod;
        if (periodId) {
            selectedPeriod = this.periods?.find(period => period?.id === periodId);
        } else {
            const dayOfMonth = new Date().getDate();
            const sortedById = [...this.periods]?.sort((a, b) => b?.id - a?.id);
            selectedPeriod = dayOfMonth >= 1 && dayOfMonth <= 7 ? sortedById[1] : sortedById[0];
        }
        this.selectedPeriodControl.setValue(selectedPeriod);
    }
}