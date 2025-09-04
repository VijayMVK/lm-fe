import { TestBed } from '@angular/core/testing';
import { LocationManagementApplicabilityService } from './location-management-applicability.service';
import { LocationManagementOptionsEditabilityService } from './location-management-options-editability.service';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { ILocationDetails } from '../models/location-details.model';
import { LOCATION_STATUS } from './location-management-form.constants';
import { REQUEST_STATUS } from './location-management-general.constants';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';

describe('LocationManagementApplicabilityService', () => {
    let service: LocationManagementApplicabilityService;
    let optionsEditabilityServiceMock: jest.Mocked<LocationManagementOptionsEditabilityService>;
    let permissionsServiceMock: jest.Mocked<LocationManagementPermissionsService>;
    let helperServiceMock: jest.Mocked<HelperService>;

    beforeEach(() => {
        optionsEditabilityServiceMock = {
            isLocationStatusOptionDisabled: jest.fn(),
        } as unknown as jest.Mocked<LocationManagementOptionsEditabilityService>;

        permissionsServiceMock = {
            mostPermissiveRoleIs: jest.fn(),
        } as unknown as jest.Mocked<LocationManagementPermissionsService>;

        helperServiceMock = {
            getCode: jest.fn(),
        } as unknown as jest.Mocked<HelperService>;

        TestBed.configureTestingModule({
            providers: [
                LocationManagementApplicabilityService,
                { provide: LocationManagementOptionsEditabilityService, useValue: optionsEditabilityServiceMock },
                { provide: LocationManagementPermissionsService, useValue: permissionsServiceMock },
                { provide: HelperService, useValue: helperServiceMock }
            ]
        });

        service = TestBed.inject(LocationManagementApplicabilityService);
    });

    describe('isBusinessTypeApplicable', () => {
        it('should return true if location does not exist', () => {
            const requestData = {} as ILocationDetails;
            const isLocationExistent = false;
            const result = service.isBusinessTypeApplicable(requestData, isLocationExistent);
            expect(result).toBe(true);
        });

        it('should return true if user has LOCATION_SUPERVISOR role, regardless of location status', () => {
            permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(true);
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            const isLocationExistent = true;
            const result = service.isBusinessTypeApplicable(requestData, isLocationExistent);
            expect(result).toBe(true);
            expect(permissionsServiceMock.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        });

        it('should return false if location exists, user is not a LOCATION_SUPERVISOR, and alreadyInSubmitStatus is true', () => {
            permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(false);
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            const isLocationExistent = true;
            const result = service.isBusinessTypeApplicable(requestData, isLocationExistent);
            expect(result).toBe(false);
            expect(permissionsServiceMock.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        });

        it('should return true if location exists, user is not a LOCATION_SUPERVISOR, and alreadyInSubmitStatus is false', () => {
            permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(false);
            const requestData = { alreadyInSubmitStatus: false } as ILocationDetails;
            const isLocationExistent = true;
            const result = service.isBusinessTypeApplicable(requestData, isLocationExistent);
            expect(result).toBe(true);
            expect(permissionsServiceMock.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        });
    });

    describe('isHybridFlagApplicable', () => {
        it('should return true if requestStatus is SUBMITTED and user is a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            jest.spyOn(permissionsServiceMock, 'mostPermissiveRoleIs').mockReturnValue(true);

            const result = service.isHybridFlagApplicable(requestData);
            expect(result).toBe(true);
        });

        it('should return false if requestStatus is SUBMITTED and user is not a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            jest.spyOn(permissionsServiceMock, 'mostPermissiveRoleIs').mockReturnValue(false);

            const result = service.isHybridFlagApplicable(requestData);
            expect(result).toBe(false);
        });

        it('should return true if requestStatus is not SUBMITTED', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;

            const result = service.isHybridFlagApplicable(requestData);
            expect(result).toBe(true);
        });
    });

    describe('isHybridTypeApplicable', () => {
        it('should return true if hybridFlag is boolean and hybridFlag is applicable', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;
            const form = new UntypedFormGroup({
                hybridFlag: new UntypedFormControl(true)
            });
            jest.spyOn(service, 'isHybridFlagApplicable').mockReturnValue(true);

            const result = service.isHybridTypeApplicable(requestData, form);
            expect(result).toBe(true);
        });

        it('should return false if hybridFlag is boolean but hybridFlag is not applicable', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;
            const form = new UntypedFormGroup({
                hybridFlag: new UntypedFormControl(false)
            });
            jest.spyOn(service, 'isHybridFlagApplicable').mockReturnValue(false);

            const result = service.isHybridTypeApplicable(requestData, form);
            expect(result).toBe(false);
        });

        it('should return false if hybridFlag is not boolean', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;
            const form = new UntypedFormGroup({
                hybridFlag: new UntypedFormControl('not-boolean')
            });

            const result = service.isHybridTypeApplicable(requestData, form);
            expect(result).toBe(false);
        });
    });

    describe('isFieldApplicable', () => {

        it('should return true if the businessType field is applicable with location not existent', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = {} as ILocationDetails;
            const isLocationExistent = false;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(true);
            const result = service.isFieldApplicable(field, requestData, isLocationExistent);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData, isLocationExistent);
            expect(result).toBe(true);
        });

        it('should return true if the businessType field is applicable with location existent, user is not supervisor, and alreadyInSubmitStatus is false', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = { alreadyInSubmitStatus: false } as ILocationDetails;
            const isLocationExistent = true;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(true);
            const result = service.isFieldApplicable(field, requestData, isLocationExistent);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData, isLocationExistent);
            expect(result).toBe(true);
        });

        it('should return false if the businessType field is not applicable with location existent and alreadyInSubmitStatus is true', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            const isLocationExistent = true;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(false);
            const result = service.isFieldApplicable(field, requestData, isLocationExistent);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData, isLocationExistent);
            expect(result).toBe(false);
        });

        it('should return true if user is a LOCATION_SUPERVISOR regardless of location existence or submit status', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = { alreadyInSubmitStatus: true } as ILocationDetails;
            const isLocationExistent = true;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(true);
            const result = service.isFieldApplicable(field, requestData, isLocationExistent);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData, isLocationExistent);
            expect(result).toBe(true);
        });

        it('should return true if businessType field is applicable and no additional flags provided', () => {
            const field = { field: 'businessType' } as LocationAddEditFormField;
            const requestData = {} as ILocationDetails;
            jest.spyOn(service, 'isBusinessTypeApplicable').mockReturnValue(true);
            const result = service.isFieldApplicable(field, requestData);
            expect(service.isBusinessTypeApplicable).toHaveBeenCalledWith(requestData, undefined);
            expect(result).toBe(true);
        });

        it('should return true for terminal field if airport is provided', () => {
            const requestData = { airport: 'JFK' } as ILocationDetails;
            const field = { field: 'terminal' } as LocationAddEditFormField;
            expect(service.isFieldApplicable(field, requestData)).toBe(true);
        });

        it('should return false for openingDate if locationStatus is CLOSED', () => {
            const requestData = { locationStatus: LOCATION_STATUS.CLOSED } as ILocationDetails;
            helperServiceMock.getCode.mockReturnValue(LOCATION_STATUS.CLOSED);
            const field = { field: 'openingDate' } as LocationAddEditFormField;
            const result = service.isFieldApplicable(field, requestData);
            expect(result).toBe(false);
            expect(helperServiceMock.getCode).toHaveBeenCalledWith(LOCATION_STATUS.CLOSED);
        });
    });

    describe('isDistributionCenterApplicable', () => {
        it('should return true if locationType is in LOCATION_TYPES_WITH_DISTRIBUTION_CENTER', () => {
            const requestData = { locationType: 'Warehouse' } as ILocationDetails;
            (service as any).LOCATION_TYPES_WITH_DISTRIBUTION_CENTER = ['DISTRIBUTION_CENTER_TYPE'];
            const result = service.isDistributionCenterApplicable(requestData);
            expect(result).toBe(true);
        });

        it('should return false if locationType is not in LOCATION_TYPES_WITH_DISTRIBUTION_CENTER', () => {
            const requestData = { locationType: 'OTHER_TYPE' } as ILocationDetails;
            (service as any).LOCATION_TYPES_WITH_DISTRIBUTION_CENTER = ['DISTRIBUTION_CENTER_TYPE'];
            const result = service.isDistributionCenterApplicable(requestData);
            expect(result).toBe(false);
        });
    });

    describe('isBusinessTypeLevel2Applicable', () => {
        it('should return true if requestStatus is SUBMITTED and user is a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            jest.spyOn(permissionsServiceMock, 'mostPermissiveRoleIs').mockReturnValue(true);

            const result = service.isBusinessTypeLevel2Applicable(requestData);
            expect(result).toBe(true);
        });

        it('should return false if requestStatus is SUBMITTED and user is not a Supervisor', () => {
            const requestData = { requestStatus: REQUEST_STATUS.SUBMITTED } as ILocationDetails;
            jest.spyOn(permissionsServiceMock, 'mostPermissiveRoleIs').mockReturnValue(false);

            const result = service.isBusinessTypeLevel2Applicable(requestData);
            expect(result).toBe(false);
        });

        it('should return true if requestStatus is not SUBMITTED', () => {
            const requestData = { requestStatus: REQUEST_STATUS.DRAFT } as ILocationDetails;

            const result = service.isBusinessTypeLevel2Applicable(requestData);
            expect(result).toBe(true);
        });
    });

    describe('isLocationStatusApplicable', () => {
        it('should return true if user has LOCATION_SUPERVISOR role', () => {
            permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(true);
            const requestData = {} as ILocationDetails;
            const result = service.isLocationStatusApplicable(requestData);
            expect(result).toBe(true);
        });

        it('should call isLocationStatusOptionDisabled for each option when user is not a LOCATION_SUPERVISOR', () => {
            permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(false);
            optionsEditabilityServiceMock.isLocationStatusOptionDisabled.mockReturnValue(false);
            const requestData = {} as ILocationDetails;
            const result = service.isLocationStatusApplicable(requestData);
            expect(result).toBe(true);
            expect(optionsEditabilityServiceMock.isLocationStatusOptionDisabled).toHaveBeenCalled();
        });
    });

    describe('isOpeningDateApplicable', () => {
        it('should return false if locationStatus is CLOSED', () => {
            helperServiceMock.getCode.mockReturnValue(LOCATION_STATUS.CLOSED);
            const requestData = { locationStatus: LOCATION_STATUS.CLOSED } as ILocationDetails;
            const result = service.isOpeningDateApplicable(requestData);
            expect(result).toBe(false);
        });

        it('should return true for other statuses', () => {
            helperServiceMock.getCode.mockReturnValue('OTHER_STATUS');
            const requestData = { locationStatus: 'OTHER_STATUS' } as ILocationDetails;
            const result = service.isOpeningDateApplicable(requestData);
            expect(result).toBe(true);
        });
    });
});
