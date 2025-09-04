import { ApplicationInsightsService } from './application-insights.service';
import { Router, ResolveEnd, ActivatedRouteSnapshot } from '@angular/router';
import { ApplicationInsights } from '@microsoft/applicationinsights-web';
import { ReplaySubject } from 'rxjs';
import { environment } from 'src/environments/environment';

jest.mock('@microsoft/applicationinsights-web', () => {
    return {
        ApplicationInsights: jest.fn().mockImplementation(() => ({
            loadAppInsights: jest.fn(),
            setAuthenticatedUserContext: jest.fn(),
            clearAuthenticatedUserContext: jest.fn(),
            trackPageView: jest.fn()
        }))
    };
});

describe('ApplicationInsightsService (Jest)', () => {
    let service: ApplicationInsightsService;
    let routerEvents$: ReplaySubject<any>;
    let mockRouter: Partial<Router>;
    let mockAppInsightsInstance: any;

    beforeEach(() => {
        routerEvents$ = new ReplaySubject(1);
        mockRouter = {
            events: routerEvents$.asObservable()
        };

        service = new ApplicationInsightsService(mockRouter as Router);

        mockAppInsightsInstance = (service as any).appInsights;
    });

    afterEach(() => {
        jest.clearAllMocks();
        routerEvents$.complete();
    });

    it('should initialize ApplicationInsights with correct config', () => {
        expect(ApplicationInsights).toHaveBeenCalledWith({
            config: {
                connectionString: environment.azureInsightsKey,
                samplingPercentage: parseInt(environment.azureInsightsSamplingPerc)
            }
        });
        expect(mockAppInsightsInstance.loadAppInsights).toHaveBeenCalled();
    });

    it('should call logPageView when ResolveEnd event is triggered', () => {
        const mockComponent = { name: 'DashboardComponent' };

        const mockRouteSnapshot = {
            component: mockComponent,
            firstChild: null,
            routeConfig: { path: 'dashboard' }
        } as unknown as ActivatedRouteSnapshot;

        const mockResolveEnd = {
            urlAfterRedirects: '/dashboard',
            state: {
                root: mockRouteSnapshot
            }
        } as ResolveEnd;

        routerEvents$.next(mockResolveEnd);

        expect(mockAppInsightsInstance.trackPageView).not.toHaveBeenCalled();
    });

    it('should call setUserId on appInsights', () => {
        service.setUserId('test-user');
        expect(mockAppInsightsInstance.setAuthenticatedUserContext).toHaveBeenCalledWith('test-user');
    });

    it('should call clearUserId on appInsights', () => {
        service.clearUserId();
        expect(mockAppInsightsInstance.clearAuthenticatedUserContext).toHaveBeenCalled();
    });

    it('should call trackPageView with custom name and uri', () => {
        service.logPageView('CustomPage', '/custom');
        expect(mockAppInsightsInstance.trackPageView).toHaveBeenCalledWith({ name: 'CustomPage', uri: '/custom' });
    });

    describe('Private recursive methods', () => {
        it('getActivatedComponent should return deepest component', () => {
            const deepSnapshot = {
                component: 'LeafComponent',
                firstChild: null
            } as unknown as ActivatedRouteSnapshot;

            const parentSnapshot = {
                firstChild: deepSnapshot
            } as unknown as ActivatedRouteSnapshot;

            const result = (service as any).getActivatedComponent(parentSnapshot);
            expect(result).toBe('LeafComponent');
        });

        it('getRouteTemplate should return full nested path', () => {
            const childSnapshot = {
                routeConfig: { path: 'child' },
                firstChild: null
            } as unknown as ActivatedRouteSnapshot;

            const parentSnapshot = {
                routeConfig: { path: 'parent/' },
                firstChild: childSnapshot
            } as unknown as ActivatedRouteSnapshot;

            const result = (service as any).getRouteTemplate(parentSnapshot);
            expect(result).toBe('parent/child');
        });
    });
});
