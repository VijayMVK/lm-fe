import { EmptySelfServicePageGuard } from './empty-self-service-page.guard';
import { ReportingComponent } from '../self-service-reporting/reporting/reporting.component';
import { DownloadableReportsComponent } from '../self-service-reporting/downloadable-reports/downloadable-reports.component';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('EmptySelfServicePageGuard', () => {
    let guard: EmptySelfServicePageGuard;

    beforeEach(() => {
        guard = new EmptySelfServicePageGuard();
    });

    const dummyRoute = {} as ActivatedRouteSnapshot;
    const dummyState = {} as RouterStateSnapshot;

    it('should return false when nextState.url is /self-service', () => {
        const nextState = { url: '/self-service' } as RouterStateSnapshot;
        const component = {} as ReportingComponent;

        const result = guard.canDeactivate(component, dummyRoute, dummyState, nextState);
        expect(result).toBe(false);
    });

    it('should return true when nextState.url is not /location-management/self-service', () => {
        const nextState = { url: '/some-other-url' } as RouterStateSnapshot;
        const component = {} as DownloadableReportsComponent;

        const result = guard.canDeactivate(component, dummyRoute, dummyState, nextState);
        expect(result).toBe(true);
    });

    it('should return true when nextState is undefined', () => {
        const component = {} as ReportingComponent;
        const result = guard.canDeactivate(component, dummyRoute, dummyState);
        expect(result).toBe(true);
    });
});
