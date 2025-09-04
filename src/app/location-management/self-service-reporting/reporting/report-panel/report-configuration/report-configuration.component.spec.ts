import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReportConfigurationComponent } from './report-configuration.component';
import { ReportingService } from '../../reporting.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { SelfServiceReportingModule } from '../../../self-service-reporting.module';
import { FormsModule, NgForm } from '@angular/forms';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { IReportingRow } from 'app/location-management/models/reporting-table-row.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { HttpResponse } from '@angular/common/http';

describe('ReportConfigurationComponent (Jest)', () => {
    let component: ReportConfigurationComponent;
    let fixture: ComponentFixture<ReportConfigurationComponent>;

    const mockReportingService = {
        getFormSection: jest.fn(),
        getSubRegions: jest.fn(),
        getCountriesBySubRegion: jest.fn(),
        getCompanies: jest.fn()
    };

    const mockHelperService = {
        addLabelAndSortByCode: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SelfServiceReportingModule, FormsModule],
            providers: [
                { provide: ReportingService, useValue: mockReportingService },
                { provide: HelperService, useValue: mockHelperService },
                LocationManagementTrackByService
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(ReportConfigurationComponent);
        component = fixture.componentInstance;
        component.fields = [
            { field: 'company', formControl: [{ id: 1 }] },
            { field: 'country', formControl: [{ id: 1 }] },
            { field: 'subRegion', formControl: [{ id: 1 }] },
        ];
        component.configurationForm = {
            statusChanges: of('VALID')
        } as NgForm;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should set currentDate on init', () => {
        component.ngOnInit();
        expect(component.currentDate).toBeDefined();
    });

    it('should listen to form changes in ngAfterViewInit', () => {
        const emitSpy = jest.spyOn(component.onConfigurationSelection, 'emit');
        component.configurationEmitted = true;

        component.ngAfterViewInit();

        expect(emitSpy).toHaveBeenCalledWith(null);
        expect(component.configurationEmitted).toBe(false);
    });

    it('should handle panelData input and trigger data fetch', () => {
        const mockRow = { reportName: 'TestReport' } as IReportingRow;
        mockReportingService.getFormSection.mockReturnValue({ fields: [] });
        mockReportingService.getSubRegions.mockReturnValue(of({ body: [] }));

        component.panelData = mockRow;

        expect(mockReportingService.getFormSection).toHaveBeenCalledWith('TestReport');
        expect(mockReportingService.getSubRegions).toHaveBeenCalled();
    });

    it('should emit selected configuration', fakeAsync(() => {
        const emitSpy = jest.spyOn(component.onConfigurationSelection, 'emit');

        component.fields = [
            { field: 'subRegion', formControl: [{ id: 1 }] },
            { field: 'country', formControl: [{ id: 2 }] },
            { field: 'company', formControl: [{ id: 3 }] },
            { field: 'startDate', formControl: new Date('2024-01-01') },
            { field: 'endDate', formControl: new Date('2024-12-31') },
            { field: 'allLocations', formControl: true },
            { field: 'fullHistorical', formControl: false }
        ] as any;

        component.configurationForm = { valid: true } as any;

        component.emitSelectedConfiguration();
        tick();

        expect(emitSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                configuration: {
                    subRegions: [1],
                    countries: [2],
                    companies: [3],
                    fromDate: '2024-01-01',
                    toDate: '2024-12-31',
                    allLocationsSelected: true,
                    allPeriodsSelected: false
                },
                isValid: true
            })
        );
    }));

    it('should clear subregion and related fields', () => {
        component.fields = [
            { field: 'subRegion', formControl: [{}] },
            { field: 'country', formControl: [{}] },
            { field: 'company', formControl: [{}] }
        ] as any;

        component.clearSubRegionAndSubfields();

        expect(component.getFieldValue('subRegion')).toBeNull();
        expect(component.getFieldValue('country')).toBeNull();
        expect(component.getFieldValue('company')).toBeNull();
    });

    it('should handle onLocationChange checked', () => {
        const event = { checked: true } as MatCheckboxChange;
        const emitSpy = jest.spyOn(component, 'emitSelectedConfiguration');
        component.onLocationChange(event);
        expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle onFullHistoricalChange', () => {
        const emitSpy = jest.spyOn(component, 'emitSelectedConfiguration');
        component.fields = [
            { field: 'startDate', inputType: 'date' },
            { field: 'endDate', inputType: 'month' }
        ] as any;

        component.onFullHistoricalChange({ checked: true } as MatCheckboxChange);
        expect(emitSpy).toHaveBeenCalled();
    });

    it('should call getCountriesBySubRegion on subRegion change', () => {
        mockReportingService.getCountriesBySubRegion = jest.fn().mockReturnValue(of({ body: [] }));
        mockHelperService.addLabelAndSortByCode = jest.fn().mockReturnValue([]);
        component.onSubRegionChange();
        expect(mockReportingService.getCountriesBySubRegion).toHaveBeenCalledWith({ subregions: [1] });
    });

    it('should call getCountriesBySubRegion when fetching subregions and receiving only 1', () => {
        jest.spyOn(mockReportingService, 'getSubRegions').mockReturnValue(of(new HttpResponse({body: [{}]})));
        jest.spyOn(mockHelperService, 'addLabelAndSortByCode').mockReturnValue([{}]);
        const getCountriesBySubregionSpy = jest.spyOn(component, 'getCountriesBySubRegion');

        component.getSubRegions();

        expect(getCountriesBySubregionSpy).toHaveBeenCalled();
    });

    it('should call getCompanies when fetching countries by subregion and receiving only 1', () => {
        jest.spyOn(mockReportingService, 'getCountriesBySubRegion').mockReturnValue(of(new HttpResponse({body: [{}]})));
        jest.spyOn(mockHelperService, 'addLabelAndSortByCode').mockReturnValue([{}]);
        const getCompaniesSpy = jest.spyOn(component, 'getCompanies');

        component.getCountriesBySubRegion();

        expect(getCompaniesSpy).toHaveBeenCalled();

    });

    it('should call getCompanies on country change', () => {
        mockReportingService.getCompanies = jest.fn().mockReturnValue(of({ body: [] }));
        mockHelperService.addLabelAndSortByCode = jest.fn().mockReturnValue([]);
        const spy = jest.spyOn(component, 'getCompanies');
        component.onCountryChange();
        expect(spy).toHaveBeenCalled();
    });

    it('should update and emit on company change', () => {
        component.fields = [{ field: 'company', formControl: [] }] as any;
        component.companies = [];
        const spy = jest.spyOn(component, 'emitSelectedConfiguration');
        component.onCompanyChange();
        expect(spy).toHaveBeenCalled();
    });

    it('should return correct value from getFieldValue', () => {
        component.fields = [{ field: 'testField', formControl: 'testValue' }] as any;
        expect(component.getFieldValue('testField')).toBe('testValue');
    });

    it('should return undefined if getFieldValue does not find field', () => {
        component.fields = [] as any;
        expect(component.getFieldValue('missing')).toBeUndefined();
    });

    it('should set form control value with setFieldValue', () => {
        component.fields = [{ field: 'testField', formControl: null }] as any;
        component.setFieldValue('testField', 'newValue');
        expect(component.fields[0].formControl).toBe('newValue');
    });

    it('fieldHasParent should return false if parentField is missing', () => {
        expect(component.fieldHasParent({} as any)).toBe(false);
    });

    it('parentFieldIsEmpty should return true if parentField is empty', () => {
        component.fields = [{ field: 'parentField', formControl: [] }] as any;
        expect(component.parentFieldIsEmpty({ parentField: 'parentField' } as any)).toBe(true);
    });

    it('parentFieldIsEmpty should return false if parentField has value', () => {
        component.fields = [{ field: 'parentField', formControl: [1] }] as any;
        expect(component.parentFieldIsEmpty({ parentField: 'parentField' } as any)).toBe(false);
    });

    it('isAllLocationChecked should return false if not set', () => {
        component.fields = [{ field: 'allLocations', formControl: null }] as any;
        expect(component.isAllLocationChecked()).toBe(false);
    });

    it('isFullHistoricalChecked should return false if not set', () => {
        component.fields = [{ field: 'fullHistorical', formControl: null }] as any;
        expect(component.isFullHistoricalChecked()).toBe(false);
    });

    it('toISOString should return empty string if date is null', () => {
        expect(component['toISOString'](null)).toBe('');
    });

    it('getIds should return empty array if no selected items', () => {
        expect(component['getIds']([])).toEqual([]);
    });

    it('getIds should map ids from selected items', () => {
        expect(component['getIds']([{ id: 1 }, { id: 2 }])).toEqual([1, 2]);
    });

    it('onDateChange should update form field and emit config', () => {
        const emitSpy = jest.spyOn(component, 'emitSelectedConfiguration');
        const field = { field: 'startDate' } as any;
        component.setFieldValue = jest.fn();
        component.onDateChange('2023-01-01', field);
        expect(component.setFieldValue).toHaveBeenCalledWith('startDate', '2023-01-01');
        expect(emitSpy).toHaveBeenCalled();
    });

    it('onClose should blur calendar input field', () => {
        const calendar = {
            inputfieldViewChild: {
                nativeElement: {
                    blur: jest.fn()
                }
            }
        } as any;
        component.onClose(calendar);
        expect(calendar.inputfieldViewChild.nativeElement.blur).toHaveBeenCalled();
    });

    it('hasOnlyOneSubRegion should return true if only one subregion', () => {
        component.subRegions = [{ id: 1 }] as any;
        expect(component.hasOnlyOneSubRegion()).toBe(true);
    });

    it('hasOnlyOneCompany should return true if only one company', () => {
        component.companies = [{ id: 1 }] as any;
        expect(component.hasOnlyOneCompany()).toBe(true);
    });

    it('hasOnlyOneCountry should return true if only one country', () => {
        component.countries = [{ id: 1 }] as any;
        expect(component.hasOnlyOneCountry()).toBe(true);
    });

    it('isCountryDisabled should return true if subRegion not selected', () => {
        component.fields = [{ field: 'subRegion', formControl: null }] as any;
        expect(component.isCountryDisabled()).toBe(true);
    });

    it('isCompanyDisabled should return true if country not selected', () => {
        component.fields = [{ field: 'country', formControl: null }] as any;
        expect(component.isCompanyDisabled()).toBe(true);
    });

    it('selectDeselectAll should trigger selectDeselectSubRegions', () => {
        const spy = jest.spyOn(component as any, 'selectDeselectSubRegions');
        component.selectDeselectAll('subRegions');
        expect(spy).toHaveBeenCalled();
    });

    it('selectDeselectAll should trigger selectDeselectCountries', () => {
        mockReportingService.getCompanies = jest.fn().mockReturnValue(of({ body: [] }));
        mockHelperService.addLabelAndSortByCode = jest.fn().mockReturnValue([{ id: 1, code: 'A', name: 'Test Company' }]);
        component.countries = [{ id: 1, code: 'US', name: 'United States' }];
        component.fields = [
            { field: 'country', formControl: null },
            { field: 'company', formControl: null },
            { field: 'subRegion', formControl: [{ id: 1 }] },
        ] as any;
        component.selectDeselectAll('countries');
        expect(component.getFieldValue('country')).toEqual(component.countries);
    });

    it('selectDeselectAll should trigger selectDeselectCompanies', () => {
        const spy = jest.spyOn(component as any, 'selectDeselectCompanies');
        component.fields = [{ field: 'company', formControl: [{ id: 1 }] }] as any;
        component.selectDeselectAll('companies');
        expect(spy).toHaveBeenCalled();
    });

    it('selectDeselectAll  should deselect subregions', () => {
        component.allSubRegionsAreSelected = true;

        component.selectDeselectAll('subRegions');

        expect(component.allCompaniesAreSelected).toBe(false);
    });

    it('selectDeselectAll  should deselect countries', () => {
        component.allCountriesAreSelected = true;

        component.selectDeselectAll('countries');

        expect(component.allCountriesAreSelected).toBe(false);
    });

    it('selectDeselectAll  should deselect companies', () => {
        component.allCompaniesAreSelected = true;

        component.selectDeselectAll('companies');

        expect(component.allCompaniesAreSelected).toBe(false);
    });

    it('isSubRegionsSelected should return true if selected', () => {
        component.subRegions = [{ id: 1 }];
        component.fields = [{ field: 'subRegion', formControl: [{ id: 1 }] }] as any;
        expect(component.isSubRegionsSelected({ id: 1 } as any)).toBe(true);
    });

    it('isCountrySelected should return true if selected', () => {
        component.countries = [{ id: 1 }];
        component.fields = [{ field: 'country', formControl: [{ id: 1 }] }] as any;
        expect(component.isCountrySelected({ id: 1 } as any)).toBe(true);
    });

    it('isCompanySelected should return true if selected', () => {
        component.companies = [{ id: 1 }];
        component.fields = [{ field: 'company', formControl: [{ id: 1 }] }] as any;
        expect(component.isCompanySelected({ id: 1 } as any)).toBe(true);
    });

    it('clearField should call setFieldValue with null', () => {
        const spy = jest.spyOn(component, 'setFieldValue');
        const field = { field: 'company' } as any;
        component.fields = [{ field: 'company', formControl: [{ id: 1 }] }] as any;
        component.clearField(field);
        expect(spy).toHaveBeenCalledWith('company', null);
    });

    it('clearCompany should clear company field and flag', () => {
        component.fields = [{ field: 'company', formControl: [{}] }] as any;
        (component as any).clearCompany();
        expect(component.getFieldValue('company')).toBeNull();
        expect(component.allCompaniesAreSelected).toBe(false);
    });

    it('compareObjects should work as expected', () => {
        expect(component.compareObjects('A', 'A')).toBe(true);
        expect(component.compareObjects({ id: 1 }, { id: 1 })).toBe(true);
        expect(component.compareObjects({ code: 'X' }, { code: 'X' })).toBe(true);
        expect(component.compareObjects({ id: 1 }, { id: 2 })).toBe(false);
    });
});
