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
});