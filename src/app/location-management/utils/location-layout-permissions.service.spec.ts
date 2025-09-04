import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from './location-layout-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { Account } from '../utils/models/account.model';

describe('LocationLayoutPermissionsService (Jest)', () => {
    let service: LocationLayoutPermissionsService;

    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
    });

    const setupServiceWithAuthorities = (authorities: string[]) => {
        const account: Account = { authorities };
        sessionStorage.setItem('account', JSON.stringify(account));
        TestBed.configureTestingModule({
            providers: [LocationLayoutPermissionsService]
        });
        service = TestBed.inject(LocationLayoutPermissionsService);
    };

    it('should return manager role if user is manager', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER]);
        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER,
            label: 'Location Media Manager'
        });
    });

    it('should return contributor role if user is contributor but not manager', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR]);
        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR,
            label: 'Location Media Contributor'
        });
    });

    it('should return guest role if user is only guest', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_GUEST]);
        expect(service.getMostPermissiveRoleAvailable()).toEqual({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST,
            label: 'Location Media Guest'
        });
    });

    it('should correctly identify isManager', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER]);
        expect(service.isManager()).toBe(true);
    });

    it('should correctly identify isContributor', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR]);
        expect(service.isContributor()).toBe(true);
    });

    it('should correctly identify isGuest', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_GUEST]);
        expect(service.isGuest()).toBe(true);
    });

    it('should return true for isManagerAtMost when user is manager', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER]);
        expect(service.isManagerAtMost()).toBe(true);
    });

    it('should return false for isContributorAtMost when user is manager', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER]);
        expect(service.isContributorAtMost()).toBe(false);
    });

    it('should return true for isContributorAtMost when user is contributor', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR]);
        expect(service.isContributorAtMost()).toBe(true);
    });

    it('should return true for isGuestAtMost when user is guest', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_GUEST]);
        expect(service.isGuestAtMost()).toBe(true);
    });

    it('should return true for mostPermissiveRoleIs', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR]);
        expect(service.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR)).toBe(true);
    });

    it('should return false for mostPermissiveRoleIs when roles do not match', () => {
        setupServiceWithAuthorities([USER_ROLE_TYPES.LOCATION_MEDIA_GUEST]);
        expect(service.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER)).toBe(false);
    });
});
