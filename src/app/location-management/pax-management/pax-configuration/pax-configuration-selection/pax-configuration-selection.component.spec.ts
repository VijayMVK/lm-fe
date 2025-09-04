import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { PaxConfigurationSelectionComponent } from './pax-configuration-selection.component';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { PaxConfigurationService } from '../pax-configuration.service';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { HttpResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('PaxConfigurationSelectionComponent', () => {
    let component: PaxConfigurationSelectionComponent;
    let fixture: ComponentFixture<PaxConfigurationSelectionComponent>;
    let mockRouter: jest.Mocked<Router>;
    let mockActivatedRoute: Partial<ActivatedRoute>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockPaxConfigService: jest.Mocked<PaxConfigurationService>;

    beforeEach(async () => {
        mockRouter = {
            getCurrentNavigation: jest.fn(() => ({
                extras: { state: { configuration: { companies: [{ id: 1, name: 'Company 1' }] } as IPaxOverviewSelection } },
            })),
        } as unknown as jest.Mocked<Router>;

        mockActivatedRoute = {
            snapshot: { params: {} },
        } as Partial<ActivatedRoute>;

        mockHelperService = {
            addLabelAndSortByCode: jest.fn((data) => data),
        } as unknown as jest.Mocked<HelperService>;

        mockPaxConfigService = {
            getSubregions: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getCountriesBySubregion: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getCompaniesByCountry: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getOperationsByCountry: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getOperationsByCompany: jest.fn(() => of(new HttpResponse({ body: [] }))),
        } as unknown as jest.Mocked<PaxConfigurationService>;

        await TestBed.configureTestingModule({
            imports: [FormsModule],
            schemas: [NO_ERRORS_SCHEMA],
            declarations: [PaxConfigurationSelectionComponent],
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: HelperService, useValue: mockHelperService },
                { provide: PaxConfigurationService, useValue: mockPaxConfigService },
                LocationManagementTrackByService,
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PaxConfigurationSelectionComponent);
        component = fixture.componentInstance;
    });

    describe('getConfigurationFromState', () => {
        it('should inject paxConfigService and helperService', () => {
            expect(component['paxConfigService']).toBe(mockPaxConfigService);
            expect(component['helperService']).toBe(mockHelperService);
        });

        it('should do nothing if no state is present in navigation extras', () => {
            mockRouter.getCurrentNavigation = jest.fn(() => ({ extras: {} } as any));
            component.getConfigurationFromState();
            expect(mockRouter.getCurrentNavigation).toHaveBeenCalled();
        });
    });

    describe('hasOnlyOneSubregion', () => {
        it('should return true if there is exactly one subregion', () => {
            component.subregions = [{ id: 1, name: 'Test Subregion' }];
            expect(component.hasOnlyOneSubregion()).toBe(true);
        });

        it('should return false if there are no subregions', () => {
            component.subregions = [];
            expect(component.hasOnlyOneSubregion()).toBe(false);
        });
    });

    describe('getSubregions', () => {
        it('should fetch subregions and set the selected subregion if only one exists', () => {
            const mockSubregions = [{ id: 1, name: 'Subregion 1' }];
            mockPaxConfigService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
            component.getSubregions();
            expect(mockPaxConfigService.getSubregions).toHaveBeenCalled();
            expect(component.subregions).toEqual(mockSubregions);
            expect(component.selectedSubregion).toEqual(mockSubregions[0]);
        });

        it('should fetch subregions and set the selected subregion if only one exists and configuration has value', () => {
            const mockSubregions = [{ id: 1, name: 'Subregion 1' }];
            component.configuration = { subregions: mockSubregions };
            mockPaxConfigService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
            component.isCountryVisible = jest.fn().mockReturnValue(false);
            const getCountriesByClusterSpy = jest.spyOn(component, 'getCountriesByCluster').mockImplementation(() => { });
            component.getSubregions();
            expect(mockPaxConfigService.getSubregions).toHaveBeenCalled();
            expect(getCountriesByClusterSpy).toHaveBeenCalled();
            expect(component.subregions).toEqual(mockSubregions);
            expect(component.selectedSubregion).toEqual(mockSubregions[0]);
        });

        it('should fetch subregions and set the selected subregion if more than one exists', () => {
            const mockSubregions = [{ id: 1, name: 'Subregion 1' }, { id: 2, name: 'Subregion 2' }];
            component.configuration = { subregions: mockSubregions };
            mockPaxConfigService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
            const getCountriesByClusterSpy = jest.spyOn(component, 'getCountriesByCluster').mockImplementation(() => { });
            component.isCountryVisible = jest.fn().mockReturnValue(true);
            component.hasOnlyOneSubregion = jest.fn().mockReturnValue(false);
            component.getSubregions();
            expect(getCountriesByClusterSpy).toHaveBeenCalled();
            expect(component.selectedSubregion).toEqual(mockSubregions[0]);
        });
    });

    describe('getCountriesByCluster', () => {
        it('should fetch countries and set the selected country if only one exists', () => {
            const mockCountries = [{ id: 1, name: 'Country 1' }];
            component.selectedSubregion = { id: 1, name: 'Subregion 1' };
            mockPaxConfigService.getCountriesBySubregion.mockReturnValue(of(new HttpResponse({ body: mockCountries })));
            component.getCountriesByCluster();
            expect(mockPaxConfigService.getCountriesBySubregion).toHaveBeenCalled();
            expect(component.countries).toEqual(mockCountries);
            expect(component.selectedCountry).toEqual(mockCountries[0]);
        });

        it('should fetch countries and set the selected country if more than one exist', () => {
            const mockCountries = [{ id: 1, name: 'Country 1' }];
            component.configuration = { countries: mockCountries };
            const getCompaniesByCountrySpy = jest.spyOn(component, 'getCompaniesByCountry').mockImplementation(() => { });
            component.hasOnlyOneCountry = jest.fn().mockReturnValue(false);
            component.isCompanyVisible = jest.fn().mockReturnValue(true);
            component.selectedSubregion = { id: 1, name: 'Subregion 1' };
            mockPaxConfigService.getCountriesBySubregion.mockReturnValue(of(new HttpResponse({ body: mockCountries })));
            component.getCountriesByCluster();
            expect(getCompaniesByCountrySpy).toHaveBeenCalled();
            expect(component.selectedCountry).toEqual(mockCountries[0]);
        });
    });

    describe('getCompaniesByCountry', () => {
        it('should fetch companies and set the selected company if present in configuration', () => {
            const mockCompanies = [{ id: 1, name: 'Company 1' }];
            component.selectedCountry = { id: 1, name: 'Country 1' };
            component.selectedSubregion = { id: 1, name: 'Subregion 1' };
            component.configuration = { companies: [{ id: 1, name: 'Company 1' }] } as IPaxOverviewSelection;

            mockPaxConfigService.getCompaniesByCountry.mockReturnValue(of(new HttpResponse({ body: mockCompanies })));
            component.getCompaniesByCountry();
            expect(mockPaxConfigService.getCompaniesByCountry).toHaveBeenCalled();
            expect(component.companies).toEqual(mockCompanies);
            expect(component.selectedCompany).toEqual(mockCompanies[0]);
        });
    });

    describe('isOperationDisabled', () => {
        it('should return true if there is only one operation', () => {
            component.operations = [{ id: 1, name: 'Operation 1' }];
            expect(component.isOperationDisabled()).toBe(true);
        });

        it('should return true if the company is visible but no company is selected', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
            component.selectedCompany = null;
            expect(component.isOperationDisabled()).toBe(true);
        });

        it('should return false if the company is visible and a company is selected', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
            component.selectedCompany = { id: 1, name: 'Company 1' };
            expect(component.isOperationDisabled()).toBe(false);
        });

        it('should return true if no country is selected and company is not visible', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            component.selectedCountry = null;
            expect(component.isOperationDisabled()).toBe(true);
        });

        it('should return false if a country is selected and company is not visible', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            component.selectedCountry = { id: 1, name: 'Country 1' };
            expect(component.isOperationDisabled()).toBe(false);
        });

        it('should return false if there are multiple operations and all required conditions are met', () => {
            component.operations = [
                { id: 1, name: 'Operation 1' },
                { id: 2, name: 'Operation 2' },
            ];
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            component.selectedCountry = { id: 1, name: 'Country 1' };
            expect(component.isOperationDisabled()).toBe(false);
        });
    });

    describe('onConfigurationLevelChange()', () => {
        let clearCompanyAndSubfieldsSpy: jest.SpyInstance;
        let clearOperationAndSubfieldsSpy: jest.SpyInstance;
        let clearCompanySpy: jest.SpyInstance;
        let getOperationsByCompanySpy: jest.SpyInstance;
        let getCompaniesByCountrySpy: jest.SpyInstance;
        let getOperationsByCountrySpy: jest.SpyInstance;
        let getCountriesByClusterSpy: jest.SpyInstance;
        let getSubregionsSpy: jest.SpyInstance;

        beforeEach(() => {
            clearCompanyAndSubfieldsSpy = jest.spyOn(component, 'clearCompanyAndSubfields');
            clearOperationAndSubfieldsSpy = jest.spyOn(component, 'clearOperationAndSubfields');
            clearCompanySpy = jest.spyOn((component as any), 'clearCompany');
            getOperationsByCompanySpy = jest.spyOn(component, 'getOperationsByCompany');
            getCompaniesByCountrySpy = jest.spyOn(component, 'getCompaniesByCountry');
            getOperationsByCountrySpy = jest.spyOn(component, 'getOperationsByCountry');
            getCountriesByClusterSpy = jest.spyOn(component, 'getCountriesByCluster');
            getSubregionsSpy = jest.spyOn(component, 'getSubregions');

            component.configurationLevelOptions = [
                { value: 'COUNTRY' },
                { value: 'COMPANY' },
                { value: 'OPERATION' }
            ];
        });

        it('should handle COUNTRY configuration level', () => {
            component.selectedConfigurationLevel = 'COUNTRY';
            component.selectedSubregion = { id: 1 };
            component.selectedCountry = { id: 1 };
            component.selectedCompany = null;
            component.selectedOperation = null;

            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            jest.spyOn(component, 'isOperationVisible').mockReturnValue(true);
            jest.spyOn(component, 'isCountryVisible').mockReturnValue(false);
            jest.spyOn(component, 'isSubregionVisible').mockReturnValue(true);

            component.onConfigurationLevelChange();

            expect(clearCompanyAndSubfieldsSpy).toHaveBeenCalled();
            expect(getOperationsByCountrySpy).toHaveBeenCalled();
            expect(getCountriesByClusterSpy).not.toHaveBeenCalled();
            expect(getSubregionsSpy).not.toHaveBeenCalled();
        });

        it('should handle COMPANY configuration level', () => {
            component.selectedConfigurationLevel = 'COMPANY';
            component.selectedSubregion = { id: 1 };
            component.selectedCountry = { id: 1 };
            component.selectedCompany = { id: 1 };
            component.selectedOperation = null;
            jest.spyOn(component, 'isOperationVisible').mockReturnValue(true);
            component.onConfigurationLevelChange();
            expect(clearOperationAndSubfieldsSpy).toHaveBeenCalled();
            expect(getOperationsByCompanySpy).toHaveBeenCalled();
        });

        it('should handle OPERATION configuration level', () => {
            component.selectedConfigurationLevel = 'OPERATION';
            component.selectedSubregion = { id: 1 };
            component.selectedCountry = { id: 1 };
            component.selectedCompany = null;
            component.selectedOperation = null;
            jest.spyOn(component, 'isOperationVisible').mockReturnValue(false);
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
            component.onConfigurationLevelChange();
            expect(clearCompanySpy).toHaveBeenCalled();
            expect(getCompaniesByCountrySpy).toHaveBeenCalled();
        });
    });

    it('should return true if configuration is on specified level', () => {
        component.selectedConfigurationLevel = 'COMPANY';
        expect(component.isConfigurationOnLevel('COMPANY')).toBeTruthy();
        expect(component.isConfigurationOnLevel('COUNTRY')).toBeFalsy();
    });

    it('should return correct visibility for each configuration level', () => {
        component.selectedConfigurationLevel = 'OPERATION';
        expect(component.isOperationVisible()).toBeTruthy();
        expect(component.isCompanyVisible()).toBeFalsy();
        expect(component.isCountryVisible()).toBeTruthy();
        expect(component.isSubregionVisible()).toBeTruthy();
        component.selectedConfigurationLevel = 'COMPANY';
        expect(component.isCompanyVisible()).toBeTruthy();
        expect(component.isSubregionVisible()).toBeTruthy();
        component.selectedConfigurationLevel = 'COUNTRY';
        expect(component.isCountryVisible()).toBeTruthy();
        expect(component.isSubregionVisible()).toBeTruthy();
    });

    it('should detect if only one subregion, country, company, or operation exists', () => {
        component.subregions = [{ id: 1 }];
        component.countries = [{ id: 1 }];
        component.companies = [{ id: 1 }];
        component.operations = [{ id: 1 }];
        expect(component.hasOnlyOneSubregion()).toBeTruthy();
        expect(component.hasOnlyOneCountry()).toBeTruthy();
        expect(component.hasOnlyOneCompany()).toBeTruthy();
        expect(component.hasOnlyOneOperation()).toBeTruthy();
        component.subregions.push({ id: 2 });
        expect(component.hasOnlyOneSubregion()).toBeFalsy();
    });

    describe('clearAndSubfields methods', () => {
        beforeEach(() => {
            component.selectedSubregion = { id: 1 };
            component.selectedCountry = { id: 1 };
            component.selectedCompany = { id: 1 };
            component.selectedOperation = { id: 1 };
        });

        it('should clear subregion and its subfields correctly', () => {
            component.clearSubregionAndSubfields();
            expect(component.selectedSubregion).toBeNull();
            expect(component.selectedCountry).toBeNull();
            expect(component.selectedCompany).toBeNull();
            expect(component.selectedOperation).toBeNull();
        });

        it('should clear country and its subfields correctly', () => {
            component.clearCountryAndSubfields();
            expect(component.selectedCountry).toBeNull();
            expect(component.selectedCompany).toBeNull();
            expect(component.selectedOperation).toBeNull();
        });

        it('should clear company and its subfields correctly', () => {
            component.clearCompanyAndSubfields();
            expect(component.selectedCompany).toBeNull();
            expect(component.selectedOperation).toBeNull();
        });

        it('should clear operation correctly', () => {
            component.clearOperationAndSubfields();
            expect(component.selectedOperation).toBeNull();
        });
    });

    it('should check if view is disabled based on form validity and emission state', () => {
        component.configurationSelectionForm = { valid: true } as any;
        component.configurationEmitted = false;
        expect(component.isViewDisabled()).toBeFalsy();

        component.configurationSelectionForm = { valid: false } as any;
        expect(component.isViewDisabled()).toBeTruthy();

        component.configurationSelectionForm = { valid: true } as any;
        component.configurationEmitted = true;
        expect(component.isViewDisabled()).toBeTruthy();
    });
    it('should check if dropdowns are disabled based on selections and counts', () => {
        component.selectedConfigurationLevel = null;
        component.subregions = [{ id: 1 }];
        expect(component.isSubregionDisabled()).toBeTruthy();

        component.selectedConfigurationLevel = 'COMPANY';
        component.subregions = [{ id: 1 }];
        expect(component.isSubregionDisabled()).toBeTruthy();

        component.subregions.push({ id: 2 });
        expect(component.isSubregionDisabled()).toBeFalsy();

        component.selectedSubregion = null;
        component.countries = [{ id: 1 }];
        expect(component.isCountryDisabled()).toBeTruthy();

        component.selectedSubregion = { id: 1 };
        expect(component.isCountryDisabled()).toBeTruthy();

        component.countries.push({ id: 2 });
        expect(component.isCountryDisabled()).toBeFalsy();

        component.selectedCountry = null;
        component.companies = [{ id: 1 }];
        expect(component.isCompanyDisabled()).toBeTruthy();

        component.selectedCountry = { id: 1 };
        expect(component.isCompanyDisabled()).toBeTruthy();

        component.companies.push({ id: 2 });
        expect(component.isCompanyDisabled()).toBeFalsy();
    });
    it('should return correct label from searchDisplayFn', () => {
        expect(component.searchDisplayFn(null)).toBeUndefined();
        expect(component.searchDisplayFn({ label: 'L1' })).toBe('L1');
        expect(component.searchDisplayFn({ description: 'D1' })).toBe('D1');
        expect(component.searchDisplayFn({ name: 'N1' })).toBe('N1');
    });
    it('should populate visible list on autocomplete focus and search', () => {
        component.subregions = [
            { id: 1, label: 'One' },
            { id: 1, label: 'Two' },
            { id: 1, label: 'Three' },
            { id: 1, label: 'Another' },
        ];
        component.visibleSubregions = [];

        component.onAutocompleteFocus('visibleSubregions', 'subregions');
        expect(component.visibleSubregions.length).toBe(4);

        const event = { target: { value: 'th' } };
        component.onAutocompleteSearch('visibleSubregions', 'subregions', event);
        expect(component.visibleSubregions.length).toBe(2);
    });

    it('should clear selection on autocomplete blur if value is string', () => {
        const clearMethod = 'clearCompany';
        component.selectedCompany = { id: 1 };
        const spy = jest.spyOn((component as any), 'clearCompany');
        component.onAutocompleteBlur('Some string', clearMethod);
        expect(spy).toHaveBeenCalled();
    });
    it('should emit configuration and set flag, or reset it on close', () => {
        const emitSpy = jest.spyOn(component.onConfigurationChange, 'emit');
        component.selectedSubregion = { id: 1, name: 'Subregion 1' };
        component.selectedCountry = { id: 1, name: 'country' };
        component.selectedCompany = { id: 1, name: 'company' };
        component.selectedOperation = { id: 1, name: 'op' };
        component.emitConfiguration();

        expect(emitSpy).toHaveBeenCalledWith({
            subregion: { id: 1, name: 'Subregion 1' },
            country: { id: 1, name: 'country' },
            company: { id: 1, name: 'company' },
            operation: { id: 1, name: 'op' }
        });
        expect(component.configurationEmitted).toBeTruthy();

        component.closeVersionsOverview();
        expect(emitSpy).toHaveBeenCalledWith(null);
        expect(component.configurationEmitted).toBeFalsy();
    });

    it('should clear selected operation if multiple operations exist', () => {
        const operationsMock = [
            { id: 1, code: 'OP1', name: 'Operation 1' },
            { id: 2, code: 'OP2', name: 'Operation 2' }
        ];
        const response = new HttpResponse({ body: operationsMock });
        mockPaxConfigService.getOperationsByCountry.mockReturnValue(of(response));
        component.selectedCountry = { id: 10 };
        component.selectedSubregion = { id: 20 };
        jest.spyOn(component, 'hasOnlyOneOperation').mockReturnValue(false);
        const clearSpy = jest.spyOn((component as any), 'clearOperation');

        component.getOperationsByCountry();

        expect(clearSpy).toHaveBeenCalled();
        expect(component.selectedOperation).toBeNull();
    });
    it('should get operations by company and clear operation subfields if operation is visible', () => {
        jest.spyOn(component, 'isOperationVisible').mockReturnValue(true);
        const getOpsSpy = jest.spyOn(component, 'getOperationsByCompany').mockImplementation();
        const clearSpy = jest.spyOn(component, 'clearOperationAndSubfields').mockImplementation();

        component.onCompanyChange();

        expect(getOpsSpy).toHaveBeenCalled();
        expect(clearSpy).toHaveBeenCalled();
    });

    it('should do nothing if operation is not visible', () => {
        jest.spyOn(component, 'isOperationVisible').mockReturnValue(false);
        const getOpsSpy = jest.spyOn(component, 'getOperationsByCompany');
        const clearSpy = jest.spyOn(component, 'clearOperationAndSubfields');

        component.onCompanyChange();

        expect(getOpsSpy).not.toHaveBeenCalled();
        expect(clearSpy).not.toHaveBeenCalled();
    });
    it('should return true if company is visible and selectedCompany is set', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
        component.selectedCompany = { id: 1 };

        expect(component.isOperationTooltipDisabled()).toBe(true);
    });

    it('should return false if company is visible and selectedCompany is not set', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
        component.selectedCompany = null;

        expect(component.isOperationTooltipDisabled()).toBe(false);
    });

    it('should fallback to checking selectedCountry if company is not visible', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
        component.selectedCountry = { id: 2 };

        expect(component.isOperationTooltipDisabled()).toBe(true);
    });

    it('should return false if neither selectedCompany nor selectedCountry is set', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
        component.selectedCountry = null;

        expect(component.isOperationTooltipDisabled()).toBe(false);
    });
});
