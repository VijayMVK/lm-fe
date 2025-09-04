import { DatePipe } from '@angular/common';
import { AfterContentChecked, ChangeDetectorRef, Component, DestroyRef, inject, Inject, Input, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';

import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from '../../../utils/dayjs-date-adapter/dayjs-date-adapter';
import { MONTH_YEAR_FORMAT } from 'app/location-management/utils/datepicker-formats.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { FILE_STATUS } from 'app/location-management/utils/upload-file-status.constants';
import { DROPDOWN_LIST_SIZE } from '../../../utils/constants/pagination.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { PreventUnwantedKeysDirective } from 'app/location-management/utils/directives/prevent-unwanted-keys.directive';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewMassUpdateDialogService } from './location-size-overview-mass-update-dialog.service';
import { LOCATION_SIZE_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatDatepicker } from '@angular/material/datepicker';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-overview-mass-update-dialog',
    templateUrl: './location-size-overview-mass-update-dialog.component.html',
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
export class LocationSizeOverviewMassUpdateDialogComponent implements OnInit, AfterContentChecked {
    @ViewChild('massUpdateForm', {static: true}) massUpdateForm: NgForm;
    @ViewChild('fileInput') fileInput: Input;

    private readonly destroyRef = inject(DestroyRef);

    FILE_STATUS = FILE_STATUS;
    LOCATION_SIZE_CAROUSEL_ITEMS = LOCATION_SIZE_CAROUSEL_ITEMS;

    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;
    subregions: IRegion[] = [];
    visibleSubregions: IRegion[] = [];
    companies: ICompany[];
    visibleCompanies: ICompany[];
    selectedSubregion: IRegion;
    selectedCompany: ICompany;
    selectedPeriod: Date;
    currentPeriod: Date;
    oneYearInAdvance: Date;
    fileId: number;
    doneParsing: boolean;
    fileStatus: string;
    fileSummary: any;
    atLeastOneSuccessfulFile: boolean;
    unitOfMeasure: string;

    constructor(
        private locationSizeOverviewMassUpdateDialogService: LocationSizeOverviewMassUpdateDialogService,
        public locationSizeOverviewDataService: LocationSizeOverviewDataService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        private dialogRef: MatDialogRef<LocationSizeOverviewMassUpdateDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { unitOfMeasure: string },
        private parsingInProgressService: ParsingInProgressService,
        private helperService: HelperService,
        private cdr: ChangeDetectorRef,
        private datePipe: DatePipe,
        public dialog: MatDialog
    ) {}

    ngOnInit() {
        const today = new Date();
        this.currentPeriod = getFirstDayOfMonth(new Date());
        this.oneYearInAdvance = getFirstDayOfMonth(new Date(today.getFullYear() + 1, today.getMonth() + 1));
        this.getSubregions();
        this.unitOfMeasure = this.data.unitOfMeasure;
    }

    ngAfterContentChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    getSubregions(): void {
        this.locationSizeOverviewMassUpdateDialogService.getSubregions().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.subregions = this.helperService.addLabelToElements(resp.body, ['code', 'name'], 'shortName');
            if (this.hasOnlyOneSubregion()) {
                this.selectedSubregion = this.subregions[0];
                this.getCompaniesBySubregion();
            }
        });
    }

    getCompaniesBySubregion(): void {
        const params = {
            subregionId: this.selectedSubregion.id
        };
        this.selectedCompany = null;
        this.locationSizeOverviewMassUpdateDialogService.getCompanies(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCompany()) {
                this.selectedCompany = this.companies[0];
            }
        });
    }

    hasOnlyOneSubregion(): boolean {
        return !!this.subregions && this.subregions.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return !!this.companies && this.companies.length === 1;
    }

    updateModel(eventValue: Date, datepicker: MatDatepicker<Date>) {
        this.selectedPeriod = eventValue;
        datepicker.close();
    }

    isFormValid(): boolean {
        return this.massUpdateForm.valid;
    }

    downloadTemplate(): void {
        const params = {
            period: this.datePipe.transform(this.selectedPeriod, 'dd/MM/yyyy'),
            subregionId: this.selectedSubregion.id,
            companyId: this.selectedCompany.id,
            uom: this.unitOfMeasure
        };

        this.displayParsingInProgressDialog();
        this.locationSizeOverviewMassUpdateDialogService.downloadTemplate(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    uploadTemplate(event: any): void {
        const file = event.target.files[0];

        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = () => {
            const params = {
                subregionId: this.selectedSubregion.id,
                companyId: this.selectedCompany.id,
                period: this.datePipe.transform(this.selectedPeriod, 'dd/MM/yyyy'),
                uom: this.unitOfMeasure
            };

            const body = {
                content: typeof reader?.result === 'string' ? reader.result.toString().split(',')[1] : '',
                contentType: file.type,
                fileName: file.name
            };

            this.locationSizeOverviewMassUpdateDialogService.uploadTemplate(params, body).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                this.fileId = resp.body;
                this.doneParsing = false;
                this.fileSummary = null;
                this.processUploadedFile();
                this.displayParsingInProgressDialog();
            });
        };
    }

    processUploadedFile(): void {
        this.locationSizeOverviewMassUpdateDialogService.processUploadedFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.getUploadedFileStatus();
        });
    }

    getUploadedFileStatus(): void {
        this.locationSizeOverviewMassUpdateDialogService.getFileStatus(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((res: any) => {
            if (!res.uploadFile) {
                this.fileSummary = null;
                this.parsingInProgressDialogRef.close();
            } else {
                this.fileSummary = res;
                if (this.fileSummary.uploadFile.fileStatus.name === 'New') {
                    setTimeout(() => {
                        this.getUploadedFileStatus();
                    }, 10000);
                } else {
                    this.doneParsing = true;
                    this.parsingInProgressDialogRef.close();
                    this.fileStatus = this.fileSummary.uploadFile.fileStatus.name;
                    this.fileInput['nativeElement'].value = null;
                    if ([FILE_STATUS.SUCCESS, FILE_STATUS.PARTIAL].includes(this.fileStatus)) {
                        this.atLeastOneSuccessfulFile = true;
                    }
                }
            }
        });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
    }

    refreshTableRows(): void {
        this.locationSizeOverviewDataService.setTableRowsRefresh();
    }

    refreshKpis(): void {
        this.locationSizeOverviewDataService.setKpisRefresh();
    }

    onCompaniesSearch(event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const autocompleteListSize = DROPDOWN_LIST_SIZE;
        const query = event.target.value;

        this.visibleCompanies = this.companies
            .filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
            .slice(0, autocompleteListSize);
    }

    onSubregionsSearch(event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const autocompleteListSize = DROPDOWN_LIST_SIZE;
        const query = event.target.value;

        this.visibleSubregions = this.subregions
            .filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
            .slice(0, autocompleteListSize);
    }

    onCompaniesBlur(): void {
        if (typeof this.selectedCompany === 'string') {
            delete this.selectedCompany;
        }
    }

    onSubregionsBlur(): void {
        if (typeof this.selectedSubregion === 'string') {
            delete this.selectedSubregion;
        }
    }

    searchDisplayFn(option: any): string | undefined {
        return option ? (option['label'] ?? option['description']) ?? option['name'] : undefined;
    }

    close(): void {
        if (this.atLeastOneSuccessfulFile) {
            this.refreshTableRows();
            this.refreshKpis();
        }
        this.dialogRef.close();
    }
}