import { LocationSizePermissionsService } from './location-size-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

describe('LocationSizePermissionsService', () => {
    let service: LocationSizePermissionsService;

    const mockAccount = {
        authorities: [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER]
    };

    beforeEach(() => {
        Object.defineProperty(window, 'sessionStorage', {
            value: (() => {
                let store = {} as Record<string, string>;
                return {
                    getItem: (key: string) => store[key] || null,
                    setItem: (key: string, value: string) => {
                        store[key] = value.toString();
                    },
                    removeItem: (key: string) => {
                        delete store[key];
                    },
                    clear: () => {
                        store = {};
                    }
                };
            })(),
            writable: true
        });

        const sanitizedAccount = { ...mockAccount };
        sessionStorage.setItem('account', JSON.stringify(sanitizedAccount));

        service = new LocationSizePermissionsService();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return true for isLocationSizeManager if role is present', () => {
        expect(service.isLocationSizeManager()).toBe(true);
    });

    it('should return correct UserOptions for getMostPermissiveRoleAvailable', () => {
        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
            label: 'Location Size Manager'
        });
    });
});
