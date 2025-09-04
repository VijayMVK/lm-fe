import { LocationManagementOptionsEditabilityService } from './location-management-options-editability.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { LOCATION_STATUS } from './location-management-form.constants';

describe('LocationManagementOptionsEditabilityService (Jest)', () => {
    let service: LocationManagementOptionsEditabilityService;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockPermissionsService: jest.Mocked<LocationManagementPermissionsService>;

    beforeEach(() => {
        mockHelperService = {
            getCode: jest.fn()
        } as any;

        mockPermissionsService = {
            mostPermissiveRoleIs: jest.fn()
        } as any;

        service = new LocationManagementOptionsEditabilityService(mockHelperService, mockPermissionsService);
    });

    describe('isOptionDisabled', () => {
        it('should return false if field is not "locationStatus"', () => {
            const result = service.isOptionDisabled({} as any, { field: 'other' } as any, {});
            expect(result).toBe(false);
        });

        it('should call isLocationStatusOptionDisabled if field is "locationStatus"', () => {
            const requestData = { lastLocationStatus: LOCATION_STATUS.OPEN, alreadyInSubmitStatus: true } as any;
            mockHelperService.getCode.mockReturnValue('OPEN');

            const spy = jest.spyOn(service as any, 'isLocationStatusOptionDisabled');

            service.isOptionDisabled(requestData, { field: 'locationStatus' } as any, { code: 'OPEN' });
            expect(spy).toHaveBeenCalledWith(requestData, 'OPEN');
        });
    });

    describe('isLocationStatusOptionDisabled', () => {
        it('should return false if lastLocationStatus is missing', () => {
            const result = service.isLocationStatusOptionDisabled({ alreadyInSubmitStatus: true } as any, 'OPEN');
            expect(result).toBe(false);
        });

        it('should return false if alreadyInSubmitStatus is false', () => {
            const result = service.isLocationStatusOptionDisabled({ lastLocationStatus: LOCATION_STATUS.OPEN, alreadyInSubmitStatus: false } as any, 'OPEN');
            expect(result).toBe(false);
        });

        it('should return false if mostPermissiveRoleIs LOCATION_SUPERVISOR', () => {
            mockPermissionsService.mostPermissiveRoleIs.mockReturnValue(true);
            const result = service.isLocationStatusOptionDisabled({ lastLocationStatus: LOCATION_STATUS.OPEN, alreadyInSubmitStatus: true } as any, 'OPEN');
            expect(result).toBe(false);
        });
    });

    describe('isOptionAvailable', () => {
        it('should return true if option is in constant list', () => {
            const result = (service as any).isOptionAvailable(['OPEN', 'CLOSED'], 'OPEN');
            expect(result).toBe(true);
        });

        it('should return false if option is not in constant list', () => {
            const result = (service as any).isOptionAvailable(['OPEN', 'CLOSED'], 'TEMP');
            expect(result).toBe(false);
        });
    });
});
