import { TestBed } from '@angular/core/testing';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { LocationSizePermissionsService } from './location-size-permissions.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { COMPANY_STATUS } from 'app/location-management/utils/company-management-general.constants';
import { ICompanyGeneralInfo } from 'app/location-management/models/company-general-info.model';

describe('CompanyManagementPermissionsService', () => {
    let service: CompanyManagementPermissionsService;
    let mockAccountService: Partial<AccountService>;
    let mockLocationSizePermissionsService: Partial<LocationSizePermissionsService>;

    beforeEach(() => {
        mockAccountService = {
            identity: jest.fn().mockResolvedValue({ authorities: [] })
        };

        mockLocationSizePermissionsService = {
            isLocationSizeManager: jest.fn().mockReturnValue(false)
        };

        TestBed.configureTestingModule({
            providers: [
                CompanyManagementPermissionsService,
                { provide: AccountService, useValue: mockAccountService },
                { provide: LocationSizePermissionsService, useValue: mockLocationSizePermissionsService }
            ]
        });

        service = TestBed.inject(CompanyManagementPermissionsService);
    });

    describe('getMostPermissiveRoleAvailable', () => {
        it('should return Company Supervisor role if the user is a supervisor', async () => {
            jest.spyOn(sessionStorage, 'getItem').mockReturnValue(JSON.stringify({authorities: [USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR]}));

            service.accountDetails = { authorities: [USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR] };
            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
                label: 'Company Supervisor'
            });
        });

        it('should return Company Contributor role if the user is a contributor', async () => {
            jest.spyOn(sessionStorage, 'getItem').mockReturnValue(JSON.stringify({authorities: [USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR]}));

            service.accountDetails = { authorities: [USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR] };
            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
                label: 'Company Contributor'
            });
        });

        it('should return Location Size Manager role if the user has no supervisor or contributor role', async () => {
            jest.spyOn(sessionStorage, 'getItem').mockReturnValue(JSON.stringify({authorities: [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER]}));
            jest.spyOn(mockLocationSizePermissionsService, 'isLocationSizeManager').mockReturnValue(true);

            const result = service.getMostPermissiveRoleAvailable();
            expect(result).toEqual({
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            });
        });
    });

    describe('isLocationSizeManagerOnly', () => {
        it('should return true if the most permissive role is Location Size Manager', () => {
            jest.spyOn(service, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            });
            expect(service.isLocationSizeManagerOnly()).toBe(true);
        });

        it('should return false if the most permissive role is not Location Size Manager', () => {
            jest.spyOn(service, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
                label: 'Company Supervisor'
            });
            expect(service.isLocationSizeManagerOnly()).toBe(false);
        });
    });

    describe('isContributorOnPendingApproval', () => {
        beforeEach(() => {
            jest.spyOn(service, 'getMostPermissiveRoleAvailable');
        });

        it('should return true if user is a contributor and company is in pending approval status', () => {
            service.getMostPermissiveRoleAvailable = jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.NEW_PENDING_APPROVAL } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(true);
        });

        it('should return false if user is not a contributor', () => {
            service.getMostPermissiveRoleAvailable = jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.CHANGE_PENDING_APPROVAL } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });

        it('should return false if company request status is not pending approval', () => {
            service.getMostPermissiveRoleAvailable = jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR });
            const company: ICompanyGeneralInfo = { requestStatus: COMPANY_STATUS.DRAFT } as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });

        it('should return false if company request status is undefined', () => {
            service.getMostPermissiveRoleAvailable = jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR });
            const company: ICompanyGeneralInfo = {} as ICompanyGeneralInfo;
            expect(service.isContributorOnPendingApproval(company)).toBe(false);
        });
    });
});
