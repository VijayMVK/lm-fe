import {HelperService} from 'app/location-management/utils/services/helper.service';
import {LocationManagementAddEditService} from "./location-management-add-edit.service";
import {of} from "rxjs";
import {LocationManagementFieldsOptionsService} from "./location-management-fields-options.service";
import {LocationManagementVisibilityService} from "../utils/location-management-visibility.service";
import {TestBed} from '@angular/core/testing';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpResponse} from "@angular/common/http";
import {NOT_APPLICABLE} from "../utils/location-management-general.constants";
import {LocationManagementFormDataService} from "./location-management-form-data.service";
import {LocationAddEditFormField} from 'app/location-management/utils/models/form-field.model';
import {IGlobalShopCode} from "../models/mis-code.model";
import {ILookup} from '../utils/models/lookup.model';


describe('LocationManagementFormDataService', () => {
    let helperService: HelperService;
    let fieldsOptionsService: LocationManagementFieldsOptionsService;
    let visibilityService: LocationManagementVisibilityService;
    let formData: LocationManagementFormDataService;
    let locationManagementAddEditService: LocationManagementAddEditService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LocationManagementAddEditService,
                HelperService,
                LocationManagementFieldsOptionsService,
                LocationManagementVisibilityService
            ],
            imports: [HttpClientTestingModule]
        });

        helperService = TestBed.inject(HelperService);
        fieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
        visibilityService = TestBed.inject(LocationManagementVisibilityService);
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);

        formData = TestBed.inject(LocationManagementFormDataService);
    });

    it('should create an instance', () => {
        expect(formData).toBeTruthy();
    });

    it('should load initial data and call loadFieldsByAirport if airport is present', () => {
        const reqData = { airport: { id: 1 }, company: {}, country: {}, branch: {}, locationType: {}, salesType: {}, channel: {}, locationStatus: {}, shopType: {}, financialShopType: {} } as any;
        const loadFieldsByAirportSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByAirport').mockImplementation(() => { });
        const loadCompaniesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadCompanies').mockImplementation(() => { });
        const loadCurrenciesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadCurrencies').mockImplementation(() => { });
        const loadCategoriesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadCategories').mockImplementation(() => { });
        jest.spyOn(formData, 'loadFieldsByCompany').mockImplementation(() => { });
        const loadFieldsByCountrySpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByCountry').mockImplementation(() => { });
        const loadFieldsByBranchSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByBranch').mockImplementation(() => { });
        const loadFieldsByLocationTypeSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsByLocationType').mockImplementation(() => { });
        const loadFieldsBySalesTypeSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFieldsBySalesType').mockImplementation(() => { });
        const loadChannelsSpy: jest.SpyInstance = jest.spyOn(formData, 'loadChannels').mockImplementation(() => { });
        const loadLocationStatusesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadLocationStatuses').mockImplementation(() => { });
        const loadShopTypesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadShopTypes').mockImplementation(() => { });
        const loadFinancialShopTypesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadFinancialShopTypes').mockImplementation(() => { });

        formData.loadInitialData(reqData);

        expect(loadCompaniesSpy).toHaveBeenCalledWith(reqData);
        expect(loadCurrenciesSpy).toHaveBeenCalled();
        expect(loadCategoriesSpy).toHaveBeenCalled();
        expect(loadFieldsByCountrySpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsByAirportSpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsByBranchSpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsByLocationTypeSpy).toHaveBeenCalledWith(reqData);
        expect(loadFieldsBySalesTypeSpy).toHaveBeenCalledWith(reqData);
        expect(loadChannelsSpy).toHaveBeenCalledWith(reqData, '');
        expect(loadLocationStatusesSpy).toHaveBeenCalledWith('');
        expect(loadShopTypesSpy).toHaveBeenCalledWith(reqData, '');
        expect(loadFinancialShopTypesSpy).toHaveBeenCalledWith(reqData, '');
    });

    it('should load fields by location type', () => {
        const reqData = { locationType: 'LT1' } as any;
        const loadTerminalPassengerTypesSpy: jest.SpyInstance = jest.spyOn(formData, 'loadTerminalPassengerTypes').mockImplementation(() => { });
        const loadLocationBrandsSpy: jest.SpyInstance = jest.spyOn(formData, 'loadLocationBrands').mockImplementation(() => { });

        formData.loadFieldsByLocationType(reqData);

        expect(loadTerminalPassengerTypesSpy).toHaveBeenCalledWith(reqData, '');
        expect(loadLocationBrandsSpy).toHaveBeenCalledWith(reqData, '');
    });

    it('should load location types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getLocationTypes').mockReturnValue(of(new HttpResponse({ body: ['LT1', 'LT2'] })));

        formData.loadLocationTypes(query);

        expect(fieldsOptionsService.getLocationTypes).toHaveBeenCalledWith({ query });
        expect(formData.locationTypes).toEqual(['LT1', 'LT2']);
    });

    it('should load location statuses', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getLocationStatuses').mockReturnValue(of(new HttpResponse({ body: [{ code: 'LS1', description: 'Location Status 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadLocationStatuses(query);

        expect(fieldsOptionsService.getLocationStatuses).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'LS1', description: 'Location Status 1' }], ['code', 'description']);
        expect(formData.locationStatuses).toEqual([{ code: 'LS1', description: 'Location Status 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'locationStatus', value: query });
    });

    it('should load sales types', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'LT1' }) } as any;

        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSalesTypes').mockReturnValue(of(new HttpResponse({ body: ['ST1', 'ST2'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSalesTypes(addEditForm, query, false);

        expect(fieldsOptionsService.getSalesTypes).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(formData.salesTypes).toEqual(['ST1', 'ST2']);
    });

    it('should load channels', () => {
        const reqData = { locationType: 'LT1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getChannels').mockReturnValue(of(new HttpResponse({ body: [{ code: 'CH1', description: 'Channel 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadChannels(reqData, query);

        expect(fieldsOptionsService.getChannels).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'CH1', description: 'Channel 1' }], ['shortCode', 'code', 'description']);
        expect(formData.channels).toEqual([{ code: 'CH1', description: 'Channel 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'channel', value: query });
    });

    it('should load location brands', () => {
        const reqData = { locationType: 'LT1', businessType: 'BT1', hybridFlag: true } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getLocationBrands').mockReturnValue(of(new HttpResponse({ body: ['LB1', 'LB2'] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadLocationBrands(reqData, query);

        expect(fieldsOptionsService.getLocationBrands).toHaveBeenCalledWith({ locationType: 'LT1', businessType: 'BT1', query });
        expect(formData.locationBrands).toEqual(['LB1', 'LB2']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'locationBrand', value: query });
    });

    it('should load shop types', () => {
        const reqData = { locationType: 'LT1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ code: 'ST1', description: 'Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadShopTypes(reqData, query);

        expect(fieldsOptionsService.getShopTypes).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'ST1', description: 'Shop Type 1' }], ['code', 'description']);
        expect(formData.shopTypes).toEqual([{ code: 'ST1', description: 'Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopType', value: query });
    });

    it('should load shop grades', () => {
        const reqData = { locationType: 'LT1', salesType: 'ST1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getShopGrades').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SG1', description: 'Shop Grade 1' }] })));
        jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadShopGrades(reqData, query);

        expect(fieldsOptionsService.getShopGrades).toHaveBeenCalledWith({ locationType: 'LT1', salesType: 'ST1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SG1', description: 'Shop Grade 1' }], ['code', 'description']);
        expect(formData.shopGrades).toEqual([{ code: 'SG1', description: 'Shop Grade 1' }]);
    });

    it('should load shop grades and preselect not applicable', () => {
        const reqData = { locationType: 'LT1', salesType: 'ST1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getShopGrades').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SG1', description: 'Shop Grade 1' }, { code: NOT_APPLICABLE, description: NOT_APPLICABLE }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        formData.loadShopGrades(reqData, query, true);
        expect(formData.shopGrades).toEqual([{ code: 'SG1', description: 'Shop Grade 1' }, { code: NOT_APPLICABLE, description: NOT_APPLICABLE }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'shopGrade', value: { code: NOT_APPLICABLE, description: NOT_APPLICABLE } });
    });

    it('should load terminal passenger types', () => {
        const reqData = { locationType: 'LT1' } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTerminalPassengerTypes').mockReturnValue(of(new HttpResponse({ body: [{ code: 'TPT1', description: 'Terminal Passenger Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTerminalPassengerTypes(reqData, query);

        expect(fieldsOptionsService.getTerminalPassengerTypes).toHaveBeenCalledWith({ locationType: 'LT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'TPT1', description: 'Terminal Passenger Type 1' }], ['code', 'description']);
        expect(formData.terminalPassengerTypes).toEqual([{ code: 'TPT1', description: 'Terminal Passenger Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'terminalPassengerType', value: query });
    });

    it('should load supply chain regions', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSupplyChainRegions').mockReturnValue(of(new HttpResponse({ body: ['SCR1', 'SCR2'] })));

        formData.loadSupplyChainRegions(query);

        expect(fieldsOptionsService.getSupplyChainRegions).toHaveBeenCalledWith({ query });
        expect(formData.supplyChainRegions).toEqual(['SCR1', 'SCR2']);
    });

    it('should load business types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getBusinessTypes').mockReturnValue(of(new HttpResponse({ body: ['BT1', 'BT2'] })));

        formData.loadBusinessTypes(query);

        expect(fieldsOptionsService.getBusinessTypes).toHaveBeenCalledWith({ query });
        expect(formData.businessTypes).toEqual(['BT1', 'BT2']);
    });

    it('should load Hudson concepts', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getHudsonConcepts').mockReturnValue(of(new HttpResponse({ body: ['HC1', 'HC2'] })));

        formData.loadHudsonConcepts(query);

        expect(fieldsOptionsService.getHudsonConcepts).toHaveBeenCalledWith({ query });
        expect(formData.hudsonConcepts).toEqual(['HC1', 'HC2']);
    });

    it('should load financial shop types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFinancialShopTypes({}, query);

        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });

    it('should load financial shop types using channel code', () => {
        const AIRPORT: ILookup = {code: 'Airport', description: 'Airport', id: 1};
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFinancialShopTypes({ channel: AIRPORT }, query);

        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ channel: 'Airport', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });

    it('should load financial shop types using channel value', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        formData.loadFinancialShopTypes({ channel: 'Airport' as any }, query);
        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ channel: 'Airport', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });

    it('should load financial shop types using channel as string', () => {
        const AIRPORT: ILookup = {code: 'Airport', description: 'Airport', id: 1};
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFinancialShopTypes').mockReturnValue(of(new HttpResponse({ body: [{ shortCode: 'FS1', code: 'Financial Shop Type 1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFinancialShopTypes({ channel: AIRPORT }, query);

        expect(fieldsOptionsService.getFinancialShopTypes).toHaveBeenCalledWith({ channel: 'Airport', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }], ['shortCode', 'code']);
        expect(formData.financialShopTypes).toEqual([{ shortCode: 'FS1', code: 'Financial Shop Type 1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'financialShopType', value: query });
    });


    it('should load Avolta brands', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getAvoltaBrands').mockReturnValue(of(new HttpResponse({ body: ['AB1', 'AB2'] })));

        formData.loadAvoltaBrands(query);

        expect(fieldsOptionsService.getAvoltaBrands).toHaveBeenCalledWith({ query });
        expect(formData.avoltaBrands).toEqual(['AB1', 'AB2']);
    });

    it('should load ERP types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getErpTypes').mockReturnValue(of(new HttpResponse({ body: ['ERP1', 'ERP2'] })));

        formData.loadErpTypes(query);

        expect(fieldsOptionsService.getErpTypes).toHaveBeenCalledWith({ query });
        expect(formData.erpTypes).toEqual(['ERP1', 'ERP2']);
    });

    it('should load countries', () => {
        const req = { query: 'testQuery' };
        jest.spyOn(locationManagementAddEditService, 'getCountries').mockReturnValue(of([{ code: 'US', name: 'United States' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((elements, key) => elements);

        formData.loadCountries(req);

        expect(locationManagementAddEditService.getCountries).toHaveBeenCalledWith(req);
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'US', name: 'United States' }], ['code', 'name']);
        expect(helperService.createGroupsWithOptions).toHaveBeenCalledWith([{ code: 'US', name: 'United States' }], 'code');
        expect(formData.countries).toEqual([{ code: 'US', name: 'United States' }]);
    });

    it('should load security zones', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'TPT1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSecurityZones').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SZ1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSecurityZones(addEditForm, query, false);

        expect(fieldsOptionsService.getSecurityZones).toHaveBeenCalledWith({ passengerType: 'TPT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SZ1' }], ['code']);
        expect(formData.securityZones).toEqual([{ code: 'SZ1' }]);
    });

    it('should load security zones and preselect not applicable', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'TPT1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSecurityZones').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SZ1' }, { code: NOT_APPLICABLE }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');


        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSecurityZones(addEditForm, query, true);


        expect(fieldsOptionsService.getSecurityZones).toHaveBeenCalledWith({ passengerType: 'TPT1', query: query });
        expect(formData.securityZones).toEqual([{ code: 'SZ1' }, { code: NOT_APPLICABLE }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'securityZone', value: { code: NOT_APPLICABLE } });
    });

    it('should load security zones and not preselect', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'TPT1' } }) } as any;
        const query = '';
        jest.spyOn(fieldsOptionsService, 'getSecurityZones').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SZ1' }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        formData.loadSecurityZones(addEditForm, query, false);
        expect(fieldsOptionsService.getSecurityZones).toHaveBeenCalledWith({ passengerType: 'TPT1', query: query });
        expect(formData.securityZones).toEqual([{ code: 'SZ1' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'securityZone', value: query });
    });

    it('should load schengen options', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'R1', name: 'Region1' } }) } as any;
        const query = 'testQuery';

        jest.spyOn(fieldsOptionsService, 'getSchengenOptions').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SO1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSchengenOptions(addEditForm, query, false);

        expect(fieldsOptionsService.getSchengenOptions).toHaveBeenCalledWith({ region: 'R1 - Region1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SO1' }], ['code']);
        expect(formData.schengenOptions).toEqual([{ code: 'SO1' }]);
    });

    it('should load schengen options and preselect not applicable', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'R1', name: 'Region1' } }) } as any;
        const query = 'testQuery';

        jest.spyOn(fieldsOptionsService, 'getSchengenOptions').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SO1' }, { code: NOT_APPLICABLE }] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');


        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadSchengenOptions(addEditForm, query, true);

        expect(fieldsOptionsService.getSchengenOptions).toHaveBeenCalledWith({ region: 'R1 - Region1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SO1' }, { code: NOT_APPLICABLE }], ['code']);
        expect(formData.schengenOptions).toEqual([{ code: 'SO1' }, { code: NOT_APPLICABLE }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'schengen', value: { code: NOT_APPLICABLE } });

    });
    it('should load service formats', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'ST1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getServiceFormats').mockReturnValue(of(new HttpResponse({ body: [{ code: 'SF1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadServiceFormats(addEditForm, query);

        expect(fieldsOptionsService.getServiceFormats).toHaveBeenCalledWith({ shopType: 'ST1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'SF1' }], ['code', 'description']);
        expect(formData.serviceFormats).toEqual([{ code: 'SF1' }]);
    });

    it('should load kitchen concepts', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: { code: 'KT1' } }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getKitchenConcepts').mockReturnValue(of(new HttpResponse({ body: [{ code: 'KC1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadKitchenConcepts(addEditForm, query);

        expect(fieldsOptionsService.getKitchenConcepts).toHaveBeenCalledWith({ shopType: 'KT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ code: 'KC1' }], ['code', 'description']);
        expect(formData.kitchenConcepts).toEqual([{ code: 'KC1' }]);
    });

    it('should load POS technologies', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getPosTechnologies').mockReturnValue(of(new HttpResponse({ body: ['PT1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadPosTechnologies(query);

        expect(fieldsOptionsService.getPosTechnologies).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(['PT1'], ['code']);
        expect(formData.posTechnologies).toEqual(['PT1']);
    });

    it('should load hybrid types', () => {
        const query = 'testQuery';
        const mockResponse = [{ code: 'BTL2-1' }];
        jest.spyOn(fieldsOptionsService, 'getHybridTypes').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadHybridTypes(true, query);

        expect(fieldsOptionsService.getHybridTypes).toHaveBeenCalledWith({ hybridFlag: true, query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.hybridTypes).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'hybridType', value: query });
    });

    it('should load POS tech types', () => {
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getPosTechTypes').mockReturnValue(of(new HttpResponse({ body: ['PTT1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadPosTechTypes(query);

        expect(fieldsOptionsService.getPosTechTypes).toHaveBeenCalledWith({ query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(['PTT1'], ['code']);
        expect(formData.posTechTypes).toEqual(['PTT1']);
    });

    it('should load Avolta FB brands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getAvoltaFbBrands').mockReturnValue(of(new HttpResponse({ body: ['AFB1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadAvoltaFbBrands(addEditForm, query);

        expect(fieldsOptionsService.getAvoltaFbBrands).toHaveBeenCalledWith({ locationBrand: 'Brand1', query });
        expect(formData.avoltaFbBrands).toEqual(['AFB1']);
    });

    it('should load Avolta Hybrid brands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getAvoltaHybridBrands').mockReturnValue(of(new HttpResponse({ body: ['AHB1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadAvoltaHybridBrands(addEditForm, query);

        expect(fieldsOptionsService.getAvoltaHybridBrands).toHaveBeenCalledWith({ locationBrand: 'Brand1', query });
        expect(formData.avoltaHybridBrands).toEqual(['AHB1']);
    });

    it('should load FB Mono brands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand1' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getFbMonoBrands').mockReturnValue(of(new HttpResponse({ body: ['FMB1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadFbMonoBrands(addEditForm, query);

        expect(fieldsOptionsService.getFbMonoBrands).toHaveBeenCalledWith({ locationBrand: 'Brand1', query });
        expect(formData.fbMonoBrands).toEqual(['FMB1']);
    });


    it('should load Taxation Types', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse({ body: ['TaxationType1'] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTaxationTypes(addEditForm, query, false);

        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({ salesType: 'Value', businessType: 'Value', hybridFlag: 'Value', query });
        expect(formData.taxationTypes).toEqual(['TaxationType1']);
    });

    it('should load Taxation Types and preselect duty paid', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse({ body: ['TaxationType1', 'Duty Paid'] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTaxationTypes(addEditForm, query, true);

        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({ salesType: 'Value', businessType: 'Value', hybridFlag: 'Value', query });
        expect(formData.taxationTypes).toEqual(['Duty Paid', 'TaxationType1']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'taxationType', value: 'Duty Paid' });
    });


    it('should load Taxation Types and pass query value in dataSubject', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse({ body: ['TaxationType1'] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadTaxationTypes(addEditForm, query, false);

        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({ salesType: 'Value', businessType: 'Value', hybridFlag: 'Value', query });
        expect(formData.taxationTypes).toEqual(['TaxationType1']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'taxationType', value: [] });
    });

    it('should preselect "Not Applicable" if salesTypeValue is "Not Applicable"', () => {
        const NOT_APPLICABLE_DROPDOWN_OPTION = 'Not Applicable';
        const mockResponse = { body: ['Tax Free', NOT_APPLICABLE_DROPDOWN_OPTION] };
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');
        jest.spyOn(fieldsOptionsService, 'getTaxationTypes').mockReturnValue(of(new HttpResponse(mockResponse)));
        const addEditForm = {
          get: jest.fn().mockImplementation((field: string) => {
            return { value: field === 'salesType' ? NOT_APPLICABLE_DROPDOWN_OPTION : 'Business' };
          }),
        } as any;
        const query = 'some query';
        const preselect = false;
        formData.loadTaxationTypes(addEditForm, query, preselect);
        expect(fieldsOptionsService.getTaxationTypes).toHaveBeenCalledWith({
          salesType: NOT_APPLICABLE_DROPDOWN_OPTION,
          businessType: 'Business',
          hybridFlag: 'Business',
          query,
        });
        expect(formData.taxationTypes).toEqual(['Not Applicable', 'Tax Free']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({
          field: 'taxationType',
          value: NOT_APPLICABLE_DROPDOWN_OPTION,
        });
      });

    it('should load Sales Types and preselect not applicable', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Value' }) } as any;
        const query = 'testQuery';
        jest.spyOn(fieldsOptionsService, 'getSalesTypes').mockReturnValue(of(new HttpResponse({ body: ['SalesType1', NOT_APPLICABLE] })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadSalesTypes(addEditForm, query, true);

        expect(fieldsOptionsService.getSalesTypes).toHaveBeenCalledWith({ locationType: 'Value', query });
        expect(formData.salesTypes).toEqual([NOT_APPLICABLE, 'SalesType1']);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'salesType', value: NOT_APPLICABLE });

    });

    it('should load all brands and emit values', () => {
        jest.spyOn(locationManagementAddEditService, 'getAllBrandIds').mockReturnValue(of([1, 2, 3]));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadAllBrands();

        expect(locationManagementAddEditService.getAllBrandIds).toHaveBeenCalled();
        expect(dataSubjectNextSpy).toHaveBeenCalledTimes(2);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'multiBrand', value: [1, 2, 3] });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'totalBrands', value: 3 });
    });

    it('should get external multi brands by id', () => {
        const multiBrandIds = [1, 2, 3];
        jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(new HttpResponse({ body: { brands: [{ code: 'B1', description: 'Brand1' }, { code: 'B2', description: 'Brand2' }], totalNumberOfBrands: 2 } })));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);

        formData.getExternalMultiBrandsById(multiBrandIds);

        expect(locationManagementAddEditService.getBrandsByIds).toHaveBeenCalledWith(multiBrandIds);
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'B1', description: 'Brand1' }, { code: 'B2', description: 'Brand2' }], ['code', 'description']);
        expect(formData.brands).toEqual([{ code: 'B1', description: 'Brand1' }, { code: 'B2', description: 'Brand2' }]);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'totalBrands', value: 2 });
    });

    it('should load currencies', () => {
        jest.spyOn(locationManagementAddEditService, 'getCurrencies').mockReturnValue(of([{ code: 'USD', description: 'US Dollar' }]));

        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((elements, key) => elements);

        formData.loadCurrencies();

        expect(locationManagementAddEditService.getCurrencies).toHaveBeenCalled();
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'USD', description: 'US Dollar' }], ['code', 'description']);
        expect(helperService.createGroupsWithOptions).toHaveBeenCalledWith([{ code: 'USD', description: 'US Dollar' }], 'code');
        expect(formData.generalCurrencies).toEqual([{ code: 'USD', description: 'US Dollar' }]);
    });

    it('should load new global shop code and emit values', () => {
        const params = { companyCode: 'C1', locationType: 'LT1' } as any;
        const httpResponse: HttpResponse<IGlobalShopCode> = new HttpResponse({ body: { code: 'GSC1', misCode: 'MIS1', codeSmall: 1 } })
        jest.spyOn(locationManagementAddEditService, 'getNewGlobalShopCode').mockReturnValue(of(httpResponse));
        const dataSubjectNextSpy: jest.SpyInstance = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadNewGlobalShopCode(params);

        expect(locationManagementAddEditService.getNewGlobalShopCode).toHaveBeenCalledWith(params);
        expect(dataSubjectNextSpy).toHaveBeenCalledTimes(3);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'globalCode', value: 'GSC1' });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'misCode', value: 'MIS1' });
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'codeSmall', value: 1 });
    });

    it('should load operations', () => {
        const params = { countryId: 12, query: 'testQuery' };
        jest.spyOn(locationManagementAddEditService, 'getOperations').mockReturnValue(of(new HttpResponse({ body: [{ code: 'OP1', name: 'Operation1' }] })));

        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((elements, keys) => elements);

        formData.loadOperations(params);

        expect(locationManagementAddEditService.getOperations).toHaveBeenCalledWith(params);
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalledWith([{ code: 'OP1', name: 'Operation1' }], ['code', 'name']);
        expect(formData.operations).toEqual([{ code: 'OP1', name: 'Operation1' }]);
    });

    it('should load airports by country and operation', () => {
        const params = { countryId: 1, operationId: 23,  query:'' };
        jest.spyOn(locationManagementAddEditService, 'getAirports').mockReturnValue(of(new HttpResponse({ body: [{ iata: 'IATA1', name: 'Airport1' }] })));

        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);

        formData.loadAirportsByCountryAndOperation(params);

        expect(locationManagementAddEditService.getAirports).toHaveBeenCalledWith(params);
        expect(helperService.addLabelToElements).toHaveBeenCalledWith([{ iata: 'IATA1', name: 'Airport1' }], ['iata', 'name']);
        expect(formData.airports).toEqual([{ iata: 'IATA1', name: 'Airport1' }]);
    });

    it('should load status change reasons', () => {
        const reqData = { latestLocationStatusFromHistory: { code: 'LS1' }, lastLocationStatus: { code: 'LS2' }, locationStatus: { code: 'LS3' } } as any;
        const query = 'testQuery';
        jest.spyOn(locationManagementAddEditService, 'getLocationStatusReasonByLocationStatus').mockReturnValue(of(new HttpResponse({ body: ['Reason1'] })));

        jest.spyOn(helperService, 'getCode').mockImplementation(status => status['code']);
        jest.spyOn(visibilityService, 'noTransitionPerformed').mockReturnValue(false);

        formData.loadStatusChangeReasons(reqData, query);

        expect(locationManagementAddEditService.getLocationStatusReasonByLocationStatus).toHaveBeenCalledWith({ fromStatus: 'LS2', toStatus: 'LS3', query });
        expect(formData.locationStatusReasons).toEqual(['Reason1']);
    });

    it('should load status change reasons when no transition performed', () => {
        const reqData = { latestLocationStatusFromHistory: { code: 'LS1' }, lastLocationStatus: { code: 'LS2' }, locationStatus: { code: 'LS3' } } as any;
        const query = 'testQuery';
        jest.spyOn(locationManagementAddEditService, 'getLocationStatusReasonByLocationStatus').mockReturnValue(of(new HttpResponse({ body: ['Reason1'] })));

        jest.spyOn(helperService, 'getCode').mockImplementation(status => status['code']);
        jest.spyOn(visibilityService, 'noTransitionPerformed').mockReturnValue(true);

        formData.loadStatusChangeReasons(reqData, query);

        expect(locationManagementAddEditService.getLocationStatusReasonByLocationStatus).toHaveBeenCalledWith({ fromStatus: 'LS1', toStatus: 'LS2', query });
        expect(formData.locationStatusReasons).toEqual(['Reason1']);
    });

    it('should return options from field when hasBEFiltering is true', () => {
        const field = { hasBEFiltering: true, options: 'securityZones' } as LocationAddEditFormField;
        formData.securityZones = [{ code: 'SZ1' }, { code: 'SZ2' }];

        const options = formData.getOptions(field);

        expect(options).toEqual([{ code: 'SZ1' }, { code: 'SZ2' }]);
    });

    it('should return autocompleteOptions when hasBEFiltering is false', () => {
        const field = { hasBEFiltering: false, options: 'securityZones' } as LocationAddEditFormField;
        formData.autocompleteOptions = [{ code: 'AO1' }, { code: 'AO2' }];

        const options = formData.getOptions(field);

        expect(options).toEqual([{ code: 'AO1' }, { code: 'AO2' }]);
    });

    it('should call all loaders including warehouse types when location is a warehouse', () => {
        const mockReqData = { locationType: 'WAREHOUSE' };
        const mockWarehouseTypes = [
            { code: 'WH1', name: 'Main Warehouse' },
            { code: 'WH2', name: 'Secondary Warehouse' }
        ];
        jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(true);
        jest.spyOn(fieldsOptionsService, 'getWarehouseTypes').mockReturnValue(of(new HttpResponse({ body: mockWarehouseTypes })));
        formData.loadFieldsByLocationType(mockReqData);
        expect(visibilityService.isWarehouseTypeVisible).toHaveBeenCalledWith(mockReqData);
        expect(fieldsOptionsService.getWarehouseTypes).toHaveBeenCalled();
        setTimeout(() => {
            expect(formData.warehouseTypes).toEqual([
                { code: 'WH1', name: 'Main Warehouse', value: 'WH1' },
                { code: 'WH2', name: 'Secondary Warehouse', value: 'WH2' }
            ]);
        }, 0);
    });

    it('should not call loadWarehouseTypes when location is not a warehouse', () => {
        const mockReqData = { locationType: 'STORE' };
        jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(false);
        const spy = jest.spyOn(formData, 'loadWarehouseTypes');
        formData.loadFieldsByLocationType(mockReqData);
        expect(visibilityService.isWarehouseTypeVisible).toHaveBeenCalledWith(mockReqData);
        expect(spy).not.toHaveBeenCalled();
    });
});

describe('Load After Save', () => {
    let formData: LocationManagementFormDataService;
    let helperService: HelperService;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let fieldsOptionsService: LocationManagementFieldsOptionsService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LocationManagementFormDataService,
                HelperService,
                LocationManagementAddEditService,
                LocationManagementFieldsOptionsService,
                LocationManagementVisibilityService
            ],
            imports: [HttpClientTestingModule]
        });
        formData = TestBed.inject(LocationManagementFormDataService);
        helperService = TestBed.inject(HelperService);
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
        fieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
    });

    it('should call loadShopGrades in loadFieldsBySalesType', () => {
        const spy = jest.spyOn(formData, 'loadShopGrades').mockImplementation();
        const reqData = {} as any;
        formData.loadFieldsBySalesType(reqData);
        expect(spy).toHaveBeenCalledWith(reqData, '');
    });

    it('should return early in loadFieldsByBranch if company or branch is missing', () => {
        const spy = jest.spyOn(formData as any, 'loadBackOfficeByBranch');
        formData.loadFieldsByBranch({ company: {}, branch: {} } as any);
        expect(spy).not.toHaveBeenCalled();
    });

    it('should return early in loadAfterSave if company code is missing', () => {
        const spy1 = jest.spyOn(formData as any, 'loadLocalShopCodeByCompany');
        const spy2 = jest.spyOn(formData as any, 'loadCitiesByCountry');
        formData.loadAfterSave({ company: {} } as any);
        expect(spy1).not.toHaveBeenCalled();
        expect(spy2).not.toHaveBeenCalled();
    });

    it('should return early in loadAfterSave if country is missing', () => {
        const spy1 = jest.spyOn(formData as any, 'loadLocalShopCodeByCompany');
        const spy2 = jest.spyOn(formData as any, 'loadCitiesByCountry');
        formData.loadAfterSave({ company: { code: 'C1' } } as any);
        expect(spy1).not.toHaveBeenCalled();
        expect(spy2).not.toHaveBeenCalled();
    });

    it('should call loadLocalShopCodeByCompany and loadCitiesByCountry in loadAfterSave', () => {
        const spy1 = jest.spyOn(formData as any, 'loadLocalShopCodeByCompany').mockImplementation();
        const spy2 = jest.spyOn(formData as any, 'loadCitiesByCountry').mockImplementation();
        formData.loadAfterSave({ company: { code: 'C1' }, country: { id: 1 }, id: 2 } as any);
        expect(spy1).toHaveBeenCalledWith({ companyCode: 'C1' });
        expect(spy2).toHaveBeenCalledWith({ countryId: 1, locationId: 2 });
    });

    it('should process companies in loadCompanies', () => {
        jest.spyOn(locationManagementAddEditService, 'getCompanies').mockReturnValue(of([{ code: 'C1', name: 'Company1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((arr, key) => arr);
        const dataSubjectSpy = jest.spyOn(formData.dataSubject$, 'next');
        formData.loadCompanies();
        expect(helperService.addLabelAndSortByCode).toHaveBeenCalled();
        expect(helperService.createGroupsWithOptions).toHaveBeenCalled();
        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'company' });
    });

    it('should process brands in loadBrands', () => {
        jest.spyOn(locationManagementAddEditService, 'getBrands').mockReturnValue(of({ content: [{ code: 'B1', description: 'Brand1' }] } as any));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        formData.loadBrands('query');
        expect(formData.brands).toEqual([{ code: 'B1', description: 'Brand1' }]);
    });

    it('should process fbMultiBrands in loadFbMultiBrands', () => {
        const addEditForm = { get: jest.fn().mockReturnValue({ value: 'Brand&1' }) } as any;
        jest.spyOn(fieldsOptionsService, 'getFbBrands').mockReturnValue(of({ content: [{ code: 'FB1', description: 'FB Brand1' }] } as any));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        formData.loadFbMultiBrands(addEditForm, 'query');
        expect(formData.fbMultiBrands).toEqual([{ code: 'FB1', description: 'FB Brand1' }]);
    });

    it('should process categories in loadCategories', () => {
        jest.spyOn(locationManagementAddEditService, 'getCategories').mockReturnValue(of([{ code: 'CAT1', description: 'Category1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        formData.loadCategories();
        expect(formData.categories).toEqual([{ code: 'CAT1', description: 'Category1' }]);
    });

    it('should process currencies in loadCurrencies', () => {
        jest.spyOn(locationManagementAddEditService, 'getCurrencies').mockReturnValue(of([{ code: 'CUR1', description: 'Currency1' }]));
        jest.spyOn(helperService, 'addLabelAndSortByCode').mockImplementation((arr, keys) => arr);
        jest.spyOn(helperService, 'createGroupsWithOptions').mockImplementation((arr, key) => arr);
        formData.loadCurrencies();
        expect(formData.generalCurrencies).toEqual([{ code: 'CUR1', description: 'Currency1' }]);
    });

    it('should process region and subregion in loadFieldsByCompany', () => {
        const company = {
            code: 'C1',
            id: 1,
            region: { id: 1, code: 'R1', name: 'Region1' },
            subregion: { id: 2, code: 'SR1', name: 'Subregion1', shortName: 'SR' }
        } as any;
        jest.spyOn(helperService, 'setLabelOnEntity').mockImplementation((entity, keys, shortName?) => 'label');
        const dataSubjectSpy = jest.spyOn(formData.dataSubject$, 'next');
        formData.loadFieldsByCompany(company);
        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'region-company', value: company.region });
        expect(dataSubjectSpy).toHaveBeenCalledWith({ field: 'subregion-company', value: company.subregion });
    });

    it('should process cluster, division, country, and local shop code in loadFieldsByCompany', () => {
        const company = { code: 'C1', id: 1 } as any;
        jest.spyOn(formData as any, 'loadRegionByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadClusterByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadDivisionByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadCountryByCompany').mockImplementation();
        jest.spyOn(formData as any, 'loadLocalShopCodeByCompany').mockImplementation();
        formData.loadFieldsByCompany(company);
        expect((formData as any).loadRegionByCompany).toHaveBeenCalledWith(company);
        expect((formData as any).loadClusterByCompany).toHaveBeenCalledWith({ companyId: company.id });
        expect((formData as any).loadDivisionByCompany).toHaveBeenCalledWith({ companyCode: company.code });
        expect((formData as any).loadCountryByCompany).toHaveBeenCalledWith({ companyCode: company.code });
        expect((formData as any).loadLocalShopCodeByCompany).toHaveBeenCalledWith({ companyCode: company.code });
    });

    it('should call loadTerminalsByAirport in loadFieldsByAirport', () => {
        const spy = jest.spyOn(formData, 'loadTerminalsByAirport').mockImplementation();
        const reqData = {} as any;
        formData.loadFieldsByAirport(reqData);
        expect(spy).toHaveBeenCalledWith(reqData);
    });

    it('should call loadCitiesByCountry and loadBranchesByCountry in loadFieldsByCountry', () => {
        const spy1 = jest.spyOn(formData as any, 'loadCitiesByCountry').mockImplementation();
        const spy2 = jest.spyOn(formData as any, 'loadBranchesByCountry').mockImplementation();
        formData.loadFieldsByCountry({ company: { code: 'C1' }, country: { id: 1 }, id: 2 } as any);
        expect(spy1).toHaveBeenCalledWith({ countryId: 1, locationId: 2 });
        expect(spy2).toHaveBeenCalledWith({ companyCode: 'C1', countryId: 1, locationId: 2 });
    });

    it('should load business types level 2', () => {
        const query = 'testQuery';
        const mockResponse = [{ code: 'BTL2-1' }];
        jest.spyOn(fieldsOptionsService, 'getBusinessTypesLevel2').mockReturnValue(of(new HttpResponse({ body: mockResponse })));
        jest.spyOn(helperService, 'addLabelToElements').mockImplementation((elements, keys) => elements);
        const dataSubjectNextSpy = jest.spyOn(formData.dataSubject$, 'next');

        formData.loadBusinessTypesLevel2('BT1', query);

        expect(fieldsOptionsService.getBusinessTypesLevel2).toHaveBeenCalledWith({ businessType: 'BT1', query });
        expect(helperService.addLabelToElements).toHaveBeenCalledWith(mockResponse, ['code']);
        expect(formData.businessTypesLevel2).toEqual(mockResponse);
        expect(dataSubjectNextSpy).toHaveBeenCalledWith({ field: 'businessTypeLvl2', value: query });
    });
});
