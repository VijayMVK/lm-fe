import { AfterViewInit, Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { moment } from '../../../../utils/moment-util';
import { ICluster } from 'app/location-management/models/cluster.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { DATE_FORMAT } from 'app/location-management/utils/constants/input.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { ReportFormSection } from '../../../../utils/models/form-section.model';
import { ReportConfigurationFormField } from 'app/location-management/utils/models/form-field.model';
import { IRegion } from 'app/location-management/utils/models/region.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import { ICountryParameter, IReportConfiguration } from 'app/location-management/utils/report-configuration.model';
import { ReportingService } from '../../reporting.service';
import { IReportingRow } from 'app/location-management/models/reporting-table-row.model';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { Calendar } from 'primeng/calendar';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _cloneDeep, _isEqual } from 'app/lodash-utils/utils';

@Component({
    selector: 'jhi-report-configuration',
    templateUrl: './report-configuration.component.html',
    styleUrls: ['../../../../self-service-reporting.scss'],
})
export class ReportConfigurationComponent implements OnInit, AfterViewInit {
    @ViewChild('configurationForm') configurationForm: NgForm;
    @Output() onConfigurationSelection = new EventEmitter<{ configuration: IReportConfiguration; isValid: boolean }>();
    @Input() set panelData(value: IReportingRow) {
        if (value) {
            this._panelData = value;
            this.getFormSection(this._panelData.reportName);
            this.getSubRegions();
        }
    }
    _panelData: IReportingRow;
    section: ReportFormSection;
    fields: ReportConfigurationFormField[];
    subRegions: IRegion[];
    countries: ICountry[];
    companies: ICompany[];

    allSubRegionsAreSelected: boolean;
    allCountriesAreSelected: boolean;
    allCompaniesAreSelected: boolean;
    configurationEmitted: boolean;
    currentDate: Date;
    destroyRef = inject(DestroyRef);

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public reportingService: ReportingService,
        public helperService: HelperService,
    ) { }

    ngOnInit(): void {
        this.currentDate = getFirstDayOfMonth(new Date());
    }

    ngAfterViewInit() {
        this.listenToFormChanges();
    }

    getFormSection(reportType: string) {
        this.section = _cloneDeep(this.reportingService.getFormSection(reportType));
        this.fields = this.section.fields;
    }

    getFieldValue(field: string) {
        const formField = this.fields.find(x => x.field === field);
        return formField ? formField.formControl : formField;
    }

    setFieldValue(field: string, value): any {
        const index = this.fields.findIndex(x => x.field === field);
        this.fields[index].formControl = value;
    }

    public fieldHasParent(field: ReportConfigurationFormField): boolean {
        return !!field.parentField;
    }

    public parentFieldIsEmpty(field: ReportConfigurationFormField): boolean {
        const parentFieldCtrl = this.fields.find(x => x.field === field.parentField);
        return !parentFieldCtrl?.formControl?.length;
    }

    isAllLocationChecked(): boolean {
        const allLocation = this.getFieldValue('allLocations');
        return !!allLocation;
    }

    isFullHistoricalChecked(): boolean {
        const fullHistorical = this.getFieldValue('fullHistorical');
        return !!fullHistorical;
    }

    listenToFormChanges(): void {
        if (!this.configurationForm) {
            return;
        }
        this.configurationForm.statusChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
            if (this.configurationEmitted) {
                this.onConfigurationSelection.emit(null);
                this.configurationEmitted = false;
            }
        });
    }

    getSubRegions(): void {
        this.reportingService.getSubRegions()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.subRegions = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneSubRegion()) {
                this.setFieldValue('subRegion', this.subRegions);
                this.getCountriesBySubRegion();
            }
        });
    }

    getCountriesBySubRegion(): void {
        const subRegions = this.getFieldValue('subRegion');
        const params = {
            subregions: subRegions.map(s => s.id),
        };

        this.reportingService.getCountriesBySubRegion(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.countries = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCountry()) {
                this.setFieldValue('country', this.countries);
                this.getCompanies();
            }
        });
    }

    getCompanies(): void {
        const subRegions = this.getFieldValue('subRegion');
        const countries = this.getFieldValue('country');
        const params: ICountryParameter = {
            subregions: subRegions.map(subregion => subregion.id),
            countries: countries.map(country => country.id),
        };

        this.reportingService.getCompanies(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCompany()) {
                this.setFieldValue('company', this.companies);
                this.emitSelectedConfiguration();
            }
        });
    }

    emitSelectedConfiguration(): void {
        setTimeout(() => {
            const configuration: IReportConfiguration = {
                subRegions: this.getIds(this.getFieldValue('subRegion')),
                countries: this.getIds(this.getFieldValue('country')),
                companies: this.getIds(this.getFieldValue('company')),
                fromDate: this.toISOString(this.getFieldValue('startDate')),
                toDate: this.toISOString(this.getFieldValue('endDate')),
                allLocationsSelected: this.getFieldValue('allLocations') || false,
                allPeriodsSelected: this.getFieldValue('fullHistorical') || false,
            };
            this.onConfigurationSelection.emit({ configuration, isValid: this.configurationForm.valid });
            this.configurationEmitted = true;
        });
    }

    private toISOString(date: Date): string {
        if (date) {
            return moment(date).format(DATE_FORMAT);
        }
        return '';
    }

    private getIds(selectedItems: any[]): number[] {
        if (selectedItems?.length) {
            const ids = selectedItems.map(x => x.id);
            return ids;
        }
        return [];
    }

    onLocationChange(event: MatCheckboxChange): void {
        if (event.checked) {
            this.clearSubRegionAndSubfields();
            this.emitSelectedConfiguration();
        } else {
            this.getSubRegions();
        }
    }

    onFullHistoricalChange(event: MatCheckboxChange): void {
        this.clearDates();
        this.emitSelectedConfiguration();
    }

    onSubRegionChange(): void {
        const subRegions = this.getFieldValue('subRegion');
        if (subRegions?.length) {
            this.getCountriesBySubRegion();
        }
        this.clearCountryAndSubfields();
    }

    onCountryChange(): void {
        this.getCompanies();
        this.clearCompanyAndSubfields();
    }

    onCompanyChange(): void {
        this.allCompaniesAreSelected = _isEqual(this.getFieldValue('company'), this.companies);
        this.emitSelectedConfiguration();
    }

    onDateChange(value, field: ReportConfigurationFormField) {
        this.setFieldValue(field.field, value);
        this.emitSelectedConfiguration();
    }

    onClose(calendarInput: Calendar): void {
        calendarInput?.inputfieldViewChild?.nativeElement?.blur();
    }

    hasOnlyOneSubRegion(): boolean {
        return !!this.subRegions && this.subRegions.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return !!this.companies && this.companies.length === 1;
    }

    hasOnlyOneCountry(): boolean {
        return !!this.countries && this.countries.length === 1;
    }

    isCountryDisabled(): boolean {
        const subRegions = this.getFieldValue('subRegion');
        return !subRegions?.length || this.hasOnlyOneCountry();
    }

    isCompanyDisabled(): boolean {
        const countries = this.getFieldValue('country');
        return !countries?.length || this.hasOnlyOneCompany();
    }

    selectDeselectAll(options: string): void {
        switch (options) {
            case 'subRegions':
                this.selectDeselectSubRegions();
                break;
            case 'countries':
                this.selectDeselectCountries();
                break;
            case 'companies':
                this.selectDeselectCompanies();
                break;
        }
    }

    private selectDeselectSubRegions() {
        if (this.allSubRegionsAreSelected) {
            this.allSubRegionsAreSelected = false;
            this.clearSubRegion();
            this.clearCountryAndSubfields();
        } else {
            this.allSubRegionsAreSelected = true;
            this.setFieldValue('subRegion', this.subRegions);
            this.onSubRegionChange();
            this.emitSelectedConfiguration();
        }
    }

    private selectDeselectCountries() {
        if (this.allCountriesAreSelected) {
            this.allCountriesAreSelected = false;
            this.clearCountry();
            this.clearCompanyAndSubfields();
        } else {
            this.allCountriesAreSelected = true;
            this.setFieldValue('country', this.countries);
            this.onCountryChange();
            this.emitSelectedConfiguration();
        }
    }

    private selectDeselectCompanies() {
        if (this.allCompaniesAreSelected) {
            this.allCompaniesAreSelected = false;
            this.clearCompany();
        } else {
            this.allCompaniesAreSelected = true;
            this.setFieldValue('company', this.companies);
            this.emitSelectedConfiguration();
        }
    }

    isSubRegionsSelected(subRegion: ICluster): boolean {
        const selectedSubRegions = this.getFieldValue('subRegion');
        this.allSubRegionsAreSelected = this.subRegions?.length === selectedSubRegions?.length;

        return selectedSubRegions?.some(cluster => cluster.id === subRegion.id) ?? false;
    }

    isCountrySelected(country: ICountry): boolean {
        const selectedCountries = this.getFieldValue('country') as ICountry[];
        this.allCountriesAreSelected = this.countries?.length === selectedCountries?.length;

        return selectedCountries?.some(selectedCountry => selectedCountry.id === country.id) ?? false;
    }

    isCompanySelected(company: ICompany): boolean {
        const selectedCompanies = this.getFieldValue('company') as ICompany[];
        this.allCompaniesAreSelected = this.companies?.length === selectedCompanies?.length;

        return selectedCompanies?.some(selectedCompany => selectedCompany.id === company.id) ?? false;
    }

    clearField(field: ReportConfigurationFormField) {
        this.setFieldValue(field.field, null);
    }

    private clearSubRegion(): void {
        this.setFieldValue('subRegion', null);
    }

    private clearCountry(): void {
        this.setFieldValue('country', null);
    }

    private clearCompany(): void {
        this.setFieldValue('company', null);
        this.allCompaniesAreSelected = false;
    }

    clearSubRegionAndSubfields(): void {
        this.clearSubRegion();
        this.clearCountry();
        this.clearCompany();
    }

    clearCountryAndSubfields(): void {
        this.clearCountry();
        this.clearCompany();
    }

    clearCompanyAndSubfields(): void {
        this.clearCompany();
    }

    clearDates(): void {
        const dateFields = this.fields.filter(x => x.inputType === 'date' || x.inputType === 'month');
        dateFields.forEach(date => this.setFieldValue(date.field, null));
    }

    compareObjects(o1: any, o2: any): boolean {
        if (typeof o1 === 'string' && typeof o2 === 'string') {
            return o1 === o2;
        } else if (!!o1 && !!o2 && !!o1.id && !!o2.id) {
            return o1.id === o2.id;
        } else if (!!o1 && !!o2 && !!o1.code && !!o2.code) {
            return o1.code === o2.code;
        } else {
            return !!o1 && !!o2;
        }
    }
}
