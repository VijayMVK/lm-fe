import { Component, DestroyRef, EventEmitter, inject, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CONFIGURATION_OPTIONS } from 'app/location-management/utils/configuration-options.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { IOperation } from 'app/location-management/utils/operation.model';
import { IPaxConfigurationSelection } from 'app/location-management/utils/pax-configuration-selection.model';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { DROPDOWN_LIST_SIZE } from '../../../utils/constants/pagination.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { PaxConfigurationService } from '../pax-configuration.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-configuration-selection',
    templateUrl: './pax-configuration-selection.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxConfigurationSelectionComponent implements OnInit {
    @ViewChild('configurationSelectionForm', { static: true }) configurationSelectionForm: NgForm;
    @Output() onConfigurationChange = new EventEmitter<IPaxConfigurationSelection>();
    private readonly destroyRef = inject(DestroyRef);

    selectedConfigurationLevel: string;
    selectedSubregion: IRegion;
    selectedCountry: ICountry;
    selectedCompany: ICompany;
    selectedOperation: IOperation;

    configurationLevelOptions = CONFIGURATION_OPTIONS;
    subregions: IRegion[];
    countries: ICountry[];
    companies: ICompany[];
    operations: IOperation[];

    visibleSubregions: IRegion[];
    visibleCountries: ICountry[];
    visibleCompanies: ICompany[];
    visibleOperations: IOperation[];

    configurationEmitted: boolean;
    configuration: IPaxOverviewSelection;

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        readonly paxConfigService: PaxConfigurationService,
        readonly helperService: HelperService,
        protected router: Router,
        protected activatedRoute: ActivatedRoute
    ) {
        this.getConfigurationFromState();
    }

    ngOnInit() {
        this.listenToFormChanges();
    }

    listenToFormChanges(): void {
        this.configurationSelectionForm.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            if (this.configurationEmitted) {
                this.closeVersionsOverview();
            }
        });
    }

    getConfigurationFromState(): void {
        if (!this.router.getCurrentNavigation()?.extras?.state) {
            return;
        }
        this.mapConfiguration();
    }

    private mapConfiguration(): void {
        this.configuration = this.router.getCurrentNavigation().extras.state.configuration;
        if (this.configuration.companies && this.configuration.companies.length === 1) {
            this.selectedConfigurationLevel = 'COMPANY';
        } else if (this.configuration.companies && this.configuration.companies.length !== 1) {
            this.selectedConfigurationLevel = 'COUNTRY';
        }
        this.onConfigurationLevelChange();
    }

    getSubregions(): void {
        this.paxConfigService.getSubregions().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.subregions = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name'], 'shortName');
            if (this.hasOnlyOneSubregion()) {
                this.selectedSubregion = this.subregions[0];
                if (this.isCountryVisible()) {
                    this.getCountriesByCluster();
                } else if (this.configuration?.subregions) {
                    this.selectedSubregion = this.configuration.subregions[0];
                    this.getCountriesByCluster();
                }
            } else if (this.configuration?.subregions) {
                this.selectedSubregion = this.configuration.subregions[0];
                if (this.isCountryVisible()) {
                    this.getCountriesByCluster();
                } else {
                    delete this.configuration;
                }
            }
        });
    }

    getCountriesByCluster(): void {
        const params = {
            subregionIds: this.selectedSubregion.id
        };

        this.paxConfigService.getCountriesBySubregion(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.countries = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCountry()) {
                this.selectedCountry = this.countries[0];
                if (this.configuration && !this.isCompanyVisible()) {
                    setTimeout(() => {
                        this.emitConfiguration();
                        delete this.configuration;
                    });
                } else if (this.isCompanyVisible()) {
                    this.getCompaniesByCountry();
                } else if (this.isOperationVisible()) {
                    this.getOperationsByCountry();
                } else if (this.configuration?.countries) {
                    this.selectedCountry = this.configuration.countries[0];
                    this.getCompaniesByCountry();
                }
            } else if (this.configuration?.countries) {
                this.selectedCountry = this.configuration.countries[0];
                if (this.isCompanyVisible()) {
                    this.getCompaniesByCountry();
                } else {
                    setTimeout(() => {
                        this.emitConfiguration();
                        delete this.configuration;
                    });
                }
            }
        });
    }

    getCompaniesByCountry(): void {
        const params = {
            countryIds: this.selectedCountry.id,
            subregionIds: this.selectedSubregion.id
        };

        this.paxConfigService.getCompaniesByCountry(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCompany()) {
                this.selectedCompany = this.companies[0];
                if (this.configuration && !this.isOperationVisible()) {
                    setTimeout(() => {
                        this.emitConfiguration();
                    });
                } else if (this.isOperationVisible()) {
                    this.getOperationsByCompany();
                }
            } else if (this.configuration?.companies) {
                this.selectedCompany = this.configuration.companies[0];
                if (this.isOperationVisible()) {
                    this.getOperationsByCompany();
                } else {
                    setTimeout(() => {
                        this.emitConfiguration();
                    });
                }
            }
            delete this.configuration;
        });
    }

    getOperationsByCompany(): void {
        const params = {
            companyId: this.selectedCompany.id
        };

        this.paxConfigService.getOperationsByCompany(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.operations = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneOperation()) {
                this.selectedOperation = this.operations[0];
            } else if (this.operations && this.operations.length >= 1) {
                this.clearOperation();
            }
        });
    }

    onSubregionChange(): void {
        if (this.isCountryVisible()) {
            this.getCountriesByCluster();
            this.clearCountryAndSubfields();
        }
    }

    onCountryChange(): void {
        if (this.isCompanyVisible()) {
            this.getCompaniesByCountry();
            this.clearCompanyAndSubfields();
        } else if (!this.isCompanyVisible() && this.isConfigurationOnLevel('OPERATION')) {
            this.getOperationsByCountry();
        }
    }

    getOperationsByCountry(): void {
        const params = {
            countryId: this.selectedCountry.id,
            subregionId: this.selectedSubregion.id
        };

        this.paxConfigService.getOperationsByCountry(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.operations = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneOperation()) {
                this.selectedOperation = this.operations[0];
            } else if (this.operations && this.operations.length >= 1) {
                this.clearOperation();
            }
        });
    }

    onCompanyChange(): void {
        if (this.isOperationVisible()) {
            this.getOperationsByCompany();
            this.clearOperationAndSubfields();
        }
    }

    isOperationTooltipDisabled(): boolean {
        return this.isCompanyVisible() ? !!this.selectedCompany : !!this.selectedCountry;
    }

    onConfigurationLevelChange(): void {
        const countryLevel = this.configurationLevelOptions.find(level => level.value === 'COUNTRY');
        const companyLevel = this.configurationLevelOptions.find(level => level.value === 'COMPANY');
        const operationLevel = this.configurationLevelOptions.find(level => level.value === 'OPERATION');

        switch (this.selectedConfigurationLevel) {
            case countryLevel.value:
                this.clearCompanyAndSubfields();
                break;
            case companyLevel.value:
                this.clearOperationAndSubfields();
                break;
            case operationLevel.value:
                this.clearCompany();
                break;
        }

        if (!!this.selectedCompany && this.isOperationVisible()) {
            this.getOperationsByCompany();
            return;
        }

        if (!!this.selectedCountry && this.isCompanyVisible()) {
            this.getCompaniesByCountry();
            return;
        }

        if (!!this.selectedCountry && this.isOperationVisible()) {
            this.getOperationsByCountry();
            return;
        }

        if (!!this.selectedSubregion && this.isCountryVisible()) {
            this.getCountriesByCluster();
            return;
        }

        if (!!this.selectedConfigurationLevel && this.isSubregionVisible()) {
            this.getSubregions();
        }
    }

    isConfigurationOnLevel(levelName: string): boolean {
        return this.selectedConfigurationLevel === levelName;
    }

    isSubregionVisible(): boolean {
        return this.isConfigurationOnLevel('COUNTRY') || this.isConfigurationOnLevel('COMPANY') || this.isConfigurationOnLevel('OPERATION');
    }

    isCountryVisible(): boolean {
        return this.isConfigurationOnLevel('COUNTRY') || this.isConfigurationOnLevel('COMPANY') || this.isConfigurationOnLevel('OPERATION');
    }

    isCompanyVisible(): boolean {
        return this.isConfigurationOnLevel('COMPANY');
    }

    isOperationVisible(): boolean {
        return this.isConfigurationOnLevel('OPERATION');
    }

    hasOnlyOneSubregion(): boolean {
        return !!this.subregions && this.subregions.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return !!this.companies && this.companies.length === 1;
    }

    hasOnlyOneCountry(): boolean {
        return !!this.countries && this.countries.length === 1;
    }

    hasOnlyOneOperation(): boolean {
        return !!this.operations && this.operations.length === 1;
    }

    private clearSubregion(): void {
        this.selectedSubregion = null;
        this.clearCountry();
        this.clearCompany();
    }

    private clearCountry(): void {
        this.selectedCountry = null;
        this.clearCompany();
    }

    private clearCompany(): void {
        this.selectedCompany = null;
    }

    private clearOperation(): void {
        this.selectedOperation = null;
    }

    clearSubregionAndSubfields(): void {
        this.clearSubregion();
        this.clearCountry();
        this.clearCompany();
        this.clearOperation();
    }

    clearCountryAndSubfields(): void {
        this.clearCountry();
        this.clearCompany();
        this.clearOperation();
    }

    clearCompanyAndSubfields(): void {
        this.clearCompany();
        this.clearOperation();
    }

    clearOperationAndSubfields(): void {
        this.clearOperation();
    }

    isViewDisabled(): boolean {
        return !this.isFormValid() || this.configurationEmitted;
    }

    isFormValid(): boolean {
        return this.configurationSelectionForm.valid;
    }

    isSubregionDisabled(): boolean {
        return !this.selectedConfigurationLevel || this.hasOnlyOneSubregion();
    }

    isCountryDisabled(): boolean {
        return !this.selectedSubregion || this.hasOnlyOneCountry();
    }

    isCompanyDisabled(): boolean {
        return !this.selectedCountry || this.hasOnlyOneCompany();
    }

    isOperationDisabled(): boolean {
        if (this.hasOnlyOneOperation()) {
            return true;
        }
        if (this.isCompanyVisible()) {
            return !this.selectedCompany;
        }
        return !this.selectedCountry;
    }    

    searchDisplayFn(option: any): string | undefined {
        return option ? option['label'] || option['description'] || option['name'] : undefined;
    }

    onAutocompleteFocus(visibleListName: string, entireListName: string): void {
        this[visibleListName] = [...this[entireListName]];
    }

    onAutocompleteSearch(visibleListName: string, entireListName: string, event: any): void {
        const query = event.target.value;
        this[visibleListName] = this[entireListName]
            .filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
            .slice(0, DROPDOWN_LIST_SIZE);
    }

    onAutocompleteBlur(selectedValue: any, clearMethod: string): void {
        if (typeof selectedValue === 'string') {
            this[clearMethod]();
        }
    }

    emitConfiguration(): void {
        const configData: IPaxConfigurationSelection = {
            subregion: this.selectedSubregion,
            country: this.selectedCountry,
            company: this.selectedCompany,
            operation: this.selectedOperation
        };
        this.onConfigurationChange.emit(configData);
        this.configurationEmitted = true;
    }

    closeVersionsOverview(): void {
        this.onConfigurationChange.emit(null);
        this.configurationEmitted = false;
    }
}
