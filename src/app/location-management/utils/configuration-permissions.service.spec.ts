import { ConfigurationPermissionsService } from './configuration-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

describe('ConfigurationPermissionsService', () => {
    const mockSupervisorAccount = JSON.stringify({
        authorities: [USER_ROLE_TYPES.LOCATION_SUPERVISOR]
    });

    const mockConfigurationAccount = JSON.stringify({
        authorities: [USER_ROLE_TYPES.LM_CONFIGURATION]
    });

    const mockBothRolesAccount = JSON.stringify({
        authorities: [USER_ROLE_TYPES.LOCATION_SUPERVISOR, USER_ROLE_TYPES.LM_CONFIGURATION]
    });

    const clearSession = () => {
        sessionStorage.clear();
    };

    afterEach(() => {
        clearSession();
        jest.restoreAllMocks();
    });

    it('should return Location Supervisor role when user has LOCATION_SUPERVISOR authority', () => {
        sessionStorage.setItem('account', mockSupervisorAccount);
        const service = new ConfigurationPermissionsService();

        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
    });

    it('should return Location Supervisor role when user has both LOCATION_SUPERVISOR and LM_CONFIGURATION', () => {
        sessionStorage.setItem('account', mockBothRolesAccount);
        const service = new ConfigurationPermissionsService();

        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
    });

    it('should return LM_CONFIGURATION role when user only has LM_CONFIGURATION', () => {
        sessionStorage.setItem('account', mockConfigurationAccount);
        const service = new ConfigurationPermissionsService();

        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toEqual({
            value: USER_ROLE_TYPES.LM_CONFIGURATION,
            label: 'Location Configuration'
        });
    });

    it('should return undefined if no roles are present', () => {
        sessionStorage.setItem('account', JSON.stringify({ authorities: [] }));
        const service = new ConfigurationPermissionsService();

        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toBeUndefined();
    });

    it('should return undefined if account is null in sessionStorage', () => {
        sessionStorage.setItem('account', 'null');
        const service = new ConfigurationPermissionsService();

        const result = service.getMostPermissiveRoleAvailable();

        expect(result).toBeUndefined();
    });
});
