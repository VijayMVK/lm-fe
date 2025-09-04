import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, HostListener, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm, FormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { PAX_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { PAX_DATA_TYPE_OPTIONS } from 'app/location-management/utils/pax-data-type-options.constants';
import { PAX_GRANULARITY_OPTIONS, MAX_MONTHS_RANGE } from 'app/location-management/utils/pax-granularity-options.constants';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { FILE_STATUS } from 'app/location-management/utils/upload-file-status.constants';
import { USER_ROLE_TYPES } from '../../../../../utils/constants/user-types.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { Calendar } from 'primeng/calendar';
import { PaxOverviewParamsService } from '../../../pax-overview-params.service';
import { PaxOverviewService } from '../../../pax-overview.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { IPaxData, IPaxTemplateParameter } from 'app/location-management/utils/pax-configuration-selection.model';
import * as fileSaver from 'file-saver';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-pax-data-upload-validation',
    templateUrl: './pax-data-upload-validation.component.html',
    styleUrls: ['../../../../../pax-management.scss']
})
export class PaxDataUploadValidationComponent implements OnInit {
    @ViewChild('fileInput', { static: true }) fileInput;
    @ViewChild('massUpdateForm', { static: true }) massUpdateForm: NgForm;
    @ViewChild('fromCalendar') fromCalendar: Calendar;
    @ViewChild('toCalendar') toCalendar: Calendar;

    private readonly destroyRef = inject(DestroyRef);
    
    @HostListener('window:visibilitychange')
    handleVisibilityChange() {
        if (document.visibilityState === 'hidden') {
            const fromCalendarInput = this.fromCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            const toCalendarInput = this.toCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            if (fromCalendarInput) {
                fromCalendarInput.blur();
            }
            if (toCalendarInput) {
                toCalendarInput.blur();
            }
        }
    }
    @Input() showUpload: boolean;
    @Input() formGroup: FormGroup;
    @Input() public data: { configuration: IPaxOverviewSelection; paxDataType: IPaxData; dataGranularity: IPaxData };
    @Output() onFormUpdate: EventEmitter<FormGroup> = new EventEmitter();
    @Output() onFileUpdate: EventEmitter<boolean> = new EventEmitter();

    granularityOptions = PAX_GRANULARITY_OPTIONS;
    FILE_STATUS = FILE_STATUS;
    subregions: IRegion[];
    countries: ICountry[];
    companies: ICompany[];
    paxDataType: IPaxData;
    paxDataTypeOptions = PAX_DATA_TYPE_OPTIONS;
    dateValidation = {
        minStartDate: null,
        maxStartDate: null,
        minEndDate: null,
        maxEndDate: null,
    };

    doneParsing: boolean;
    fileStatus: string;
    fileSummary: any;
    fileId: number;
    atLeastOneSuccessfulFile: boolean;
    allSubregionsAreSelected: boolean;
    allCountriesAreSelected: boolean;
    allCompaniesAreSelected: boolean;
    minimumPaxDate: Date;
    configuration: IPaxOverviewSelection;
    threeMonthsAgo: Date;
    threeMonthsInFuture: Date;
    isContributor: boolean;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent>;

    constructor(
        private readonly parsingInProgressService: ParsingInProgressService,
        public paxOverviewParamsService: PaxOverviewParamsService,
        public paxPermissionsService: PaxPermissionsService,
        private readonly paxOverviewService: PaxOverviewService,
        private readonly helperService: HelperService,
        private readonly cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.assignvalues();
        this.preselectSubregion();
        this.setMinimumPaxDate();
        this.computeCalendarMinMaxDates();
        this.determineRole();
        this.listenToFormChange();
        this.updateStartDateLimits();
        this.updateEndDateLimits();
        this.checkIfAllSubregionsSelected();
        this.checkIfAllCountriesSelected();
        this.checkIfAllCompaniesSelected();
    }

    private assignvalues(): void {
        this.configuration = this.data.configuration;
        this.subregions = this.data.configuration.subregions;
        this.countries = this.data.configuration.countries;
        this.companies = this.data.configuration.companies;
        this.paxDataType = this.data.paxDataType;
        if (this.showUpload) {
            this.formGroup.disable();
        } else {
            this.formGroup.enable();
        }
    }

    private listenToFormChange(): void {
        this.formGroup.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.onFormUpdate.emit(this.formGroup);
        });
        this.formGroup?.get('startDate')?.valueChanges?.pipe(takeUntilDestroyed(this.destroyRef))?.subscribe(() => {
            this.updateEndDateLimits();
        });

        this.formGroup?.get('endDate')?.valueChanges?.pipe(takeUntilDestroyed(this.destroyRef))?.subscribe(() => {
            this.updateStartDateLimits();
        });
    }

    get paxFormControl() {
        return this.formGroup.controls;
    }

    ngAfterViewInit() {
        const fromCalendarInput = this.fromCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        const toCalendarInput = this.toCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        fromCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                fromCalendarInput.blur();
            }
        });
        toCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                toCalendarInput.blur();
            }
        });
    }

    private preselectSubregion(): void {
        if (this.hasOnlyOneSubregion()) {
            this.paxFormControl.selectedSubregions.setValue(this.subregions);
            this.preselectCountries();
        }
    }

    private preselectCountries(): void {
        if (this.hasOnlyOneCountry()) {
            this.paxFormControl.selectedCountries.setValue(this.countries);
            this.preselectCompanies();
        }
    }

    private preselectCompanies(): void {
        if (this.hasOnlyOneCompany()) {
            this.paxFormControl.selectedCompanies.setValue(this.companies);
        }
    }

    setMinimumPaxDate(): void {
        this.minimumPaxDate = this.paxOverviewParamsService.minimumPaxDate;
    }

    computeCalendarMinMaxDates(): void {
        this.compute3MonthsAgoDate();
        this.compute3MonthsInFutureDate();
    }

    private compute3MonthsInFutureDate(): void {
        this.threeMonthsInFuture = new Date();
        this.threeMonthsInFuture.setMonth(this.threeMonthsInFuture.getMonth() + 3);
        this.threeMonthsInFuture.setHours(0, 0, 0, 0);
    }

    private compute3MonthsAgoDate(): void {
        this.threeMonthsAgo = new Date();
        this.threeMonthsAgo.setDate(1);
        this.threeMonthsAgo.setMonth(this.threeMonthsAgo.getMonth() - 3);
        this.threeMonthsAgo.setHours(0, 0, 0, 0);
    }

    determineRole(): void {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        this.isContributor = [USER_ROLE_TYPES.PAX_CONTRIBUTOR].includes(mostPermissiveRole.value);
    }

    getParams(): IPaxTemplateParameter {
        const period: IPaxPeriod = { startDate: this.paxFormControl.startDate.value, endDate: this.paxFormControl.endDate.value };
        const granularity: IPaxData = this.paxFormControl.granularity.value;
        return {
            subregionIds: this.paxFormControl.selectedSubregions.value.map(subregion => subregion.id),
            countryIds: this.paxFormControl.selectedCountries.value.map(country => country.id),
            companyIds: this.paxFormControl.selectedCompanies.value.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(period, granularity),
            isTerminalShop: this.paxOverviewParamsService.getIsPaxByTerminalParam(this.paxDataType),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(granularity)
        };
    }

    onDateSelection(): void {
        this.helperService.detectChanges(this.cdr);
    }

    hasOnlyOneSubregion(): boolean {
        return this.subregions && this.subregions.length === 1;
    }

    hasOnlyOneCountry(): boolean {
        return this.countries && this.countries.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return this.companies && this.companies.length === 1;
    }

    onSubregionChange(): void {
        this.allSubregionsAreSelected = _isEqual(this.paxFormControl.selectedSubregions.value, this.subregions);
    }

    onCountryChange(): void {
        this.allCountriesAreSelected = _isEqual(this.paxFormControl.selectedCountries.value, this.countries);
    }

    onCompanyChange(): void {
        this.allCompaniesAreSelected = _isEqual(this.paxFormControl.selectedCompanies.value, this.companies);
    }

    clearSelectedCountries(): void {
        this.paxFormControl.selectedCountries.setValue([]);
        this.clearSelectedCompanies();
    }

    clearSelectedCompanies(): void {
        this.paxFormControl.selectedCompanies.setValue([]);
    }

    updateCountriesPossibleOptions(): void {
        const selectedSubregionIds = this.paxFormControl.selectedSubregions.value.map(subregion => subregion.id);
        this.countries = this.configuration.countries.filter((country: ICountry) =>
            country.subregionIds.some(subregionId => selectedSubregionIds.includes(subregionId))
        );
    }

    updateCompaniesPossibleOptions(): void {
        const selectedCountriesIds = this.paxFormControl.selectedCountries.value.map(country => country.id);
        const selectedSubregionIds = this.paxFormControl.selectedSubregions.value.map(subregion => subregion.id);
        this.companies = this.configuration.companies.filter(
            company => selectedCountriesIds.includes(company.countryId) && selectedSubregionIds.includes(company.subregionId)
        );
    }

    selectDeselectAllSubregions(): void {
        if (this.allSubregionsAreSelected) {
            this.allSubregionsAreSelected = false;
            this.clearSelectedCountries();
            this.paxFormControl.selectedSubregions.setValue([]);
        } else {
            this.allSubregionsAreSelected = true;
            this.paxFormControl.selectedSubregions.setValue(this.subregions);
        }
    }

    selectDeselectAllCountries(): void {
        if (this.allCountriesAreSelected) {
            this.allCountriesAreSelected = false;
            this.clearSelectedCompanies();
            this.paxFormControl.selectedCountries.setValue([]);
        } else {
            this.allCountriesAreSelected = true;
            this.paxFormControl.selectedCountries.setValue(this.countries);
        }
    }

    selectDeselectAllCompanies(): void {
        if (this.allCompaniesAreSelected) {
            this.allCompaniesAreSelected = false;
            this.paxFormControl.selectedCompanies.setValue([]);
        } else {
            this.allCompaniesAreSelected = true;
            this.paxFormControl.selectedCompanies.setValue(this.companies);
        }
    }

    checkIfAllSubregionsSelected(): void {
        this.allCountriesAreSelected = false;
        this.allCompaniesAreSelected = false;

        this.allSubregionsAreSelected = this.paxFormControl.selectedSubregions.value && this.subregions?.length === this.paxFormControl.selectedSubregions.value.length;
    }

    checkIfAllCountriesSelected(): void {
        this.allCompaniesAreSelected = false;

        this.allCountriesAreSelected = this.paxFormControl.selectedCountries.value && this.countries?.length === this.paxFormControl.selectedCountries.value.length;
    }

    checkIfAllCompaniesSelected(): void {
        this.allCompaniesAreSelected = this.paxFormControl.selectedCompanies.value && this.companies?.length === this.paxFormControl.selectedCompanies.value.length;
    }

    compareObjects(o1: any, o2: any): boolean {
        if (typeof o1 === 'string' && typeof o2 === 'string') {
            return o1 === o2;
        } else if (o1?.id && o2?.id) {
            return o1.id === o2.id;
        } else if (o1?.code && o2?.code) {
            return o1.code === o2.code;
        } else {
            return o1 && o2;
        }
    }

    private addMonths(date: Date): Date {
        const d = new Date(date);
        d.setMonth(d.getMonth() + MAX_MONTHS_RANGE);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    private subtractMonths(date: Date): Date {
        const d = new Date(date);
        d.setMonth(d.getMonth() - MAX_MONTHS_RANGE);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    updateStartDateLimits(): void {
        const endDate = this.paxFormControl?.endDate?.value;
        if (this.isContributor) {
            this.dateValidation.minStartDate = this.threeMonthsAgo;
            const dates = [this.threeMonthsInFuture];
            if (endDate) {
                dates.push(endDate);
            }
            this.dateValidation.maxStartDate = dates.reduce((a, b) => (a < b ? a : b), dates[0]);
        } else {
            this.dateValidation.minStartDate = endDate ? this.subtractMonths(endDate) : this.minimumPaxDate;
            this.dateValidation.maxStartDate = endDate || null;
        }
    }

    updateEndDateLimits(): void {
        const startDate = this.paxFormControl?.startDate?.value;
        if (this.isContributor) {
            const dates = [this.threeMonthsAgo];
            if (startDate) {
                dates.push(startDate);
            }
            this.dateValidation.minEndDate = dates.reduce((a, b) => (a > b ? a : b), dates[0]);
            this.dateValidation.maxEndDate = this.threeMonthsInFuture;
        } else {
            this.dateValidation.minEndDate = startDate || null;
            this.dateValidation.maxEndDate = startDate ? this.addMonths(startDate) : null;
        }
    }

    isLowestYear(calendar: Calendar): boolean {
        return this.paxOverviewParamsService.isLowestYear(calendar);
    }

    getWeekNumberFormat(date: Date): string {
        return this.paxOverviewParamsService.getWeekNumberFormat(date);
    }

    hasTheSameWeekNumber(calendarDate: any, periodDate: Date): boolean {
        return this.paxOverviewParamsService.hasTheSameWeekNumber(calendarDate, periodDate);
    }

    downloadTemplate(): void {
        const params = this.getParams();

        this.displayParsingInProgressDialog();

        this.paxOverviewService.downloadTemplate(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    uploadTemplate(event: Event, fileInput: HTMLInputElement): void {
        const inputElement = event.target as HTMLInputElement;
        const file = inputElement?.files?.length ? inputElement.files[0] : null;

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                const params = this.getParams();
                const body = {
                    content: reader.result.toString().split(',')[1],
                    contentType: file?.type,
                    fileName: file?.name
                };

                this.paxOverviewService.uploadTemplate(params, body).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                    this.fileId = resp.body;
                    this.doneParsing = false;
                    this.fileSummary = null;
                    this.displayParsingInProgressDialog();
                    this.processUploadedFile();
                });

                fileInput.value = fileInput?.value ? '' : fileInput?.value;
            };
        }
    }

    processUploadedFile(): void {
        this.paxOverviewService.processUploadedFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.getUploadedFileStatus();
        });
    }

    downloadErrorsFile(): void {
        this.paxOverviewService.downloadErrorsFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
        });
    }

    getUploadedFileStatus(): void {
        this.paxOverviewService.getFileStatus(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((res: any) => {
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
                    this.parsingInProgressDialogRef.close();
                    this.doneParsing = true;
                    this.fileStatus = this.fileSummary.uploadFile.fileStatus.name;
                    if ([FILE_STATUS.SUCCESS, FILE_STATUS.PARTIAL].includes(this.fileStatus)) {
                        this.atLeastOneSuccessfulFile = true;
                        this.onFileUpdate.emit(this.atLeastOneSuccessfulFile);
                    }
                }
            }
        });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(PAX_CAROUSEL_ITEMS);
    }
}
