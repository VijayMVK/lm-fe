import { TestBed } from '@angular/core/testing';
import { runInInjectionContext } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { organicGrowthGuard } from './organic-growth.guard';
import { AccountService } from './services/account.service';
import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, ORGANIC_GROWTH_ROLES } from './constants/user-types.constants';

describe('organicGrowthGuard', () => {
    let mockAccountService: jest.Mocked<AccountService>;
    let mockActivatedRouteSnapshot: ActivatedRouteSnapshot;
    let mockRouterStateSnapshot: RouterStateSnapshot;
    let mockRouter: { navigate: jest.Mock; url: string };
    let injector: any;

    beforeEach(() => {
        mockAccountService = {
            identity: jest.fn(),
            hasAnyAuthority: jest.fn()
        } as any;

        mockActivatedRouteSnapshot = {} as ActivatedRouteSnapshot;
        mockRouterStateSnapshot = {} as RouterStateSnapshot;
        mockRouter = {
            navigate: jest.fn(),
            url: '/'
        };

        TestBed.configureTestingModule({
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: AccountService, useValue: mockAccountService }
            ]
        });

        injector = TestBed.inject(TestBed);
    });

    it('should allow access when user has both ORGANIC_GROWTH_ROLES and LOCATION_MANAGEMENT_ADD_EDIT_ROLES', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockAccountService.hasAnyAuthority
            .mockReturnValueOnce(true)
            .mockReturnValueOnce(true);

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(true);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(ORGANIC_GROWTH_ROLES);
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(LOCATION_MANAGEMENT_ADD_EDIT_ROLES);
    });

    it('should deny access when user lacks ORGANIC_GROWTH_ROLES', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockAccountService.hasAnyAuthority
            .mockReturnValueOnce(false)
            .mockReturnValueOnce(true);

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(ORGANIC_GROWTH_ROLES);
    });

    it('should deny access when user lacks LOCATION_MANAGEMENT_ADD_EDIT_ROLES', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockAccountService.hasAnyAuthority
            .mockReturnValueOnce(true)
            .mockReturnValueOnce(false);

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(ORGANIC_GROWTH_ROLES);
    });

    it('should deny access when user lacks both roles', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockAccountService.hasAnyAuthority
            .mockReturnValueOnce(false) // ORGANIC_GROWTH_ROLES
            .mockReturnValueOnce(false); // LOCATION_MANAGEMENT_ADD_EDIT_ROLES

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(ORGANIC_GROWTH_ROLES);
    });
    it('should handle identity() promise rejection', async () => {
        mockAccountService.identity.mockRejectedValue(new Error('Identity error'));

        await expect(runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        )).rejects.toThrow('Identity error');

        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).not.toHaveBeenCalled();
    });
    it('should call identity() before checking authorities', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockAccountService.hasAnyAuthority
            .mockReturnValueOnce(true)
            .mockReturnValueOnce(true);

        await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        const identityCallIndex = mockAccountService.identity.mock.invocationCallOrder[0];
        const hasAuthorityCallIndex = mockAccountService.hasAnyAuthority.mock.invocationCallOrder[0];
        expect(identityCallIndex).toBeLessThan(hasAuthorityCallIndex);
    });

    it('should redirect to home when user lacks authority and tries to access restricted page directly', async () => {
        mockAccountService.identity.mockResolvedValue(undefined);
        mockAccountService.hasAnyAuthority
            .mockReturnValueOnce(false)
            .mockReturnValueOnce(false);

        const result = await runInInjectionContext(injector, () =>
            organicGrowthGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );
        expect(result).toBe(false);
        expect(mockRouter.navigate).toHaveBeenCalledWith(['home']);
    });
});
