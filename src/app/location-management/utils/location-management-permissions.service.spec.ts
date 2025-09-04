
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { REQUEST_STATUS } from './location-management-general.constants';

describe('LocationManagementPermissionsService', () => {
    let service: LocationManagementPermissionsService;
    let mockLocationSizePermissionsService: any;

    const createService = (accountData = {}) => {
        sessionStorage.setItem('account', JSON.stringify(accountData));
        service = new LocationManagementPermissionsService(mockLocationSizePermissionsService);
    };

    beforeEach(() => {
        mockLocationSizePermissionsService = {
            isLocationSizeManager: jest.fn()
        };
    });

    afterEach(() => {
        sessionStorage.clear();
        jest.clearAllMocks();
    });

    it.each([
        { role: USER_ROLE_TYPES.LOCATION_SUPERVISOR, label: 'Location Supervisor' },
        { role: USER_ROLE_TYPES.LOCATION_MANAGER, label: 'Location Manager' },
        { role: USER_ROLE_TYPES.LOCATION_CONTRIBUTOR, label: 'Location Contributor' },
        { role: USER_ROLE_TYPES.LOCATION_GUEST, label: 'Location Guest' }
    ])('should return correct role for $role', ({ role, label }) => {
        createService({ authorities: [role] });
        expect(service.getMostPermissiveRoleAvailable()).toEqual({ value: role, label });
    });

    it('should return LOCATION_SIZE_MANAGER role if no others matched but isLocationSizeManager is true', () => {
        createService({ authorities: [] });
        mockLocationSizePermissionsService.isLocationSizeManager.mockReturnValue(true);

        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
            label: 'Location Size Manager'
        });
    });

    it('should return null if no matching roles', () => {
        createService({ authorities: [] });
        mockLocationSizePermissionsService.isLocationSizeManager.mockReturnValue(false);
        expect(service.getMostPermissiveRoleAvailable()).toEqual(undefined);
    });

    it('mostPermissiveRoleIs returns true for matching role', () => {
        createService({ authorities: [USER_ROLE_TYPES.LOCATION_MANAGER] });
        expect(service.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MANAGER)).toBe(true);
    });

    it('isEditDisabled returns true for contributor with NEW_PENDING_APPROVAL', () => {
        createService({ authorities: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR] });
        expect(service.isEditDisabled(REQUEST_STATUS.NEW_PENDING_APPROVAL)).toBe(true);
    });

    it('isEditDisabled returns false for other roles', () => {
        createService({ authorities: [USER_ROLE_TYPES.LOCATION_MANAGER] });
        expect(service.isEditDisabled(REQUEST_STATUS.NEW_PENDING_APPROVAL)).toBe(false);
    });

    it('canAccessLocationModule returns false if user is LOCATION_MANAGER or LOCATION_CONTRIBUTOR', () => {
        createService({ authorities: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR] });
        expect(service.canAccessLocationModule()).toBe(false);
    });

    it('canAccessLocationModule returns false if no roles', () => {
        createService({ authorities: [] });
        expect(service.canAccessLocationModule()).toBe(false);
    });

    it('isHavingCompanies returns true when companies exist', () => {
        createService({ companies: [{}] });
        expect(service.isHavingCompanies()).toBe(true);
    });

    it('isHavingCompanies returns false when no companies', () => {
        createService({});
        expect(service.isHavingCompanies()).toBe(false);
    });

    it('isLocationSizeManagerOnly returns true only for LOCATION_SIZE_MANAGER', () => {
        createService({ authorities: [] });
        mockLocationSizePermissionsService.isLocationSizeManager.mockReturnValue(true);
        expect(service.isLocationSizeManagerOnly()).toBe(true);
    });

    it('isContributorOnNewPendingApproval returns true when conditions match', () => {
        createService({ authorities: [USER_ROLE_TYPES.LOCATION_CONTRIBUTOR] });
        expect(service.isContributorOnNewPendingApproval(REQUEST_STATUS.CHANGE_PENDING_APPROVAL)).toBe(true);
    });

    it('isContributorOnNewPendingApproval returns false when conditions do not match', () => {
        createService({ authorities: [USER_ROLE_TYPES.LOCATION_MANAGER] });
        expect(service.isContributorOnNewPendingApproval(REQUEST_STATUS.CHANGE_PENDING_APPROVAL)).toBe(false);
    });
});
