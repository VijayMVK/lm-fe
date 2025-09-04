import { TestBed } from '@angular/core/testing';
import { Router, CanActivateFn } from '@angular/router';
import { routeByAuthorityGuard } from './route-by-authority.guard';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ApplicationInsightsService } from '../services/application-insights.service';
import { AccountService } from '../services/account.service';
import { USER_ROLE_TYPES } from '../constants/user-types.constants';

describe('routeByAuthorityGuard', () => {
    let router: Router;
    let accountService: AccountService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                Router,
                ApplicationInsightsService
            ],
            imports: [HttpClientTestingModule]
        });

        router = TestBed.inject(Router);
        accountService = TestBed.inject(AccountService);
    });

    it('should navigate to /companies/overview', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/companies/overview']);
    });

    it('should navigate to /locations/overview', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LOCATION_SUPERVISOR] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/locations/overview']);
    });

    it('should navigate to /location-size/overview', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/companies/overview']);
        // when a user is location size manager, it also has access to companies and location modules, companies being the 1st one available.
    });

    it('should navigate to /pax/overview', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.PAX_CONTRIBUTOR] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/pax']);
    });

    it('should navigate to /configuration/countries', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LM_CONFIGURATION] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/configuration/countries']);
    });

    it('should navigate to /self-service/reporting', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LM_REPORTING] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/self-service/reporting']);
    });

    it('should navigate to /location-layout/overview', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/location-layout/overview']);
    });

    it('should navigate to /loyalty/overview', () => {
        accountService.authenticate({ authorities: [USER_ROLE_TYPES.LM_LOYALTY] });
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/loyalty/overview']);
    });

    it('should navigate to /unauthorized', () => {
        const spy = jest.spyOn(router, 'navigate');
        const guard: CanActivateFn = routeByAuthorityGuard;

        TestBed.runInInjectionContext(() => {
            guard(null!, null!);
        });

        expect(spy).toHaveBeenCalledWith(['/unauthorized']);
    });

});
