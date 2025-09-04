import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { PaxDataUploadValidationComponent } from './pax-data-upload-validation.component';
import { ApplicationInsightsService } from '../../../../../utils/services/application-insights.service';
import { PaxOverviewService } from '../../../pax-overview.service';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';
import { DatePipe } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { NgSelectModule } from '@ng-select/ng-select';
import { CalendarModule } from 'primeng/calendar';
import { PaxCheckMonthPipe } from 'app/location-management/utils/pax-check-month.pipe';
import { PaxWeekNumberFormatPipe } from 'app/location-management/utils/pax-week-format.pipe';

describe('PaxDataUploadValidationComponent', () => {
    let component: PaxDataUploadValidationComponent;
    let fixture: ComponentFixture<PaxDataUploadValidationComponent>;
    let paxOverviewServiceMock: any;
    let helperServiceMock: any;
    let paxPermissionServiceMock: any;

    beforeEach(async () => {
        paxOverviewServiceMock = {
            uploadTemplate: jest.fn()
        };
        paxPermissionServiceMock = { getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'PAX_CONTRIBUTOR' }) };
        helperServiceMock = {
            detectChanges : jest.fn()
        };

        await TestBed.configureTestingModule({
            declarations: [PaxDataUploadValidationComponent, PaxCheckMonthPipe, PaxWeekNumberFormatPipe],
            imports: [
                ReactiveFormsModule,
                HttpClientModule,
                CalendarModule,
                MatRadioModule,
                MatCheckboxModule,
                NgSelectModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                DatePipe,
                ApplicationInsightsService,
                { provide: PaxPermissionsService, useValue: paxPermissionServiceMock },
                { provide: PaxOverviewService, useValue: paxOverviewServiceMock },
                { provide: HelperService, useValue: helperServiceMock },
                { provide: MatDialogRef, useValue: {} }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxDataUploadValidationComponent);
        component = fixture.componentInstance;
        component.data = {
            configuration: { id: 1 } as IPaxOverviewSelection,
            paxDataType: { value: 'mockType' } as IPaxData,
            dataGranularity: { value: 'mockGranularity' } as IPaxData
        };
        component.formGroup = new FormGroup({
            startDate: new FormControl(''),
            endDate: new FormControl(''),
            granularity: new FormControl(false),
            selectedSubregions: new FormControl([]),
            selectedCountries: new FormControl([]),
            selectedCompanies: new FormControl([])
        });
        component.isContributor = true;
        component.threeMonthsInFuture = new Date(2025, 5, 1);
        component.threeMonthsAgo = new Date(2025, 1, 1);
        fixture.detectChanges();
    });

    describe('uploadTemplate', () => {
        it('should call uploadTemplate and reset the file input', () => {
            component.formGroup = new FormGroup({
                granularity: new FormControl(''),
                startDate: new FormControl(new Date(2025, 2, 1)),
                endDate: new FormControl(new Date(2025, 4, 1)),
                selectedSubregions: new FormControl([]),
                selectedCountries: new FormControl([]),
                selectedCompanies: new FormControl([])
            });
            const mockFile = new File(['dummy content'], 'test-file.txt', { type: 'text/plain' });
            const mockEvent = {
                target: {
                    files: [mockFile]
                }
            } as unknown as Event;
            const fileInputMock = {
                value: 'dummy',
            } as HTMLInputElement;

            jest.spyOn(paxOverviewServiceMock, 'uploadTemplate').mockReturnValue(of({ body: 123 }));
            const fileReaderMock = {
                readAsDataURL: jest.fn(),
                onload: jest.fn(),
                result: 'data:base64,somecontent'
            } as unknown as FileReader;
            jest.spyOn(window as any, 'FileReader').mockImplementation(() => fileReaderMock);

            component.uploadTemplate(mockEvent, fileInputMock);

            fileReaderMock.onload({} as any);
            expect(paxOverviewServiceMock.uploadTemplate).toHaveBeenCalled();
        });
        it('should call uploadTemplate with empty file data', () => {
            component.formGroup = new FormGroup({
                granularity: new FormControl(''),
                startDate: new FormControl(new Date(2025, 2, 1)),
                endDate: new FormControl(new Date(2025, 4, 1)),
                selectedSubregions: new FormControl([]),
                selectedCountries: new FormControl([]),
                selectedCompanies: new FormControl([])
            });
            const mockEvent = {
                target: {
                    files: []
                }
            } as unknown as Event;
            const fileInputMock = {
                value: 'dummy',
            } as HTMLInputElement;

            jest.spyOn(paxOverviewServiceMock, 'uploadTemplate').mockReturnValue(of({ body: 123 }));
            const fileReaderMock = {
                readAsDataURL: jest.fn(),
                onload: jest.fn(),
                result: 'data:base64,somecontent'
            } as unknown as FileReader;
            jest.spyOn(window as any, 'FileReader').mockImplementation(() => fileReaderMock);

            component.uploadTemplate(mockEvent, fileInputMock);

            fileReaderMock.onload({} as any);
            expect(paxOverviewServiceMock.uploadTemplate).toHaveBeenCalled();
        });
    });

    it('should emit form updates on formGroup valueChanges', () => {
        jest.spyOn(component.onFormUpdate, 'emit');
        component.ngOnInit();
        component.formGroup.patchValue({ startDate: new Date('2025-03-01') });
        expect(component.onFormUpdate.emit).toHaveBeenCalledWith(component.formGroup);
    });

    it('should update endDate limits on startDate change', () => {
        const spy = jest.spyOn(component, 'updateEndDateLimits');
        component.ngOnInit();
        component.formGroup.controls.startDate.setValue(new Date('2025-03-01'));
        expect(spy).toHaveBeenCalled();
    });

    it('should update startDate limits on endDate change', () => {
        const spy = jest.spyOn(component, 'updateStartDateLimits');
        component.ngOnInit();
        component.formGroup.controls.endDate.setValue(new Date('2025-03-01'));
        expect(spy).toHaveBeenCalled();
    });

    it('should calculate correct maxStartDate and minStartDate for contributor', () => {
        component.isContributor = true;
        component.paxFormControl.endDate.setValue(new Date('2025-04-01'));
        component.updateStartDateLimits();
        expect(component.dateValidation.minStartDate).toEqual(component.threeMonthsAgo);
        expect(component.dateValidation.maxStartDate <= new Date('2025-04-01')).toBeTruthy();
    });

    it('should calculate correct minEndDate and maxEndDate for contributor', () => {
        component.isContributor = true;
        component.paxFormControl.startDate.setValue(new Date('2025-03-01'));
        component.updateEndDateLimits();
        expect(component.dateValidation.minEndDate >= new Date('2024-12-01')).toBeTruthy();
        expect(component.dateValidation.maxEndDate).toEqual(component.threeMonthsInFuture);
    });

    it('should calculate correct min/max start/end dates for non-contributors', () => {
        component.isContributor = false;
        component.paxFormControl.endDate.setValue(new Date('2025-04-01'));
        component.updateStartDateLimits();
        expect(component.dateValidation.minStartDate.toDateString()).toEqual(new Date('2023-05-01').toDateString());
        expect(component.dateValidation.maxStartDate.toDateString()).toEqual(new Date('2025-04-01').toDateString());

        component.paxFormControl.startDate.setValue(new Date('2020-01-01'));
        component.updateEndDateLimits();
        expect(component.dateValidation.minEndDate.toDateString()).toEqual(new Date('2020-01-01').toDateString());
        expect(component.dateValidation.maxEndDate.toDateString()).toEqual(new Date('2021-12-01').toDateString());
    });

    it('should set up start and end date limits on ngOnInit', () => {
        const startSpy = jest.spyOn(component, 'updateStartDateLimits');
        const endSpy = jest.spyOn(component, 'updateEndDateLimits');
        component.ngOnInit();
        expect(startSpy).toHaveBeenCalled();
        expect(endSpy).toHaveBeenCalled();
    });

    it('should handle visibility change and blur calendar inputs', () => {
        component.fromCalendar = {
            inputfieldViewChild: {
                nativeElement: { blur: jest.fn() }
            }
        } as any;
        component.toCalendar = {
            inputfieldViewChild: {
                nativeElement: { blur: jest.fn() }
            }
        } as any;

        Object.defineProperty(document, 'visibilityState', {
            value: 'hidden',
            configurable: true
        });

        component.handleVisibilityChange();
        expect(component.fromCalendar.inputfieldViewChild.nativeElement.blur).toHaveBeenCalled();
        expect(component.toCalendar.inputfieldViewChild.nativeElement.blur).toHaveBeenCalled();
    });

    it('should add and subtract months correctly', () => {
        const baseDate = new Date('2025-01-01');
        const added = component['addMonths'](baseDate);
        const subtracted = component['subtractMonths'](baseDate);
        expect(added > baseDate).toBeTruthy();
        expect(subtracted < baseDate).toBeTruthy();
    });

    it('checkIfAllSubregionsSelected should return true if all selected', () => {
        component.subregions = [{ id: 1 }];
        component.paxFormControl.selectedSubregions.setValue([{ id: 1 }]);

        component.checkIfAllSubregionsSelected();

        expect(component.allSubregionsAreSelected).toBe(true);
    });

    it('checkIfAllSubregionsSelected should return false if not all selected', () => {
        component.subregions = [{ id: 1 }, { id: 2 }];
        component.paxFormControl.selectedSubregions.setValue([{ id: 1 }]);

        component.checkIfAllSubregionsSelected();

        expect(component.allSubregionsAreSelected).toBe(false);
    });

    it('checkIfAllCountriesSelected should return true if all selected', () => {
        component.countries = [{ id: 1 }];
        component.paxFormControl.selectedCountries.setValue([{ id: 1 }]);

        component.checkIfAllCountriesSelected();

        expect(component.allCountriesAreSelected).toBe(true);
    });

    it('checkIfAllCountriesSelected should return false if not all selected', () => {
        component.countries = [{ id: 1 }, { id: 2 }];
        component.paxFormControl.selectedCountries.setValue([{ id: 1 }]);

        component.checkIfAllCountriesSelected();

        expect(component.allCountriesAreSelected).toBe(false);
    });

    it('checkIfAllCompaniesSelected should return true if all selected', () => {
        component.companies = [{ id: 1 }];
        component.paxFormControl.selectedCompanies.setValue([{ id: 1 }]);

        component.checkIfAllCompaniesSelected();

        expect(component.allCompaniesAreSelected).toBe(true);
    });

    it('checkIfAllCompaniesSelected should return false if not all selected', () => {
        component.companies = [{ id: 1 }, { id: 2 }];
        component.paxFormControl.selectedCompanies.setValue([{ id: 1 }]);

        component.checkIfAllCompaniesSelected();

        expect(component.allCompaniesAreSelected).toBe(false);
    });

    it('should delegate isLowestYear to service', () => {
        const calendar = { year: 2024 };
        const spy = jest.spyOn(component['paxOverviewParamsService'], 'isLowestYear').mockReturnValue(true);
        const result = component.isLowestYear(calendar as any);
        expect(spy).toHaveBeenCalledWith(calendar);
        expect(result).toBe(true);
    });

    it('should delegate getWeekNumberFormat to service', () => {
        const date = new Date();
        const spy = jest.spyOn(component['paxOverviewParamsService'], 'getWeekNumberFormat').mockReturnValue('Week 10');
        const result = component.getWeekNumberFormat(date);
        expect(spy).toHaveBeenCalledWith(date);
        expect(result).toBe('Week 10');
    });

    it('should delegate hasTheSameWeekNumber to service', () => {
        const calendarDate = new Date();
        const periodDate = new Date();
        const spy = jest.spyOn(component['paxOverviewParamsService'], 'hasTheSameWeekNumber').mockReturnValue(true);
        const result = component.hasTheSameWeekNumber(calendarDate, periodDate);
        expect(spy).toHaveBeenCalledWith(calendarDate, periodDate);
        expect(result).toBe(true);
    });

    it('should download template and close dialog', () => {
        const blobContent = 'mock content';
        const filename = 'mockFile.csv';
        const mock = {
            subregionIds: [],
            countryIds: [],
            companyIds: [],
            period: [],
            isTerminalShop: true,
            isMonthly: true
        };
        (window.open as jest.Mock) = jest.fn();
        const response = {
            body: blobContent,
            headers: { get: () => filename }
        };
        const saveAsMock = jest.fn();
        jest.mock('file-saver', () => ({ saveAs: saveAsMock }));
        component.parsingInProgressDialogRef = { close: jest.fn() } as any;
        jest.spyOn(component, 'getParams').mockReturnValue(mock);
        paxOverviewServiceMock.downloadTemplate = jest.fn().mockReturnValue(of(response));
        component.downloadTemplate();
        expect(paxOverviewServiceMock.downloadTemplate).toHaveBeenCalled();
    });

    it('should process uploaded file and call getUploadedFileStatus', () => {
        component.fileId = 123;
        jest.spyOn(component, 'getUploadedFileStatus').mockImplementation();
        paxOverviewServiceMock.processUploadedFile = jest.fn().mockReturnValue(of({}));
        component.processUploadedFile();
        expect(paxOverviewServiceMock.processUploadedFile).toHaveBeenCalledWith(123);
        expect(component.getUploadedFileStatus).toHaveBeenCalled();
    });

    it('should download error file', () => {
        const blobContent = 'error content';
        const filename = 'error.csv';
        const saveAsMock = jest.fn();
        jest.mock('file-saver', () => ({ saveAs: saveAsMock }));
        (global as any).window.open = jest.fn();
        const response = {
            body: blobContent,
            headers: { get: () => filename }
        };
        paxOverviewServiceMock.downloadErrorsFile = jest.fn().mockReturnValue(of(response));
        component.fileId = 456;
        component.downloadErrorsFile();
        expect(paxOverviewServiceMock.downloadErrorsFile).toHaveBeenCalledWith(456);
    });

    it('should handle file status polling: new to success', () => {
        jest.useFakeTimers();
        component.fileId = 789;
        component.onFileUpdate = { emit: jest.fn() } as any;
        component['parsingInProgressDialogRef'] = { close: jest.fn() } as any;
        const newFile = {
            uploadFile: { fileStatus: { name: 'New' } }
        };
        const successFile = {
            uploadFile: { fileStatus: { name: 'Success' } }
        };
        const responses = [of(newFile), of(successFile)];
        let callIndex = 0;
        paxOverviewServiceMock.getFileStatus = jest.fn(() => responses[callIndex++]);
        component.getUploadedFileStatus();
        jest.advanceTimersByTime(10000);
        expect(paxOverviewServiceMock.getFileStatus).toHaveBeenCalledTimes(2);
        expect(component.doneParsing).toBe(true);
        expect(component.atLeastOneSuccessfulFile).toBe(true);
        expect(component.onFileUpdate.emit).toHaveBeenCalledWith(true);
        jest.useRealTimers();
    });

    it('should handle file failure', () => {
        jest.useFakeTimers();
        component.fileId = 789;
        component.onFileUpdate = { emit: jest.fn() } as any;
        component['parsingInProgressDialogRef'] = { close: jest.fn() } as any;
        const file = { uploadFile: null };
        const responses = [of(file)];
        paxOverviewServiceMock.getFileStatus = jest.fn(() => responses[0]);
        component.getUploadedFileStatus();
        jest.advanceTimersByTime(10000);
        expect(component.fileSummary).toBe(null);
        jest.useRealTimers();
    });

    it('should correctly compare objects in all scenarios', () => {
        expect(component.compareObjects('abc', 'abc')).toBe(true);
        expect(component.compareObjects('abc', 'def')).toBe(false);
        expect(component.compareObjects({ id: 1 }, { id: 1 })).toBe(true);
        expect(component.compareObjects({ id: 1 }, { id: 2 })).toBe(false);
        expect(component.compareObjects({ code: 'X' }, { code: 'X' })).toBe(true);
        expect(component.compareObjects({ code: 'X' }, { code: 'Y' })).toBe(false);
        expect(component.compareObjects({}, {})).toBeTruthy();
        expect(component.compareObjects(null, undefined)).toBeFalsy();
    });

    it('should return true if only one country is present', () => {
        component.countries = [{}];
        expect(component.hasOnlyOneCountry()).toBe(true);
    });

    it('should return false if more than one country is present', () => {
        component.countries = [{}, {}];
        expect(component.hasOnlyOneCountry()).toBe(false);
    });
    it('should return true if only one company is present', () => {
        component.companies = [{}];
        expect(component.hasOnlyOneCompany()).toBe(true);
    });

    it('should return false if more than one company is present', () => {
        component.companies = [{}, {}];
        expect(component.hasOnlyOneCompany()).toBe(false);
    });
    it('should update allSubregionsAreSelected correctly', () => {
        component.subregions = [{ id: 1 }];
        component.paxFormControl.selectedSubregions.setValue([{ id: 1 }]);
        component.onSubregionChange();
        expect(component.allSubregionsAreSelected).toBe(true);
    });
    it('should update allCountriesAreSelected correctly', () => {
        component.countries = [{ id: 1 }];
        component.paxFormControl.selectedCountries.setValue([{ id: 1 }]);
        component.onCountryChange();
        expect(component.allCountriesAreSelected).toBe(true);
    });
    it('should update allCompaniesAreSelected correctly', () => {
        component.companies = [{ id: 1 }];
        component.paxFormControl.selectedCompanies.setValue([{ id: 1 }]);
        component.onCompanyChange();
        expect(component.allCompaniesAreSelected).toBe(true);
    });
    it('should clear selected countries and companies', () => {
        component.paxFormControl.selectedCountries.setValue([{ id: 1 }]);
        component.paxFormControl.selectedCompanies.setValue([{ id: 2 }]);
        component.clearSelectedCountries();
        expect(component.paxFormControl.selectedCountries.value).toEqual([]);
        expect(component.paxFormControl.selectedCompanies.value).toEqual([]);
    });
    it('should clear selected companies', () => {
        component.paxFormControl.selectedCompanies.setValue([{ id: 1 }]);
        component.clearSelectedCompanies();
        expect(component.paxFormControl.selectedCompanies.value).toEqual([]);
    });
    it('should filter countries based on selected subregions', () => {
        component.configuration = {
            countries: [
                { id: 1, subregionIds: [1, 2] },
                { id: 2, subregionIds: [3] }
            ]
        };
        component.paxFormControl.selectedSubregions.setValue([{ id: 1 }]);
        component.updateCountriesPossibleOptions();
        expect(component.countries.length).toBe(1);
        expect(component.countries[0].id).toBe(1);
    });
    it('should filter companies based on selected countries and subregions', () => {
        component.configuration = {
            companies: [
                { id: 1, countryId: 1, subregionId: 1 },
                { id: 2, countryId: 2, subregionId: 3 }
            ]
        };
        component.paxFormControl.selectedCountries.setValue([{ id: 1 }]);
        component.paxFormControl.selectedSubregions.setValue([{ id: 1 }]);
        component.updateCompaniesPossibleOptions();
        expect(component.companies.length).toBe(1);
        expect(component.companies[0].id).toBe(1);
    });
    it('should deselect all subregions when all are selected', () => {
        component.allSubregionsAreSelected = true;
        component.paxFormControl.selectedCountries.setValue([{ id: 1 }]);
        component.selectDeselectAllSubregions();
        expect(component.allSubregionsAreSelected).toBe(false);
        expect(component.paxFormControl.selectedSubregions.value).toEqual([]);
    });

    it('should select all subregions when not all are selected', () => {
        component.allSubregionsAreSelected = false;
        component.subregions = [{ id: 1 }];
        component.selectDeselectAllSubregions();
        expect(component.allSubregionsAreSelected).toBe(true);
        expect(component.paxFormControl.selectedSubregions.value).toEqual(component.subregions);
    });
    it('should deselect all countries when all are selected', () => {
        component.allCountriesAreSelected = true;
        component.paxFormControl.selectedCompanies.setValue([{ id: 1 }]);
        component.selectDeselectAllCountries();
        expect(component.allCountriesAreSelected).toBe(false);
        expect(component.paxFormControl.selectedCountries.value).toEqual([]);
    });

    it('should select all countries when not all are selected', () => {
        component.allCountriesAreSelected = false;
        component.countries = [{ id: 1 }];
        component.selectDeselectAllCountries();
        expect(component.allCountriesAreSelected).toBe(true);
        expect(component.paxFormControl.selectedCountries.value).toEqual(component.countries);
    });
    it('should deselect all companies when all are selected', () => {
        component.allCompaniesAreSelected = true;
        component.selectDeselectAllCompanies();
        expect(component.allCompaniesAreSelected).toBe(false);
        expect(component.paxFormControl.selectedCompanies.value).toEqual([]);
    });

    it('should select all companies when not all are selected', () => {
        component.allCompaniesAreSelected = false;
        component.companies = [{ id: 1 }];
        component.selectDeselectAllCompanies();
        expect(component.allCompaniesAreSelected).toBe(true);
        expect(component.paxFormControl.selectedCompanies.value).toEqual(component.companies);
    });

    it('should return correct params based on form values and service methods', () => {
        const mockPeriod = {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-12-31')
        };
        const mockGranularity = { value: 'monthly' };
        component.paxFormControl.startDate.setValue(mockPeriod.startDate);
        component.paxFormControl.endDate.setValue(mockPeriod.endDate);
        component.paxFormControl.granularity.setValue(mockGranularity);
        component.paxFormControl.selectedSubregions.setValue([{ id: 1 }, { id: 2 }]);
        component.paxFormControl.selectedCountries.setValue([{ id: 3 }]);
        component.paxFormControl.selectedCompanies.setValue([{ id: 4 }]);

        component.paxDataType = { value: 'terminal' } as any;

        const expectedPeriod = ['formatted-period'];
        const expectedIsTerminalShop = true;
        const expectedIsMonthly = true;

        jest.spyOn(component['paxOverviewParamsService'], 'getPeriodParam').mockReturnValue(expectedPeriod);
        jest.spyOn(component['paxOverviewParamsService'], 'getIsPaxByTerminalParam').mockReturnValue(expectedIsTerminalShop);
        jest.spyOn(component['paxOverviewParamsService'], 'getIsMonthlyParam').mockReturnValue(expectedIsMonthly);

        const result = component.getParams();

        expect(result).toEqual({
            subregionIds: [1, 2],
            countryIds: [3],
            companyIds: [4],
            period: expectedPeriod,
            isTerminalShop: expectedIsTerminalShop,
            isMonthly: expectedIsMonthly
        });
    });

    it('should trigger detectChanges on helperService with cdr', () => {
        const detectChangesSpy = jest.spyOn(helperServiceMock, 'detectChanges');
        component.onDateSelection();
        expect(detectChangesSpy).toHaveBeenCalledWith(component['cdr']);
    });
});