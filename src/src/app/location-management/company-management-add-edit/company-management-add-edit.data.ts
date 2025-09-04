import { BINARY_OPTIONS } from '../utils/constants/binary-options.constants';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { IDivision } from '../utils/models/division.model';
import { IRadio } from '../utils/models/radio.model';
import { ICluster } from '../models/cluster.model';
import { ICompanyDetails } from '../models/company-details.model';
import { IOptionGroup } from '../models/option-group.model';
import { COMPANY_TYPES } from '../utils/company-management-form.constants';
import { CompanyManagementAddEditService } from './company-management-add-edit.service';
import { Subject } from 'rxjs';
import { ILocationDataSubject } from '../models/data-subject.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';

export interface ICompanyManagementAddEditData {
    groups?: string[];
    companyTypes?: string[];
    countries?: IOptionGroup[];
    regions?: IRegion[];
    subregions?: IRegion[];
    divisions?: IDivision[];
    clusters?: ICluster[];
    generalCurrencies?: IOptionGroup[];
    yesNoRadioOptions?: IRadio[];
    reportingCurrencies?: IOptionGroup[];
}

export class CompanyManagementFormData implements ICompanyManagementAddEditData {
    constructor(
        public companyManagementAddEditService: CompanyManagementAddEditService,
        public helperService: HelperService,
        private dataSubject$: Subject<ILocationDataSubject>,
        public groups?: string[],
        public companyTypes?: string[],
        public countries?: IOptionGroup[],
        public regions?: IRegion[],
        public subregions?: IRegion[],
        public divisions?: IDivision[],
        public clusters?: ICluster[],
        public generalCurrencies?: IOptionGroup[],
        public reportingCurrencies?: IOptionGroup[],
        public yesNoRadioOptions?: IRadio[],
        public autocompleteOptions?: any[]
    ) {
        this.companyTypes = Object.assign([], this.getDropdownValuesFromConstant(COMPANY_TYPES));
        this.groups = [];
        this.countries = [];
        this.regions = [];
        this.subregions = [];
        this.divisions = [];
        this.clusters = [];
        this.generalCurrencies = [];
        this.yesNoRadioOptions = BINARY_OPTIONS;
        this.reportingCurrencies = [];
    }

    loadInitialData(requestData: ICompanyDetails): void {
        this.loadGroups();
        this.loadCountries();
        if (requestData?.country?.id) {
            this.loadRegions(requestData.country.id);
            if (requestData?.region?.id) {
                this.loadSubregions(requestData.country.id, requestData.region.id, requestData.subregion);
            }
        }

        this.loadDivisions();
        this.loadClusters();
        this.loadCurrencies();
    }

    loadCountries(): void {
        this.companyManagementAddEditService.getCountries().subscribe(resp => {
            const countries = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
            this.countries = this.helperService.createGroupsWithOptions(countries, 'code');
        });
    }

    loadRegions(countryId: number): void {
        this.companyManagementAddEditService.getRegions(countryId).subscribe({
            next: (resp) => {
                this.regions = this.helperService.addLabelToElements(resp.body.regions, ['code', 'name'], 'shortName');
                if (this.regions.length === 1) {
                    this.dataSubject$.next({ field: 'region', value: this.regions[0] });
                }
            },
            error: (error) => {
                this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
                this.regions = [];
            }
        });
    }    

    loadSubregions(countryId: number, regionId: number, subregion?: IRegion): void {
        this.companyManagementAddEditService.getSubregions(countryId, regionId).subscribe({
            next: (resp) => {
                this.subregions = this.helperService.addLabelToElements(resp.body.subregions, ['code', 'name'], 'shortName');
                if (this.subregions.length === 1) {
                    this.dataSubject$.next({ field: 'subregion', value: this.subregions[0], initial: true });
                }
                if (subregion?.id) {
                    this.dataSubject$.next({ field: 'subregion', value: subregion, initial: false });
                }
            },
            error: (error) => {
                this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
                this.subregions = [];
            }
        });
    }    

    loadDivisions(): void {
        this.companyManagementAddEditService.getDivisions().subscribe(resp => {
            this.divisions = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
        });
    }

    loadClusters(): void {
        this.companyManagementAddEditService.getClusters().subscribe(resp => {
            this.clusters = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
        });
    }

    loadCurrencies(): void {
        this.companyManagementAddEditService.getCurrencies().subscribe(resp => {
            const generalCurrencies = this.helperService.addLabelAndSortByCode(resp, ['code', 'description']);
            this.generalCurrencies = this.helperService.createGroupsWithOptions(generalCurrencies, 'code');
        });
    }

    loadGroups(): void {
        this.companyManagementAddEditService.getGroups().subscribe(resp => {
            this.groups = [...resp.body].sort((a, b) => a.localeCompare(b));
        });
    }

    private getDropdownValuesFromConstant(constant: any): string[] {
        return [...Object.keys(constant)
            .map(key => constant[key])]
            .sort((a, b) => a.localeCompare(b));
    }
}