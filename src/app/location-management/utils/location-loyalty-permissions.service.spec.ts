import { TestBed } from '@angular/core/testing';
import { LocationLoyaltyPermissionsService } from './location-loyalty-permissions.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

describe('LocationLoyaltyPermissionsService', () => {
    let service: LocationLoyaltyPermissionsService;
    let accountService: AccountService;

    beforeEach(() => {
        const accountServiceMock = {
            identity: jest.fn().mockResolvedValue({ authorities: [USER_ROLE_TYPES.LM_LOYALTY] })
        };

        TestBed.configureTestingModule({
            providers: [
                LocationLoyaltyPermissionsService,
                { provide: AccountService, useValue: accountServiceMock }
            ]
        });

        service = TestBed.inject(LocationLoyaltyPermissionsService);
        accountService = TestBed.inject(AccountService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('initializeAccountDetails', () => {
        it('should initialize account details with identity', () => {
            service.initializeAccountDetails();
            expect(accountService.identity).toHaveBeenCalled();
            expect(service.accountDetails).toEqual({ authorities: [USER_ROLE_TYPES.LM_LOYALTY] });
        });
    });

    describe('getMostPermissiveRoleAvailable', () => {
        it('should return Location Loyalty Contributor role if isLoyalty() is true', () => {
            jest.spyOn(service, 'isLoyalty').mockReturnValue(true);
            const role = service.getMostPermissiveRoleAvailable();
            expect(role).toEqual({
                value: USER_ROLE_TYPES.LM_LOYALTY,
                label: 'Location Loyalty Contributor'
            });
        });

        it('should return undefined if isLoyalty() is false', () => {
            jest.spyOn(service, 'isLoyalty').mockReturnValue(false);
            const role = service.getMostPermissiveRoleAvailable();
            expect(role).toBeUndefined();
        });
    });

    describe('isLoyalty', () => {
        it('should return true if user has LM_LOYALTY role', () => {
            service.accountDetails = { authorities: [USER_ROLE_TYPES.LM_LOYALTY] };
            expect(service.isLoyalty()).toBe(true);
        });

        it('should return false if user does not have LM_LOYALTY role', () => {
            service.accountDetails = { authorities: ['SOME_OTHER_ROLE'] };
            expect(service.isLoyalty()).toBe(false);
        });
    });
});
