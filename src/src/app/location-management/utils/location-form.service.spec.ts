import { TestBed } from '@angular/core/testing';
import { LocationFormService } from './location-form.service';
import { LocationManagementMandatoryService } from './location-management-mandatory.service';
import { ILocationHistory } from '../models/location-management-response-models';
import { ILocationDetails } from '../models/location-details.model';
import { LOCATION_STATUS } from './location-management-form.constants';
import { TEMPORARY_CLOSED } from './location-statuses.constants';
import { ILocationTransfer } from '../models/location-transfer-model';
import { WORKING_DAYS_DEFAULT_VALUES } from './location-management-form-sections/location-management-form-fields.constants';
import { ApplicationInsightsService } from '../utils/services/application-insights.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { AbstractControl, FormArray, FormControl, FormGroup, UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, ValidatorFn, Validators } from '@angular/forms';
import { LocationAddEditFormField } from './models/form-field.model';
import { LocationManagementFormDataService } from '../location-management-add-edit/location-management-form-data.service';

describe('LocationFormService', () => {
    let service: LocationFormService;
    let locationManagementMandatoryService: LocationManagementMandatoryService;
    let locationManagementFormDataService: any;

    beforeEach(() => {
        locationManagementFormDataService = {
            getRequestData: jest.fn(),
        };
        TestBed.configureTestingModule({
            providers: [LocationManagementMandatoryService, ApplicationInsightsService,
                { provide: LocationManagementFormDataService, useValue: locationManagementFormDataService },
            ],
            imports: [RouterModule, HttpClientTestingModule]
        });
        service = TestBed.inject(LocationFormService);
        locationManagementMandatoryService = TestBed.inject(LocationManagementMandatoryService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should prevent updating requestData if no history is provided', () => {
        const requestData: ILocationDetails = {
            latestLocationStatusFromHistory: TEMPORARY_CLOSED
        };
        const historyResponse: ILocationHistory[] = [];

        service.setLatestLocationStatusFromHistory(requestData, historyResponse);

        expect(requestData.latestLocationStatusFromHistory).toEqual(TEMPORARY_CLOSED);
    });

    it('should properly set location status from history', () => {
        const requestData: ILocationDetails = {};
        const historyResponse: ILocationHistory[] = [
            {
                historyField: {
                    history: `${LOCATION_STATUS.TEMPORARY_CLOSED} - Other`
                },
                id: 1,
                updatedBy: 'admin',
                updatedDate: new Date()
            }
        ];
        service.setLatestLocationStatusFromHistory(requestData, historyResponse);

        expect(requestData.latestLocationStatusFromHistory).toEqual(LOCATION_STATUS.TEMPORARY_CLOSED);
    });

    it('should navigate back', () => {
        jest.spyOn(service['router'], 'navigate');

        service.navigateBack();

        expect(service['router'].navigate).toHaveBeenCalledWith(['/locations/overview']);
    });

    it('should map location details to form correctly', () => {
        const locationTransfer: ILocationTransfer = {
            company: { region: { code: '001', name: 'Region 1' }, subregion: { code: '002', name: 'Subregion 1' } },
            cluster: { code: '003', name: 'Cluster 1' },
            division: { code: '004', name: 'Division 1' },
            locationStatus: 'Active',
            locationOperationalSize: { totalOperationalSpace: 100 },
            workingDays: WORKING_DAYS_DEFAULT_VALUES
        };

        const mappedDetails = service.mapLocationDetailsToForm(locationTransfer);

        expect(mappedDetails.region.label).toBe('001 - Region 1');
        expect(mappedDetails.subregion.label).toBe('002 - Subregion 1');
        expect(mappedDetails.cluster.label).toBe('003 - Cluster 1');
        expect(mappedDetails.division.label).toBe('004 - Division 1');
        expect(mappedDetails.lastLocationStatus).toBe('Active');
        expect(mappedDetails.shopSize.totalCommercialSpace).toBe(100);
    });

    it('should map location details to form with securityZone and schengen', () => {
        const locationTransfer: ILocationTransfer = {
            flightInfo: {
                securityZone: { code: 'SZ1' },
                schengen: { code: 'SCH1' }
            },
            company: { region: { code: '001', name: 'Region 1' }, subregion: { code: '002', name: 'Subregion 1' } },
            cluster: { code: '003', name: 'Cluster 1' },
            division: { code: '004', name: 'Division 1' },
            locationStatus: 'Active',
            workingDays: WORKING_DAYS_DEFAULT_VALUES
        };

        const mappedDetails = service.mapLocationDetailsToForm(locationTransfer);

        expect(mappedDetails.securityZone.label).toBe('SZ1');
        expect(mappedDetails.schengen.label).toBe('SCH1');
    });

    it('should map location details to form with serviceFormat and kitchenConcept', () => {
        const locationTransfer: ILocationTransfer = {
            serviceDetail: {
                serviceFormat: { code: 'SF1', description: 'Service Format 1' },
                kitchenConcept: { code: 'KC1', description: 'Kitchen Concept 1' }
            },
            company: { region: { code: '001', name: 'Region 1' }, subregion: { code: '002', name: 'Subregion 1' } },
            cluster: { code: '003', name: 'Cluster 1' },
            division: { code: '004', name: 'Division 1' },
            locationStatus: 'Active',
            workingDays: WORKING_DAYS_DEFAULT_VALUES
        };

        const mappedDetails = service.mapLocationDetailsToForm(locationTransfer);

        expect(mappedDetails.serviceFormat.label).toBe('SF1 - Service Format 1');
        expect(mappedDetails.kitchenConcept.label).toBe('KC1 - Kitchen Concept 1');
    });

    it('should map location details to form with retailMonoBrand and fbMonoBrand', () => {
        const locationTransfer: ILocationTransfer = {
            selectedBrands: {
                retailMonoBrand: { code: 'RB1', description: 'Retail Brand 1' },
                fbMonoBrand: { code: 'FB1', description: 'FB Brand 1' }
            },
            company: { region: { code: '001', name: 'Region 1' }, subregion: { code: '002', name: 'Subregion 1' } },
            cluster: { code: '003', name: 'Cluster 1' },
            division: { code: '004', name: 'Division 1' },
            locationStatus: 'Active',
            workingDays: WORKING_DAYS_DEFAULT_VALUES
        };

        const mappedDetails = service.mapLocationDetailsToForm(locationTransfer);

        expect(mappedDetails.retailMonoBrand.label).toBe('RB1 - Retail Brand 1');
        expect(mappedDetails.fbMonoBrand.label).toBe('FB1 - FB Brand 1');
    });

    it('should map location details to form with posTech and posTechType', () => {
        const locationTransfer: ILocationTransfer = {
            posDetails: {
                posTech: { code: 'PT1' },
                posTechType: { code: 'PTT1' }
            },
            company: { region: { code: '001', name: 'Region 1' }, subregion: { code: '002', name: 'Subregion 1' } },
            cluster: { code: '003', name: 'Cluster 1' },
            division: { code: '004', name: 'Division 1' },
            locationStatus: 'Active',
            workingDays: WORKING_DAYS_DEFAULT_VALUES
        };

        const mappedDetails = service.mapLocationDetailsToForm(locationTransfer);

        expect(mappedDetails.posTech.label).toBe('PT1');
        expect(mappedDetails.posTechType.label).toBe('PTT1');
    });

    it('should map location details to form with contactDetails', () => {
        const locationTransfer: ILocationTransfer = {
            contactDetails: {
                address: '123 Main St',
                postCode: '12345',
                contactNumberPrefix: '+1',
                contactNumber: '555-5555',
                contactEmail: 'test@example.com',
                gpsLat: 40.7128,
                gpsLong: -74.006
            },
            company: { region: { code: '001', name: 'Region 1' }, subregion: { code: '002', name: 'Subregion 1' } },
            cluster: { code: '003', name: 'Cluster 1' },
            division: { code: '004', name: 'Division 1' },
            locationStatus: 'Active',
            workingDays: WORKING_DAYS_DEFAULT_VALUES
        };

        const mappedDetails = service.mapLocationDetailsToForm(locationTransfer);

        expect(mappedDetails.address).toBe('123 Main St');
        expect(mappedDetails.postCode).toBe('12345');
        expect(mappedDetails.contactNumberPrefix).toBe('+1');
        expect(mappedDetails.contactNumber).toBe('+1555-5555');
        expect(mappedDetails.contactEmail).toBe('test@example.com');
        expect(mappedDetails.gpsInformation.gpsLat).toBe(40.7128);
        expect(mappedDetails.gpsInformation.gpsLong).toBe(-74.006);
    });

    it('should return undefined if parent is missing', () => {
        const wsrl31Ctrl = { parent: null, value: null } as AbstractControl;

        const result = service.validateWsrl31()(wsrl31Ctrl);

        expect(result).toBeUndefined();
    });

    it('should return validation error if wsrl31 is mandatory and value is missing', () => {
        const wsrl31Ctrl = { parent: {}, value: null } as AbstractControl;
        jest.spyOn(locationManagementMandatoryService, 'isWsrl31Mandatory').mockReturnValue(true);

        const result = service.validateWsrl31()(wsrl31Ctrl);

        expect(result).toEqual({ required: true });
    });

    it('should return null if wsrl31 has a value', () => {
        const wsrl31Ctrl = { parent: {}, value: 'some value' } as AbstractControl;
        jest.spyOn(locationManagementMandatoryService, 'isWsrl31Mandatory').mockReturnValue(true);

        const result = service.validateWsrl31()(wsrl31Ctrl);

        expect(result).toBeNull();
    });

    it('should return the correct error message for multiple-lines input with JSON-parsed error message', () => {
        const field = { field: 'notes', inputType: 'multiple-lines' } as LocationAddEditFormField;
        const errors = [
            {
                fieldName: 'notes',
                errorMessage: JSON.stringify({ 'invalid': 'Invalid note entered' })
            }
        ];
        const mockForm = new UntypedFormGroup({
            notes: new UntypedFormArray([
                new UntypedFormControl('invalid'),
                new UntypedFormControl('valid')
            ])
        });
        const message = service.getCellErrorMessage(field, errors, mockForm, 0);
        expect(message).toBe('Invalid note entered');
    });

    it('should return the 4-character alphanumeric validator when size is 4, otherwise null', () => {
        const mockValidatorFn = jest.fn() as unknown as ValidatorFn;
        jest.spyOn((service as any), 'check4AlphanumericCharacters').mockReturnValue(mockValidatorFn);
        const result = (service as any).validateAlphanumericOfSize(4);
        expect((service as any).check4AlphanumericCharacters).toHaveBeenCalled();
        expect(result).toBe(mockValidatorFn);
        const nullResult = service.validateAlphanumericOfSize(5);
        expect(nullResult).toBeNull();
    });

    it('should return correct validator functions for number and AtMost5Digits2Decimals', () => {
        const field = {
            validators: ['number', 'AtMost5Digits2Decimals']
        } as any;
        const requestData = {} as any;
        const result = (service as any).createValidators(field, requestData);
        expect(Array.isArray(result)).toBe(true);
        expect(Array.isArray(result[0])).toBe(true);
        expect(result[0].length).toBe(2);
        const numberValidator = result[0][0];
        const atMostValidator = result[0][1];
        expect(numberValidator({ value: '123.45' })?.['pattern']).toBeUndefined();
        expect(atMostValidator({ value: '99999.99' })?.['pattern']).toBeUndefined();
        expect(numberValidator({ value: 'abc' })?.['pattern']).toBeTruthy();
        expect(atMostValidator({ value: '123456.789' })?.['pattern']).toBeTruthy();
    });

    it('should create a FormArray with populated controls if data exists, or with one empty control if not', () => {
        const formBuilder = new UntypedFormBuilder();
        const field = {
            field: 'contacts',
            labelToDisplay: 'name'
        } as any;
        const validators = [[Validators.required]];
        const requestDataWithValues = {
            contacts: [
                { name: 'Alice' },
                { name: 'Bob' }
            ]
        };
        const result1 = (service as any).createFormArray(requestDataWithValues, field, formBuilder, validators);
        expect(result1.length).toBe(2);
        expect(result1.at(0).value).toBe('Alice');
        expect(result1.at(1).value).toBe('Bob');
        expect(result1.at(0).validator).toBeTruthy();
        const requestDataWithoutValues = {
            contacts: []
        };
        const result2 = (service as any).createFormArray(requestDataWithoutValues, field, formBuilder, validators);
        expect(result2.length).toBe(1);
        expect(result2.at(0).value).toBe('');
        expect(requestDataWithoutValues.contacts).toEqual([]);
    });

    it('should return correct error messages for different control structures', () => {
        const createErrorMessageSpy = jest
            .spyOn(service as any, 'createErrorMessage')
            .mockImplementation((errors, meta) => ({ mocked: true, errors, meta }));
        let result = (service as any).getFormValidationErrors({ formControl: null });
        expect(result).toBeNull();
        const singleControl = new FormControl('', Validators.required);
        singleControl.markAsTouched();
        singleControl.updateValueAndValidity();
        (service as any).getFormValidationErrors({ formControl: singleControl });
        expect(createErrorMessageSpy).toHaveBeenCalledWith(singleControl.errors, expect.anything());
        const col = { field: 'email' };
        const field = {
            formControl: new FormArray([
                new FormGroup({
                    email: new FormControl('', Validators.email)
                })
            ])
        };
        field.formControl.at(0).get('email').setValue('invalid-email');
        field.formControl.at(0).get('email').markAsTouched();
        field.formControl.at(0).get('email').updateValueAndValidity();
        (service as any).getFormValidationErrors(field, 0, col);
        expect(createErrorMessageSpy).toHaveBeenCalledWith(
            field.formControl.controls[0].controls['email'].errors,
            col
        );
        const arrayField = {
            formControl: new FormArray([
                new FormGroup({}, { validators: Validators.required })
            ])
        };
        arrayField.formControl.controls[0].markAsTouched();
        arrayField.formControl.controls[0].setErrors({ required: true });
        (service as any).getFormValidationErrors(arrayField, 0);
        expect(createErrorMessageSpy).toHaveBeenCalledWith(
            arrayField.formControl.controls[0].errors,
            arrayField
        );
        const noErrorField = {
            formControl: new FormControl('valid')
        };
        result = (service as any).getFormValidationErrors(noErrorField);
        expect(result).toBeNull();
    });

    it('should correctly map nested error messages and return formatted row errors', () => {
        const errorResponse = {
            error: {
                validationMessages: [
                    { name: 'Name is required' },
                    { email: 'Email is invalid' }
                ]
            }
        };
        const expectedOutput = [
            { fieldName: 'name', errorMessage: 'Name is required' },
            { fieldName: 'email', errorMessage: 'Email is invalid' }
        ];
        const result = (service as any).mapErrorMessages(errorResponse);
        expect(result).toEqual(expectedOutput);
        const emptyError = { error: { validationMessages: [] } };
        const result2 = (service as any).mapErrorMessages(emptyError);
        expect(result2).toEqual([]);
    });

    describe('phoneNumberValidator', () => {
        it('should return null for valid phone number', () => {
            const validPhone = { number: '8344123454', countryCode: 'IN' };
            const mockRequestData: ILocationDetails = { contactNumberPrefix: '+91', country: { code: 'IN' } };
            locationManagementFormDataService.getRequestData.mockReturnValue(mockRequestData);
            const control: any = { value: validPhone };
            const validator = service['phoneNumberValidator']();
            const result = validator(control);
            expect(result).toBeNull();
        });

        it('should return invalidPhone error for invalid phone number', () => {
            const invalidPhone = { number: '12345abc', countryCode: 'US' };
            const mockRequestData: ILocationDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            locationManagementFormDataService.getRequestData.mockReturnValue(mockRequestData);
            const control: any = { value: invalidPhone };
            const validator = service['phoneNumberValidator']();
            const result = validator(control);
            expect(result).toEqual({ invalidPhone: true });
        });

        it('should return invalidPhone error for phone number not matching the prefix', () => {
            const phone = { number: '987654321', countryCode: 'US' };
            const mockRequestData: ILocationDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            locationManagementFormDataService.getRequestData.mockReturnValue(mockRequestData);
            const control: any = { value: phone };
            const validator = service['phoneNumberValidator']();
            const result = validator(control);
            expect(result).toEqual({ invalidPhone: true });
        });
    });

    describe('createValidators', () => {
        it('should create phoneFormat validator when "phoneFormat" validator is specified', () => {
            const field = { validators: ['phoneFormat'] } as any;
            const mockRequestData: ILocationDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            locationManagementFormDataService.getRequestData.mockReturnValue(mockRequestData);
            const validators = service['createValidators'](field, mockRequestData);
            expect(validators[0].length).toBe(1);
            expect(validators[0][0]).toBeDefined();
        });
    });

    describe('createErrorMessage', () => {
        it('should return required error message', () => {
            const errors = { required: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Required field.');
        });

        it('should return maxlength error message', () => {
            const errors = { maxlength: { requiredLength: 10, actualLength: 12 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Length should be less than or equal to 10 characters. Current length is 12.');
        });

        it('should return minlength error message', () => {
            const errors = { minlength: { requiredLength: 5, actualLength: 3 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Length should have at least 5 characters. Current length is 3.');
        });

        it('should return invalidPhone error message', () => {
            const errors = { invalidPhone: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain a valid phone format.');
        });
    });

    it('should map channel and financialShopType with correct label keys based on isView flag', () => {
        const mockChannel = { code: 'CH01', shortCode: 'S01', description: 'Test Channel' };
        const mockFinancialShopType = { code: 'FST01', shortCode: 'FS01' };
        const resp = {
            channel: { ...mockChannel },
            financialShopType: { ...mockFinancialShopType },
            contactDetails: {},
            company: { region: {}, subregion: {} },
            cluster: {},
            division: {},
            posDetails: {},
            serviceDetail: {},
            selectedBrands: {},
            locationOperationalSize: {},
            reportingAttributes: {},
            workingDays: []
        };
        (service as any).helperService = {
            setLabelOnEntity: jest.fn().mockImplementation((entity, keys) => {
                return keys.join('-') + '-label';
            }),
            addLabelAndSortByCode: jest.fn().mockReturnValue([]),
        };
        const result = service.mapLocationDetailsToForm(resp, false);
        expect((service as any)?.helperService?.setLabelOnEntity).toHaveBeenCalledWith(
            expect.objectContaining({ code: 'CH01', shortCode: 'S01', description: 'Test Channel' }),
            ['shortCode', 'code', 'description']
        );
        expect((service as any)?.helperService?.setLabelOnEntity).toHaveBeenCalledWith(
            expect.objectContaining({ code: 'FST01', shortCode: 'FS01' }),
            ['shortCode', 'code']
        );
        expect(result?.channel?.label).toBe('shortCode-code-description-label');
        expect(result?.financialShopType?.label).toBe('shortCode-code-label');
    });

    it('should map channel label with shortCode and code when isView is true', () => {
        const mockChannel = { code: 'CH01', shortCode: 'S01' };
        const resp: ILocationTransfer = { channel: { ...mockChannel }, company: {}, workingDays: [] };
        (service as any).helperService = {
            setLabelOnEntity: jest.fn().mockImplementation((entity, keys) => {
                return keys.join('-') + '-label';
            }),
            addLabelAndSortByCode: jest.fn().mockReturnValue([]),
        };
        const result = service.mapLocationDetailsToForm(resp, true);
        expect((service as any).helperService?.setLabelOnEntity).toHaveBeenCalledWith(expect.objectContaining(mockChannel), ['shortCode', 'code']);
        expect(result?.channel?.label).toBe('shortCode-code-label');
    });

    describe('configureWorkingDays', () => {
        it('should return updated working days with open flags correctly set', () => {
            const resp: ILocationDetails = {
                workingDays: [
                    { workingDay: 'Monday', openingHour: '08:00', closingHour: '17:00', open: false },
                ],
            };
            const result = service.configureWorkingDays(resp);
            expect(result).toEqual([
                {
                    workingDay: 'Monday',
                    openingHour: '08:00',
                    closingHour: '17:00',
                    open: true
                },
                {
                    id: 2,
                    workingDay: 'Tuesday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 3,
                    workingDay: 'Wednesday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 4,
                    workingDay: 'Thursday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 5,
                    workingDay: 'Friday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 6,
                    workingDay: 'Saturday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 7,
                    workingDay: 'Sunday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                }]
            );
        });

        it('should fall back to locationWorkingDays if workingDays is missing', () => {
            const resp: ILocationDetails = {
                workingDays: null,
                locationWorkingDays: [
                    { workingDay: 'Tuesday', openingHour: '09:00', closingHour: '18:00', open: false },
                ],
            };
            const result = service.configureWorkingDays(resp);
            expect(result).toEqual([
                {
                    id: 1,
                    workingDay: 'Monday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    workingDay: 'Tuesday',
                    openingHour: '09:00',
                    closingHour: '18:00',
                    open: true
                },
                {
                    id: 3,
                    workingDay: 'Wednesday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 4,
                    workingDay: 'Thursday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 5,
                    workingDay: 'Friday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 6,
                    workingDay: 'Saturday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                },
                {
                    id: 7,
                    workingDay: 'Sunday',
                    openingHour: '08:00',
                    closingHour: '20:00',
                    open: false
                }]);
        });
    });

    describe('mapLocationDetailsToForm - Refactored Methods', () => {
        let mockHelperService: any;
        let mockResp: ILocationTransfer;

        beforeEach(() => {
            mockHelperService = {
                setLabelOnEntity: jest.fn().mockImplementation((entity, keys) => {
                    return keys.join('-') + '-label';
                }),
                addLabelAndSortByCode: jest.fn().mockReturnValue([])
            };
            (service as any).helperService = mockHelperService;

            mockResp = {
                company: {
                    region: { code: '001', name: 'Region 1' },
                    subregion: { code: '002', name: 'Subregion 1' }
                },
                cluster: { code: '003', name: 'Cluster 1' },
                division: { code: '004', name: 'Division 1' },
                country: { code: 'US', name: 'United States' },
                city: { name: 'New York' },
                branch: { code: 'BR001', name: 'Branch 1' },
                backOffice: { code: 'BO001', name: 'Back Office 1' },
                localSellingCurrency: { code: 'USD', description: 'US Dollar' },
                localReportingCurrency: { code: 'EUR', description: 'Euro' },
                channel: { code: 'CH01', shortCode: 'S01', description: 'Channel 1' } as any,
                financialShopType: { code: 'FST01', shortCode: 'FS01' } as any,
                operation: { code: 'OP01', name: 'Operation 1' },
                airport: { iata: 'JFK', name: 'John F. Kennedy' },
                terminal: { code: 'T1', name: 'Terminal 1' },
                locationStatus: 'Active',
                locationOperationalSize: { totalOperationalSpace: 100.5 },
                reopeningDate: new Date('2024-01-01'),
                misCodes: {
                    id: 1,
                    locationId: 1,
                    locationMisCode: 'LOC001',
                    countryMisCode: 'COU001',
                    branchMisCode: 'BRA001',
                    backofficeMisCode: 'BAC001'
                },
                flightInfo: {
                    securityZone: { code: 'SZ1' },
                    schengen: { code: 'SCH1' },
                    concourse: 'C1',
                    gate: 'G1'
                },
                serviceDetail: {
                    serviceFormat: { code: 'SF1', description: 'Service Format 1' },
                    kitchenConcept: { code: 'KC1', description: 'Kitchen Concept 1' }
                },
                selectedBrands: {
                    locationBrand: 'LB1',
                    avoltaBrand: 'AB1',
                    avoltaFbBrand: 'AFB1',
                    avoltaHybridBrand: 'AHB1',
                    retailMonoBrand: { code: 'RB1', description: 'Retail Brand 1' },
                    fbMonoBrand: { code: 'FB1', description: 'FB Brand 1' }
                },
                posDetails: {
                    posTech: { code: 'PT1' },
                    posTechType: { code: 'PTT1' },
                    posNo: 12
                },
                contactDetails: {
                    address: '123 Main St',
                    postCode: '12345',
                    contactNumberPrefix: '+1',
                    contactNumber: '555-5555',
                    contactEmail: 'test@example.com',
                    gpsLat: 40.7128,
                    gpsLong: -74.006
                },
                reportingAttributes: {
                    wsrl1: 'WSRL1',
                    wsrl2: 'WSRL2',
                    wsrl3: 'WSRL3_1;WSRL3_2;WSRL3_3',
                    reportingActiveStatus: 'Active',
                    contractEndDate: new Date('2025-12-31'),
                    isFranchise: true
                },
                reasonMessages: ['Message 1', 'Message 2'],
                categories: [{ code: 'CAT1', description: 'Category 1' }],
                workingDays: [],
                totalContractualSpace: 200.0,
                totalSqm: 300.0
            };
        });

        describe('initializeLocationOperationalSize', () => {
            it('should initialize locationOperationalSize with default values when not provided', () => {
                const resp = { ...mockResp };
                delete resp.locationOperationalSize;

                service.mapLocationDetailsToForm(resp);

                expect(resp.locationOperationalSize).toEqual({ totalOperationalSpace: 0.00, effectiveDate: '' });
            });

            it('should not override existing locationOperationalSize', () => {
                const existingSize = { totalOperationalSpace: 150.0, effectiveDate: '2024-01-01' };
                const resp = { ...mockResp, locationOperationalSize: existingSize };

                service.mapLocationDetailsToForm(resp);

                expect(resp.locationOperationalSize).toBe(existingSize);
            });
        });

        describe('extractLookupEntities', () => {
            it('should extract all lookup entities correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.securityZone).toBeDefined();
                expect(result.schengen).toBeDefined();
                expect(result.serviceFormat).toBeDefined();
                expect(result.kitchenConcept).toBeDefined();
                expect(result.retailMonoBrand).toBeDefined();
                expect(result.fbMonoBrand).toBeDefined();
                expect(result.posTech).toBeDefined();
                expect(result.posTechType).toBeDefined();
            });

            it('should handle missing lookup entities gracefully', () => {
                const resp = { ...mockResp };
                delete resp.flightInfo;
                delete resp.serviceDetail;
                delete resp.selectedBrands;
                delete resp.posDetails;
                delete resp.channel;
                delete resp.financialShopType;

                const result = service.mapLocationDetailsToForm(resp);

                expect(result.securityZone).toBeUndefined();
                expect(result.schengen).toBeUndefined();
                expect(result.serviceFormat).toBeUndefined();
                expect(result.kitchenConcept).toBeUndefined();
                expect(result.retailMonoBrand).toBeUndefined();
                expect(result.fbMonoBrand).toBeUndefined();
                expect(result.posTech).toBeUndefined();
                expect(result.posTechType).toBeUndefined();
            });
        });

        describe('setLookupEntityLabels', () => {
            it('should set labels for all lookup entities with codes', () => {
                service.mapLocationDetailsToForm(mockResp);
                expect(mockHelperService.setLabelOnEntity).toHaveReturnedTimes(26);
            });

            it('should set channel label with correct keys based on isView flag', () => {
                service.mapLocationDetailsToForm(mockResp);
                expect(mockHelperService.setLabelOnEntity).toHaveBeenCalledWith(
                    expect.objectContaining({ code: 'CH01', shortCode: 'S01', description: 'Channel 1' }),
                    ['shortCode', 'code', 'description']
                );

                service.mapLocationDetailsToForm(mockResp, true);
                expect(mockHelperService.setLabelOnEntity).toHaveBeenCalledWith(
                    expect.objectContaining({ code: 'CH01', shortCode: 'S01', description: 'Channel 1' }),
                    ['shortCode', 'code']
                );
            });

            it('should not set labels for entities without codes', () => {
                const resp = { ...mockResp };
                resp.flightInfo.securityZone = { code: null };
                resp.serviceDetail.serviceFormat = { code: undefined };

                service.mapLocationDetailsToForm(resp);

                expect(mockHelperService.setLabelOnEntity).not.toHaveBeenCalledWith(
                    { code: null }, ['code']
                );
                expect(mockHelperService.setLabelOnEntity).not.toHaveBeenCalledWith(
                    { code: undefined }, ['code', 'description']
                );
            });
        });

        describe('fixContactNumber', () => {
            it('should fix contact number by adding prefix when needed', () => {
                const resp = { ...mockResp };
                resp.contactDetails.contactNumber = '555-5555';
                resp.contactDetails.contactNumberPrefix = '+1';

                service.mapLocationDetailsToForm(resp);

                expect(resp.contactDetails.contactNumber).toBe('+1555-5555');
            });

            it('should not fix contact number when already has prefix', () => {
                const resp = { ...mockResp };
                resp.contactDetails.contactNumber = '+1555-5555';
                resp.contactDetails.contactNumberPrefix = '+1';

                service.mapLocationDetailsToForm(resp);

                expect(resp.contactDetails.contactNumber).toBe('+1555-5555');
            });

            it('should not fix contact number when length is 1 or less', () => {
                const resp = { ...mockResp };
                resp.contactDetails.contactNumber = '5';
                resp.contactDetails.contactNumberPrefix = '+1';

                service.mapLocationDetailsToForm(resp);

                expect(resp.contactDetails.contactNumber).toBe('5');
            });

            it('should not fix contact number when no prefix is provided', () => {
                const resp = { ...mockResp };
                resp.contactDetails.contactNumber = '555-5555';
                resp.contactDetails.contactNumberPrefix = null;

                service.mapLocationDetailsToForm(resp);

                expect(resp.contactDetails.contactNumber).toBe('555-5555');
            });
        });

        describe('Mapping Methods', () => {
            it('should map company entities correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.region).toEqual({
                    ...mockResp.company.region,
                    label: 'code-name-label'
                });
                expect(result.subregion).toEqual({
                    ...mockResp.company.subregion,
                    label: 'code-name-label'
                });
                expect(result.company).toEqual({
                    ...mockResp.company,
                    label: 'code-name-label'
                });
            });

            it('should handle null company', () => {
                const resp = { ...mockResp, company: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.company).toBeNull();
            });
            it('should map location entities correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.cluster).toEqual({
                    ...mockResp.cluster,
                    label: 'code-name-label'
                });
                expect(result.division).toEqual({
                    ...mockResp.division,
                    label: 'code-name-label'
                });
                expect(result.country).toEqual({
                    ...mockResp.country,
                    label: 'code-name-label'
                });
                expect(result.city).toEqual({
                    ...mockResp.city,
                    label: 'name-label'
                });
                expect(result.branch).toEqual({
                    ...mockResp.branch,
                    label: 'code-name-label'
                });
                expect(result.backOffice).toEqual({
                    ...mockResp.backOffice,
                    label: 'code-name-label'
                });
            });

            it('should handle null entities', () => {
                const resp = { ...mockResp, country: null, city: null, branch: null, backOffice: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.country).toBeNull();
                expect(result.city).toBeNull();
                expect(result.branch).toBeNull();
                expect(result.backOffice).toBeNull();
            });
            it('should map currency entities correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.localSellingCurrency).toEqual({
                    ...mockResp.localSellingCurrency,
                    label: 'code-description-label'
                });
                expect(result.localReportingCurrency).toEqual({
                    ...mockResp.localReportingCurrency,
                    label: 'code-description-label'
                });
            });

            it('should handle null currency entities', () => {
                const resp = { ...mockResp, localSellingCurrency: null, localReportingCurrency: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.localSellingCurrency).toBeNull();
                expect(result.localReportingCurrency).toBeNull();
            });
            it('should map channel and financial entities correctly with isView=false', () => {
                const result = service.mapLocationDetailsToForm(mockResp, false);

                expect(result.channel).toEqual({
                    ...mockResp.channel,
                    label: 'shortCode-code-description-label'
                });
                expect(result.financialShopType).toEqual({
                    ...mockResp.financialShopType,
                    label: 'shortCode-code-label'
                });
            });

            it('should map channel with correct keys when isView=true', () => {
                const result = service.mapLocationDetailsToForm(mockResp, true);

                expect(result.channel).toEqual({
                    ...mockResp.channel,
                    label: 'shortCode-code-label'
                });
            });

            it('should handle null entities', () => {
                const resp = { ...mockResp, channel: null, financialShopType: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.channel).toBeNull();
                expect(result.financialShopType).toBeNull();
            });
            it('should map transport entities correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.operation).toEqual({
                    ...mockResp.operation,
                    label: 'code-name-label'
                });
                expect(result.airport).toEqual({
                    ...mockResp.airport,
                    label: 'iata-name-label'
                });
                expect(result.terminal).toEqual({
                    ...mockResp.terminal,
                    label: 'code-name-label'
                });
            });

            it('should handle null transport entities', () => {
                const resp = { ...mockResp, operation: null, airport: null, terminal: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.operation).toBeNull();
                expect(result.airport).toBeNull();
                expect(result.terminal).toBeNull();
            });

            it('should map shop size correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.shopSize).toEqual({
                    totalCommercialSpace: 100.5,
                    totalContractualSpace: 200.0,
                    totalSqm: 300.0
                });
            });

            it('should use default value when locationOperationalSize is missing', () => {
                const resp = { ...mockResp };
                delete resp.locationOperationalSize;

                const result = service.mapLocationDetailsToForm(resp);

                expect(result.shopSize.totalCommercialSpace).toBe(0.0);
            });

            it('should map working days and status correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.workingDays).toBeDefined();
                expect(result.isreopeningDate).toBe(true);
                expect(result.lastLocationStatus).toBe('Active');
            });

            it('should handle null reopeningDate', () => {
                const resp = { ...mockResp, reopeningDate: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.isreopeningDate).toBe(false);
            });

            it('should map MIS codes correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.locationMisCode).toBe('LOC001');
                expect(result.countryMisCode).toBe('COU001');
                expect(result.branchMisCode).toBe('BRA001');
                expect(result.backofficeMisCode).toBe('BAC001');
            });

            it('should handle missing MIS codes', () => {
                const resp = { ...mockResp, misCodes: null };
                const result = service.mapLocationDetailsToForm(resp);

                expect(result.locationMisCode).toBeUndefined();
                expect(result.countryMisCode).toBeUndefined();
                expect(result.branchMisCode).toBeUndefined();
                expect(result.backofficeMisCode).toBeUndefined();
            });

            it('should map flight info correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.securityZone).toEqual({ code: 'SZ1', label: 'code-label' });
                expect(result.concourse).toBe(undefined);
                expect(result.gate).toBe(undefined);
                expect(result.schengen).toEqual({ code: 'SCH1', label: 'code-label' });
            });

            it('should map brands correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.serviceFormat).toEqual({ code: 'SF1', description: 'Service Format 1', label: 'code-description-label' });
                expect(result.kitchenConcept).toEqual({ code: 'KC1', description: 'Kitchen Concept 1', label: 'code-description-label' });
                expect(result.locationBrand).toBe('LB1');
                expect(result.avoltaBrand).toBe('AB1');
                expect(result.avoltaFbBrand).toBe('AFB1');
                expect(result.avoltaHybridBrand).toBe('AHB1');
                expect(result.retailMonoBrand).toEqual({ code: 'RB1', description: 'Retail Brand 1', label: 'code-description-label' });
                expect(result.fbMonoBrand).toEqual({ code: 'FB1', description: 'FB Brand 1', label: 'code-description-label' });
            });

            it('should map POS details correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.posTech).toEqual({ code: 'PT1', label: 'code-label' });
                expect(result.posTechType).toEqual({ code: 'PTT1', label: 'code-label' });
                expect(result.posNo).toBe(12);
            });

            it('should map contact details correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.address).toBe('123 Main St');
                expect(result.postCode).toBe('12345');
                expect(result.contactNumberPrefix).toBe('+1');
                expect(result.contactNumber).toBe('+1555-5555');
                expect(result.contactEmail).toBe('test@example.com');
                expect(result.gpsInformation).toEqual({
                    gpsLat: 40.7128,
                    gpsLong: -74.006
                });
            });

            it('should map reporting attributes correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(result.wsrl1).toBe('WSRL1');
                expect(result.wsrl2).toBe('WSRL2');
                expect(result.wsrl3).toEqual({
                    wsrl3Main: 'WSRL3_1;WSRL3_2;WSRL3_3',
                    wsrl3_1: 'WSRL3_1',
                    wsrl3_2: 'WSRL3_2',
                    wsrl3_3: 'WSRL3_3'
                });
                expect(result.reportingActiveStatus).toBe('Active');
                expect(result.contractEndDate.toLocaleDateString()).toBe('12/31/2025');
                expect(result.isFranchise).toBe(true);
                expect(result.reasonMessages).toEqual(['Message 1', 'Message 2']);
            });

            it('should handle missing wsrl3', () => {
                const resp = { ...mockResp };
                resp.reportingAttributes.wsrl3 = null;

                const result = service.mapLocationDetailsToForm(resp);

                expect(result.wsrl3).toEqual({
                    wsrl3Main: null,
                    wsrl3_1: undefined,
                    wsrl3_2: undefined,
                    wsrl3_3: undefined
                });
            });

            it('should map categories correctly', () => {
                const result = service.mapLocationDetailsToForm(mockResp);

                expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalledWith(
                    [{ code: 'CAT1', description: 'Category 1' }],
                    ['code', 'description']
                );
                expect(result.categories).toEqual([]);
            });

            it('should handle null categories', () => {
                const resp = { ...mockResp, categories: null };
                service.mapLocationDetailsToForm(resp);

                expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalledWith(
                    [],
                    ['code', 'description']
                );
            });
        });
    });

    describe('getPatternValidationError', () => {
        it('should return null when errors.pattern is not present', () => {
            const errors = { required: true };
            const field = { validators: ['required'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBeNull();
        });

        it('should return null when field.validators is not present', () => {
            const errors = { pattern: true };
            const field = {};
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBeNull();
        });

        it('should return null when both errors.pattern and field.validators are not present', () => {
            const errors = { required: true };
            const field = {};
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBeNull();
        });

        it('should return correct message for digitsOnly validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['digitsOnly'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers.');
        });

        it('should return correct message for numericWithLeadingZero validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['numericWithLeadingZero'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers.');
        });

        it('should return correct message for alphanumeric validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['alphanumeric'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers or letters.');
        });

        it('should return correct message for emailFormat validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['emailFormat'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain a valid e-mail address.');
        });

        it('should return correct message for noSpace validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['noSpace'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field should not have any spaces.');
        });

        it('should return correct message for alphanumericUnderscoreHyphen validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['alphanumericUnderscoreHyphen'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers, letters, underscores or hyphens.');
        });

        it('should return correct message for globalNameValidator validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['globalNameValidator'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers, letters, underscores, parenthesis, spaces, hyphens or apostrophes.');
        });

        it('should return correct message for localNameValidator validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['localNameValidator'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field contains a character which is not allowed.');
        });

        it('should return correct message for alphanumericMinusAndSpace validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['alphanumericMinusAndSpace'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers, letters, minuses or spaces.');
        });

        it('should return correct message for percentage validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['percentage'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain a valid percentage number.');
        });

        it('should return correct message for companyAscii validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['companyAscii'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only valid characters.');
        });

        it('should return correct message for cityAscii validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['cityAscii'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only valid characters.');
        });

        it('should return correct message for AtMost5Digits2Decimals validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['AtMost5Digits2Decimals'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only 5 digit numbers and maximum 2 decimals.');
        });

        it('should return correct message for number validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['number'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must be a number');
        });

        it('should return null for unknown validator', () => {
            const errors = { pattern: true };
            const field = { validators: ['unknownValidator'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBeNull();
        });

        it('should handle multiple validators and return first match', () => {
            const errors = { pattern: true };
            const field = { validators: ['unknownValidator', 'digitsOnly', 'alphanumeric'] };
            
            const result = service['getPatternValidationError'](errors, field);
            
            expect(result).toBe('This field must contain only numbers.');
        });
    });

    describe('createErrorMessage - Comprehensive Tests', () => {
        it('should return null when errors is null', () => {
            const result = service.createErrorMessage(null);
            expect(result).toBeNull();
        });

        it('should return null when errors is undefined', () => {
            const result = service.createErrorMessage(undefined);
            expect(result).toBeNull();
        });

        it('should return null when errors is empty object', () => {
            const result = service.createErrorMessage({});
            expect(result).toBeNull();
        });

        it('should return required error message', () => {
            const errors = { required: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Required field.');
        });

        it('should return maxlength error message', () => {
            const errors = { maxlength: { requiredLength: 10, actualLength: 12 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Length should be less than or equal to 10 characters. Current length is 12.');
        });

        it('should return minlength error message', () => {
            const errors = { minlength: { requiredLength: 5, actualLength: 3 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Length should have at least 5 characters. Current length is 3.');
        });

        it('should return max error message', () => {
            const errors = { max: { max: 100, actual: 150 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Maximum value should be less than or equal to 100. Current value is 150.');
        });

        it('should return min error message', () => {
            const errors = { min: { min: 0, actual: -5 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Minimum value should be greater than or equal to 0. Current value is -5.');
        });

        it('should return pattern error message for digitsOnly', () => {
            const errors = { pattern: true };
            const field = { validators: ['digitsOnly'] };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('This field must contain only numbers.');
        });

        it('should return pattern error message for emailFormat', () => {
            const errors = { pattern: true };
            const field = { validators: ['emailFormat'] };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('This field must contain a valid e-mail address.');
        });

        it('should return custom validation error for validatePhoneNumber', () => {
            const errors = { validatePhoneNumber: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain a valid phone format.');
        });

        it('should return custom validation error for invalidPhone', () => {
            const errors = { invalidPhone: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain a valid phone format.');
        });

        it('should return custom validation error for 4letters', () => {
            const errors = { '4letters': true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain 4 letters.');
        });

        it('should return custom validation error for 2letters2digits', () => {
            const errors = { '2letters2digits': true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain 2 letters followed by 2 digits.');
        });

        it('should return custom validation error for alphanumericOfSize with requiredSize', () => {
            const errors = { 'alphanumericOfSize': true, 'requiredSize': 4 };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain 4 alphanumeric characters.');
        });

        it('should return special validation error for matDatepickerFilter', () => {
            const errors = { matDatepickerFilter: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Selected date is not valid.');
        });

        it('should return first key when no specific error handlers match', () => {
            const errors = { customError: true, anotherError: false };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('customError');
        });

        it('should prioritize basic validation errors over pattern errors', () => {
            const errors = { required: true, pattern: true };
            const field = { validators: ['digitsOnly'] };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('Required field.');
        });

        it('should prioritize pattern errors over custom errors', () => {
            const errors = { pattern: true, validatePhoneNumber: true };
            const field = { validators: ['digitsOnly'] };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('This field must contain only numbers.');
        });

        it('should prioritize custom errors over special errors', () => {
            const errors = { validatePhoneNumber: true, matDatepickerFilter: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain a valid phone format.');
        });

        it('should handle multiple errors and return first match in priority order', () => {
            const errors = { 
                required: true, 
                pattern: true, 
                validatePhoneNumber: true, 
                matDatepickerFilter: true 
            };
            const field = { validators: ['digitsOnly'] };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('Required field.');
        });

        it('should return null when no error handlers match and no keys exist', () => {
            const errors = {};
            const result = service.createErrorMessage(errors);
            expect(result).toBeNull();
        });

        it('should handle field parameter being undefined', () => {
            const errors = { pattern: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('pattern');
        });

        it('should handle field parameter being null', () => {
            const errors = { pattern: true };
            const result = service.createErrorMessage(errors, null);
            expect(result).toBe('pattern');
        });

        it('should handle field.validators being undefined', () => {
            const errors = { pattern: true };
            const field = {};
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('pattern');
        });

        it('should handle field.validators being null', () => {
            const errors = { pattern: true };
            const field = { validators: null };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('pattern');
        });

        it('should handle field.validators being empty array', () => {
            const errors = { pattern: true };
            const field = { validators: [] };
            const result = service.createErrorMessage(errors, field);
            expect(result).toBe('pattern');
        });
    });
});