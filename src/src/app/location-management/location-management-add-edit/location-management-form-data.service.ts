import {BehaviorSubject, Subject} from 'rxjs';

import {LocationManagementAddEditService} from './location-management-add-edit.service';
import {HelperService} from 'app/location-management/utils/services/helper.service';
import {BINARY_OPTIONS} from '../utils/constants/binary-options.constants';
import {ITEMS_PER_PAGE} from '../utils/constants/pagination.constants';
import {ICompany} from 'app/location-management/utils/models/company.model';
import {LocationAddEditFormField} from 'app/location-management/utils/models/form-field.model';
import {ICategory} from 'app/location-management/utils/models/category.model';
import {IBrand} from 'app/location-management/utils/models/brand.model';
import {IRegion} from 'app/location-management/utils/models/region.model'
import {ICountry} from 'app/location-management/utils/models/country.model';
import {ILocationDetails} from '../models/location-details.model';
import {ILocationDataSubject} from '../models/data-subject.model';
import {IBranch} from '../models/branch.model';
import {ICluster} from '../models/cluster.model';
import {IDivision} from '../utils/models/division.model';
import {IBackOffice} from '../models/back-office.model';
import {getValuesFromConstant} from '../models/location-overview-filters.model';
import {IOptionGroup} from '../models/option-group.model';
import {IAirport} from '../utils/airport.model';
import {ITerminal} from '../utils/terminal.model';
import {IOperation} from '../utils/operation.model';
import {DestroyRef, inject, Injectable} from '@angular/core';
import {take} from 'rxjs/operators';
import {LocationManagementFieldsOptionsService} from './location-management-fields-options.service';
import {SHOP_COMPLETE_STATUS} from '../utils/location-management-general.constants';
import {REPORTING_ACTIVE_STATUS} from '../utils/reporting-active-status.constants';
import {ILookup} from '../utils/models/lookup.model';
import {ICompanyDetails} from '../models/company-details.model';
import {LocationManagementVisibilityService} from '../utils/location-management-visibility.service';
import {IGlobalShopCodeParams} from '../models/global-shop-code-params.model';
import {UntypedFormGroup} from '@angular/forms';
import {NOT_APPLICABLE_DROPDOWN_OPTION} from '../utils/location-statuses.constants';
import {Page} from '../models/page.model';
import {
    IBusinessTypesLevel2Params,
  ICityParams,
  IFinancialShopTypeParams,
  IHybridTypeParams,
  ILocationBrandParams,
  IOperationParams,
  IQueryParam,
  ISchengenParams,
  ISecurityZoneParams,
  IServiceFormatKitchenConceptParams,
  ITransitLocationParams
} from '../models/location-management-response-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementFormDataService {

    private readonly destroyRef = inject(DestroyRef);
    
    companies?: IOptionGroup[];
    branches?: IBranch[] = [];
    cities?: IOptionGroup[] = [];
    regions?: ICompanyDetails[] = [];
    subregions?: ICompanyDetails[] = [];
    clusters?: ICluster[] = [];
    divisions?: IDivision[] = [];
    supplyChainRegions?: string[] = [];
    businessTypes?: string[] = [];
    businessTypesLevel2?: ILookup[] = [];
    countries?: IOptionGroup[] = [];
    backOffices?: IBackOffice[] = [];
    categories?: ICategory[] = [];
    salesTypes?: string[] = [];
    locationTypes?: string[] = [];
    channels?: ILookup[] = [];
    terminalPassengerTypes?: ILookup[] = [];
    shopTypes?: ILookup[] = [];
    locationBrands?: string[] = [];
    avoltaBrands?: string[] = [];
    brands?: IBrand[];
    fbMultiBrands?: IBrand[];
    financialShopTypes?: string[] = [];
    shopGrades?: ILookup[] = [];
    hybridTypes?: ILookup[] = [];
    hudsonConcepts?: string[] = [];
    taxationTypes?: string[] = [];
    erpTypes?: string[] = [];
    localShopCodes?: string[] = [];
    posTechnologies?: string[] = [];
    generalCurrencies?: IOptionGroup[] = [];
    operations?: IOperation[] = [];
    airports?: IAirport[] = [];
    terminals?: ITerminal[] = [];
    locationStatuses?: ILookup[] = [];
    locationStatusReasons?: string[] = [];
    workingDays?: string[] = [];
    warehouseTypes?: ILookup[] = [];
    yesNoRadioOptions?: any[] = BINARY_OPTIONS;
    yesOnlyCheckbox?: any = BINARY_OPTIONS.find(option => option.label === 'Yes');
    autocompleteOptions?: any[] = [];
    shopCompleteStatuses?: string[] = Object.assign([], getValuesFromConstant(SHOP_COMPLETE_STATUS));
    reportingActiveStatuses?: string[] = REPORTING_ACTIVE_STATUS;
    securityZones?: ILookup[] = [];
    schengenOptions?: ILookup[] = [];
    serviceFormats?: ILookup[] = [];
    kitchenConcepts?: ILookup[] = [];
    avoltaFbBrands?: string[] = [];
    avoltaHybridBrands?: string[] = [];
    fbMonoBrands?: string[] = [];
    posTechTypes?: string[] = [];
    dataSubject$ = new Subject<ILocationDataSubject>();
    dataCompleteSubject = new Subject<string>();
    private _countryWhereCompanyIsPresent?: ICountry;
    private readonly requestDataSubject: BehaviorSubject<ILocationDetails> = new BehaviorSubject<ILocationDetails>(null);
    requestData$ = this.requestDataSubject.asObservable();


    constructor(
        public locationManagementAddEditService: LocationManagementAddEditService,
        private readonly helperService: HelperService,
        private readonly locationManagementFieldsOptionsService: LocationManagementFieldsOptionsService,
        private readonly locationManagementVisibilityService: LocationManagementVisibilityService
    ) {
    }

    public get countryWhereCompanyIsPresent() {
        return this._countryWhereCompanyIsPresent;
    }

    loadInitialData(reqData?: ILocationDetails): void {
        this.loadCompanies(reqData);
        this.loadCurrencies();
        this.loadCategories();


        if (reqData.country) {
            this.loadFieldsByCountry(reqData);
        }

        if (!!reqData.airport && !!reqData.airport.id) {
            this.loadFieldsByAirport(reqData);
        }

        if (reqData.branch) {
            this.loadFieldsByBranch(reqData);
        }

        if (reqData.locationType) {
            this.loadFieldsByLocationType(reqData);
        }

        if (reqData.salesType) {
            this.loadFieldsBySalesType(reqData);
        }

        if (reqData.channel) {
            this.loadChannels(reqData, '');
        }

        if (reqData.locationStatus) {
            this.loadLocationStatuses('');
        }

        if (reqData.shopType) {
            this.loadShopTypes(reqData, '');
        }

        if (reqData.financialShopType) {
            this.loadFinancialShopTypes(reqData, '');
        }

        if (typeof reqData.hybridFlag === 'boolean') {
            this.loadHybridTypes(reqData.hybridFlag, '');
        }

        if (reqData.businessType) {
            this.loadBusinessTypesLevel2(reqData.businessType, '');
        }
    }

    loadFieldsBySalesType(reqData: ILocationDetails): void {
        this.loadShopGrades(reqData, '');
    }

    loadFieldsByLocationType(reqData: ILocationDetails) {
        this.loadTerminalPassengerTypes(reqData, '');
        this.loadLocationBrands(reqData, '');
        if (this.locationManagementVisibilityService.isWarehouseTypeVisible(reqData)) {
            this.loadWarehouseTypes();
        }
    }

    loadFieldsByBranch(reqData: ILocationDetails) {
        if (!reqData?.company?.code || !reqData?.branch?.id) {
            return;
        }
        const backOfficeRequestParams = {
            companyCode: reqData.company.code,
            branchId: reqData.branch.id
        };
        this.loadBackOfficeByBranch(backOfficeRequestParams);
    }

    loadLocationTypes(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getLocationTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.locationTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadWarehouseTypes(): void {
        this.locationManagementFieldsOptionsService.getWarehouseTypes().subscribe(resp => {
            this.warehouseTypes = resp?.body?.map(warehouseType => ({ ...warehouseType, value: warehouseType?.code }));
        });
    }

    loadLocationStatuses(query: string): void {
        const params = {
            query
        };

        this.locationManagementFieldsOptionsService.getLocationStatuses(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.locationStatuses = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            this.dataSubject$.next({ field: 'locationStatus', value: query });
        });
    }

    loadSalesTypes(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const locationTypeValue: string = addEditForm.get('locationType')?.value;

        const params = {
            locationType: locationTypeValue,
            query
        };

        this.locationManagementFieldsOptionsService.getSalesTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.salesTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            const notApplicableOption: string = this.salesTypes.find(salesType => salesType === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'salesType', value: notApplicableOption });
            }

        });
    }

    loadChannels(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType,
            query
        };

        this.locationManagementFieldsOptionsService.getChannels(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.channels = this.helperService.addLabelToElements(resp.body, ['shortCode', 'code', 'description']);
            this.dataSubject$.next({ field: 'channel', value: query });
        });
    }

    loadLocationBrands(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType,
            businessType: requestData.businessType,
            query
        };

        this.locationManagementFieldsOptionsService.getLocationBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.locationBrands = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            this.dataSubject$.next({ field: 'locationBrand', value: query });
        });
    }

    loadShopTypes(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType,
            query
        };

        this.locationManagementFieldsOptionsService.getShopTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.shopTypes = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            this.dataSubject$.next({ field: 'shopType', value: query });
        });
    }

    loadTaxationTypes(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const salesTypeValue: string = addEditForm.get('salesType')?.value;
        const businessTypeValue: string = addEditForm.get('businessType')?.value;
        const hybridFlagValue: string = addEditForm.get('hybridFlag')?.value;

        const params = {
            salesType: salesTypeValue,
            businessType: businessTypeValue,
            hybridFlag: hybridFlagValue,
            query
        };

        this.locationManagementFieldsOptionsService.getTaxationTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.taxationTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            const dutyPaidOption: string = this.taxationTypes.find(taxationType => taxationType === 'Duty Paid');
            if (!!preselect && !!dutyPaidOption) {
                this.dataSubject$.next({ field: 'taxationType', value: dutyPaidOption });
            } else {
                this.dataSubject$.next({ field: 'taxationType', value: query ? [] : query });
            }
            if (salesTypeValue === NOT_APPLICABLE_DROPDOWN_OPTION) {
                const notApplicableOption: string = this.taxationTypes.find(taxationType => taxationType?.toLocaleLowerCase() === NOT_APPLICABLE_DROPDOWN_OPTION?.toLocaleLowerCase());
                if (notApplicableOption) {
                    this.dataSubject$.next({ field: 'taxationType', value: notApplicableOption });
                }
            }
        });
    }

    loadHybridTypes(flag: boolean, query: string): void {
        const params: IHybridTypeParams = {
            hybridFlag: flag,
            query
        };
        this.locationManagementFieldsOptionsService.getHybridTypes(params).subscribe(resp => {
            this.hybridTypes = this.helperService.addLabelToElements(resp.body, ['code']);
            this.dataSubject$.next({ field: 'hybridType', value: query });
        });
    }

    loadShopGrades(requestData: ILocationDetails, query: string, preselect?: boolean): void {
        const params = {
            locationType: requestData.locationType,
            salesType: requestData.salesType,
            query
        };

        this.locationManagementFieldsOptionsService.getShopGrades(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.shopGrades = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            const notApplicableOption: ILookup = this.shopGrades.find(shopGrade => shopGrade.code === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'shopGrade', value: notApplicableOption });
            } else {
                this.dataSubject$.next({ field: 'shopGrade', value: query });
            }
        });
    }

    loadTerminalPassengerTypes(requestData: ILocationDetails, query: string): void {
        const params = {
            locationType: requestData.locationType,
            query
        };
        this.locationManagementFieldsOptionsService.getTerminalPassengerTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.terminalPassengerTypes = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            this.dataSubject$.next({ field: 'terminalPassengerType', value: query });
        });
    }

    loadSecurityZones(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const terminalPassengerTypeValue: ILookup = addEditForm.get('terminalPassengerType')?.value;
        const params: ISecurityZoneParams = {
            passengerType: terminalPassengerTypeValue.code,
            query
        };
        this.locationManagementFieldsOptionsService.getSecurityZones(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.securityZones = this.helperService.addLabelToElements(resp.body, ['code']);
            const notApplicableOption: ILookup = this.securityZones.find(securityZone => securityZone.code === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'securityZone', value: notApplicableOption });
            } else {
                this.dataSubject$.next({ field: 'securityZone', value: query });
            }
        });
    }

    loadSchengenOptions(addEditForm: UntypedFormGroup, query: string, preselect: boolean): void {
        const regionValue: IRegion = addEditForm.get('region')?.value;
        const params: ISchengenParams = {
            region: `${regionValue.code} - ${regionValue.name}`,
            query
        };

        this.locationManagementFieldsOptionsService.getSchengenOptions(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.schengenOptions = this.helperService.addLabelToElements(resp.body, ['code']);
            const notApplicableOption: ILookup = this.schengenOptions.find(schengenOption => schengenOption.code === NOT_APPLICABLE_DROPDOWN_OPTION);
            if (!!preselect && !!notApplicableOption) {
                this.dataSubject$.next({ field: 'schengen', value: notApplicableOption });
            }
        });
    }

    loadSupplyChainRegions(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getSupplyChainRegions(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.supplyChainRegions = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadBusinessTypes(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getBusinessTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.businessTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadBusinessTypesLevel2(businessTypeValue: string, query: string): void {
        const params: IBusinessTypesLevel2Params = {
            businessType: businessTypeValue,
            query
        };
        this.locationManagementFieldsOptionsService.getBusinessTypesLevel2(params).subscribe(resp => {
            this.businessTypesLevel2 = this.helperService.addLabelToElements(resp.body, ['code']);
            this.dataSubject$.next({ field: 'businessTypeLvl2', value: query });
        });
    }

    loadServiceFormats(addEditForm: UntypedFormGroup, query: string, showTooltip?: boolean): void {
        const shopTypeValue: IRegion = addEditForm.get('shopType')?.value;
        const params: IServiceFormatKitchenConceptParams = {
            shopType: shopTypeValue.code,
            query
        };
        this.locationManagementFieldsOptionsService.getServiceFormats(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.serviceFormats = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            if (showTooltip) {
                this.dataCompleteSubject.next('serviceFormat');
            }
        });
    }

    loadKitchenConcepts(addEditForm: UntypedFormGroup, query: string, showTooltip?: boolean): void {
        const shopTypeValue: IRegion = addEditForm.get('shopType')?.value;
        const params: IServiceFormatKitchenConceptParams = {
            shopType: shopTypeValue.code,
            query
        };
        this.locationManagementFieldsOptionsService.getKitchenConcepts(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.kitchenConcepts = this.helperService.addLabelToElements(resp.body, ['code', 'description']);
            if (showTooltip) {
                this.dataCompleteSubject.next('kitchenConcept');
            }
        });
    }

    loadPosTechnologies(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getPosTechnologies(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.posTechnologies = this.helperService.addLabelToElements(resp.body, ['code']);
        });
    }

    loadPosTechTypes(query: string): void {
        const params = {
            query
        };
        this.locationManagementFieldsOptionsService.getPosTechTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.posTechTypes = this.helperService.addLabelToElements(resp.body, ['code']);
        });
    }

    loadHudsonConcepts(query: string): void {
        const params = {
            query
        };

        this.locationManagementFieldsOptionsService.getHudsonConcepts(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.hudsonConcepts = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadFinancialShopTypes(requestData: ILocationDetails, query: string): void {
        const channelValue =requestData?.channel;

        const params : IFinancialShopTypeParams = {
            query
        };

        if (channelValue?.['code']) {
            params.channel = channelValue?.['code'];
        } else if (channelValue) {
            params.channel = channelValue;
        }

        this.locationManagementFieldsOptionsService.getFinancialShopTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.financialShopTypes = this.helperService.addLabelToElements(resp.body, ['shortCode', 'code']);
            this.dataSubject$.next({field: 'financialShopType', value: query});
        });
    }

    loadAvoltaBrands(query: string): void {
        const params: IQueryParam = {
            query
        };

        this.locationManagementFieldsOptionsService.getAvoltaBrands(params).subscribe(resp => {
            this.avoltaBrands = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadErpTypes(query: string): void {
        const params = {
            query
        };

        this.locationManagementFieldsOptionsService.getErpTypes(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.erpTypes = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadAvoltaFbBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrand: string = addEditForm.get('locationBrand')?.value;
        const params: ILocationBrandParams = {
            locationBrand: locationBrand.replace(/&/g, ''),
            query
        };

        this.locationManagementFieldsOptionsService.getAvoltaFbBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.avoltaFbBrands = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadAvoltaHybridBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrand: string = addEditForm.get('locationBrand')?.value;
        const params: ILocationBrandParams = {
            locationBrand: locationBrand.replace(/&/g, ''),
            query
        };

        this.locationManagementFieldsOptionsService.getAvoltaHybridBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.avoltaHybridBrands = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
        });
    }

    loadFbMonoBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrand: string = addEditForm.get('locationBrand')?.value;
        const params: ILocationBrandParams = {
            locationBrand: locationBrand.replace(/&/g, ''),
            query
        };

        this.locationManagementFieldsOptionsService.getFbMonoBrands(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.fbMonoBrands = this.helperService.addLabelToElements(resp.body, ['code']);;
        });
    }

    loadCountries(req: any): void {
        this.locationManagementAddEditService
            .getCountries(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                const countries = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.countries = this.helperService.createGroupsWithOptions(countries, 'code');
            });
    }

    loadAfterSave(reqData?: ILocationDetails): void {
        const companyCode = reqData.company?.code;
        if (!reqData.country) {
            return;
        }
        const cityParams: ICityParams = {
            countryId: reqData.country.id,
            ...(reqData.id ? { locationId: reqData.id } : {})
        };

        this.loadLocalShopCodeByCompany({ companyCode });
        this.loadCitiesByCountry(cityParams);
    }

    loadCompanies(reqData?: ILocationDetails): void {
        this.companies = [];
        this.locationManagementAddEditService
            .getCompanies()
            .pipe(take(1))
            .subscribe((resp: any) => {
                const companies = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.companies = this.helperService.createGroupsWithOptions(companies, 'code');
                this.dataSubject$.next({ field: 'company' });
            });
    }

    loadBrands(query: string): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query
        };
        this.locationManagementAddEditService
            .getBrands(params)
            .pipe(take(1))
            .subscribe((resp: Page<IBrand>) => {
                this.brands = this.helperService.addLabelAndSortByCode(resp.content, ['code', 'description']);
            });
    }

    loadFbMultiBrands(addEditForm: UntypedFormGroup, query: string): void {
        const locationBrandValue: string = addEditForm.get('locationBrand')?.value;
        const params = {
            locationBrand: locationBrandValue.replace(/&/g, ''),
            page: 0,
            size: ITEMS_PER_PAGE,
            query
        };
        this.locationManagementFieldsOptionsService
            .getFbBrands(params)
            .pipe(take(1))
            .subscribe((resp: Page<IBrand>) => {
                this.fbMultiBrands = this.helperService.addLabelAndSortByCode(resp.content, ['code', 'description']);
            });
    }

    loadAllBrands(): void {
        this.locationManagementAddEditService
            .getAllBrandIds()
            .pipe(take(1))
            .subscribe(resp => {
                this.dataSubject$.next({ field: 'multiBrand', value: resp });
                this.dataSubject$.next({ field: 'totalBrands', value: resp.length });
            });
    }

    loadAllFbBrands(): void {
        this.locationManagementFieldsOptionsService
            .getAllFbBrandIds()
            .pipe(take(1))
            .subscribe(resp => {
                this.dataSubject$.next({ field: 'fbMultiBrand', value: resp });
                this.dataSubject$.next({ field: 'totalFbBrands', value: resp.length });
            });
    }

    getExternalMultiBrandsById(multiBrandIds: number[]) {
        this.locationManagementAddEditService
            .getBrandsByIds(multiBrandIds)
            .pipe(take(1))
            .subscribe(resp => {
                this.brands = this.helperService.addLabelAndSortByCode(resp.body.brands, ['code', 'description']);
                this.dataSubject$.next({ field: 'totalBrands', value: resp.body.totalNumberOfBrands });
            });
    }


    getExternalFbMultiBrandsById(FbMultiBrandIds: number[]) {
        this.locationManagementFieldsOptionsService
            .getFbBrandsByIds(FbMultiBrandIds)
            .pipe(take(1))
            .subscribe(resp => {
                this.fbMultiBrands = this.helperService.addLabelAndSortByCode(resp.body.externalFbMultiBrands, ['code', 'description']);
                this.dataSubject$.next({ field: 'totalFbBrands', value: resp.body.totalNumberOfBrands });
            });
    }

    loadCurrencies(): void {
        this.locationManagementAddEditService
            .getCurrencies()
            .pipe(take(1))
            .subscribe((resp: any) => {
                const currencies = this.helperService.addLabelAndSortByCode(resp, ['code', 'description']);

                this.generalCurrencies = this.helperService.createGroupsWithOptions(currencies, 'code');
            });
    }

    loadCategories(): void {
        this.locationManagementAddEditService
            .getCategories()
            .pipe(take(1))
            .subscribe((resp: ICategory[]) => {
                const categories = this.helperService.addLabelAndSortByCode(resp, ['code', 'description']);
                this.categories = categories;
            });
    }

    loadNewGlobalShopCode(params: IGlobalShopCodeParams) {
        this.locationManagementAddEditService
            .getNewGlobalShopCode(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.dataSubject$.next({ field: 'globalCode', value: resp.body.code || null });
                this.dataSubject$.next({ field: 'misCode', value: resp.body.misCode || null });
                this.dataSubject$.next({ field: 'codeSmall', value: resp.body.codeSmall || null});
            });
    }

    loadFieldsByCompany(value: ICompany): void {
        const reqCode = { companyCode: value.code };
        const reqId = { companyId: value.id };
        this.loadRegionByCompany(value);
        this.loadClusterByCompany(reqId);
        this.loadDivisionByCompany(reqCode);
        this.loadCountryByCompany(reqCode);
        this.loadLocalShopCodeByCompany(reqCode);
    }

    private loadRegionByCompany(company: ICompany): void {
        if (!!company.region && !!company.region.id) {
            company.region.label = this.helperService.setLabelOnEntity(company.region, ['code', 'name'], 'shortName');
            this.regions = [company.region];
            this.dataSubject$.next({ field: 'region-company', value: company.region });
        }

        if (!!company.subregion && !!company.subregion.id) {
            company.subregion.label = this.helperService.setLabelOnEntity(company.subregion, ['code', 'name', 'shortName']);
            this.subregions = [company.subregion];
            this.dataSubject$.next({ field: 'subregion-company', value: company.subregion });
        }
    }

    private loadClusterByCompany(req: any): void {
        this.locationManagementAddEditService
            .getCluster(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.clusters = this.helperService.addLabelToElements([resp.body], ['code', 'name']);
                this.dataSubject$.next({ field: 'cluster-company', value: this.clusters[0] || null });
            });
    }

    private loadDivisionByCompany(req: any): void {
        this.locationManagementAddEditService
            .getDivision(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.divisions = this.helperService.addLabelToElements([resp.body], ['code', 'name']);
                this.dataSubject$.next({ field: 'division-company', value: this.divisions[0] || null });
            });
    }

    private loadCountryByCompany(req: any): void {
        this.locationManagementAddEditService
            .getCountryCompany(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                resp.body = this.helperService.addLabelToElements(resp.body, ['code', 'name']);
                this._countryWhereCompanyIsPresent = resp.body[0];
                this.dataSubject$.next({ field: 'country-company', value: this._countryWhereCompanyIsPresent || null });
            });
    }

    private loadLocalShopCodeByCompany(req: any): void {
        this.locationManagementAddEditService
            .getLocalShopCodes(req)
            .pipe(take(1))
            .subscribe(resp => {
                this.localShopCodes = resp.body;
            });
    }

    loadFieldsByAirport(reqData: ILocationDetails): void {
        this.loadTerminalsByAirport(reqData);
    }

    loadFieldsByCountry(reqData: ILocationDetails, initial?: boolean): void {
        const branchRequestParams = {
            companyCode: reqData.company.code,
            countryId: reqData.country.id,
            ...(reqData.id ? { locationId: reqData.id } : {})
        };

        const cityParams: ICityParams = {
            countryId: reqData.country.id,
            ...(reqData.id ? { locationId: reqData.id } : {})
        };

        this.loadCitiesByCountry(cityParams);
        this.loadBranchesByCountry(branchRequestParams);
    }

    private loadBranchesByCountry(req: any): void {
        this.locationManagementAddEditService
            .getBranchesCompany(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.branches = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.dataSubject$.next({ field: 'branch', value: this.branches[0] || null });
                this.backOffices = [];
            });
    }

    private loadBackOfficeByBranch(req: any, initial?: boolean): void {
        this.locationManagementAddEditService
            .getBackOffices(req)
            .pipe(take(1))
            .subscribe((resp: any) => {
                this.backOffices = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                this.dataSubject$.next({ field: 'backOffice' });
            });
    }

    loadCitiesByCountry(params: ICityParams) {
        this.locationManagementAddEditService
            .getCities(params)
            .pipe(take(1))
            .subscribe(resp => {
                let cities = this.helperService.addLabelToElements(resp, ['name']);
                cities = this.helperService.sortByLabel(cities);
                this.cities = this.helperService.createGroupsWithOptions(cities, 'label');
                this.dataSubject$.next({ field: 'city', value: '' });
            });
    }

    loadOperations(params: IOperationParams) {
        this.locationManagementAddEditService
            .getOperations(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.operations = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
                this.dataSubject$.next({ field: 'operation', value: params.query });
            });
    }

    loadAirportsByCountryAndOperation(params: ITransitLocationParams): void {
        this.locationManagementAddEditService
            .getAirports(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.airports = this.helperService.addLabelToElements(resp.body, ['iata', 'name']);
                this.dataSubject$.next({ field: 'airport', value: params.query });
            });
    }

    loadTerminalsByAirport(reqData: ILocationDetails): void {
        const airportId = reqData.airport.id;
        this.locationManagementAddEditService
            .getTerminals(airportId)
            .pipe(take(1))
            .subscribe(resp => {
                this.terminals = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
                this.dataSubject$.next({ field: 'terminal', value: '' });
            });
    }

    loadStatusChangeReasons(reqData: ILocationDetails, query: string): void {
        let fromStatus: string;
        let toStatus: string;

        if (this.locationManagementVisibilityService.noTransitionPerformed(reqData)) {
            fromStatus = this.helperService.getCode(reqData.latestLocationStatusFromHistory);
            toStatus = this.helperService.getCode(reqData.lastLocationStatus);
        } else {
            fromStatus = this.helperService.getCode(reqData.lastLocationStatus);
            toStatus = this.helperService.getCode(reqData.locationStatus);
        }

        const params = {
            fromStatus,
            toStatus,
            query
        };
        this.locationManagementAddEditService
            .getLocationStatusReasonByLocationStatus(params)
            .pipe(take(1))
            .subscribe(resp => {
                this.locationStatusReasons = Array.from(resp.body).sort((option1: string, option2: string) => option1.localeCompare(option2));
            });
    }

    getOptions(field: LocationAddEditFormField) {
        return field.hasBEFiltering ? this[field.options] : this.autocompleteOptions;
    }

    setRequestData(data: ILocationDetails): void {
        this.requestDataSubject.next(data);
    }

    getRequestData(): ILocationDetails {
        return this.requestDataSubject.value;
    }
}
