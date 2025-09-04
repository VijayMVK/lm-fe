import {HttpClientTestingModule, HttpTestingController} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {environment} from 'src/environments/environment';
import {AccountService} from './account.service';
import {SessionStorageService} from 'ngx-webstorage';
import {ApplicationInsightsService} from '../../utils/services/application-insights.service';
import {MockApplicationInsightsService} from '../test/mock-application-insights.service';
import {Account} from '../models/account.model';

describe('AccountService', () => {
    let service: AccountService;
    let httpMock: HttpTestingController;
    let applicationInsightsService: MockApplicationInsightsService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                SessionStorageService,
                { provide: ApplicationInsightsService, useClass: MockApplicationInsightsService }
            ]
        });

        service = TestBed.inject(AccountService);
        httpMock = TestBed.inject(HttpTestingController);
        applicationInsightsService = TestBed.inject(ApplicationInsightsService) as MockApplicationInsightsService;
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('fetch', () => {
        it('should make HTTP GET request to account endpoint', () => {
            service.fetch().subscribe();

            const req = httpMock.expectOne({ method: 'GET' });
            const resourceUrl = environment.serverApiUrl + 'api/sm/account';

            expect(req.request.url).toEqual(resourceUrl);
            req.flush({});
        });
    });

    describe('authenticate', () => {
        it('should set user identity and authentication state when identity is provided', () => {
            const mockAccount = new Account();
            mockAccount.login = 'testuser';
            mockAccount.authorities = ['ROLE_USER'];

            jest.spyOn(service['authenticationState'], 'next');

            service.authenticate(mockAccount);

            expect(service['userIdentity']).toEqual(mockAccount);
            expect(service['authenticated']).toBe(true);
            expect(service['authenticationState'].next).toHaveBeenCalledWith(mockAccount);
        });

        it('should set authentication to false when identity is null', () => {
            jest.spyOn(service['authenticationState'], 'next');

            service.authenticate(null);

            expect(service['userIdentity']).toBeNull();
            expect(service['authenticated']).toBe(false);
            expect(service['authenticationState'].next).toHaveBeenCalledWith(null);
        });
    });

    describe('hasAnyAuthority', () => {
        it('should return false when user is not authenticated', () => {
            service['authenticated'] = false;

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity is null', () => {
            service['authenticated'] = true;
            service['userIdentity'] = null;

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity has no authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [] };

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity authorities is undefined', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: undefined };

            const result = service.hasAnyAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return true when user has any of the required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER', 'ROLE_ADMIN'] };

            const result = service.hasAnyAuthority(['ROLE_ADMIN', 'ROLE_MANAGER']);

            expect(result).toBe(true);
        });

        it('should return false when user has none of the required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER'] };

            const result = service.hasAnyAuthority(['ROLE_ADMIN', 'ROLE_MANAGER']);

            expect(result).toBe(false);
        });
    });

    describe('hasEveryAuthority', () => {
        it('should return false when user is not authenticated', () => {
            service['authenticated'] = false;

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity is null', () => {
            service['authenticated'] = true;
            service['userIdentity'] = null;

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity has no authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: [] };

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return false when userIdentity authorities is undefined', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: undefined };

            const result = service.hasEveryAuthority(['ROLE_USER']);

            expect(result).toBe(false);
        });

        it('should return true when user has all required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER', 'ROLE_ADMIN'] };

            const result = service.hasEveryAuthority(['ROLE_USER', 'ROLE_ADMIN']);

            expect(result).toBe(true);
        });

        it('should return false when user has some but not all required authorities', () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER'] };

            const result = service.hasEveryAuthority(['ROLE_USER', 'ROLE_ADMIN']);

            expect(result).toBe(false);
        });
    });

    describe('hasAuthority', () => {
        it('should return false when user is not authenticated', async () => {
            service['authenticated'] = false;

            const result = await service.hasAuthority('ROLE_USER');

            expect(result).toBe(false);
        });

        it('should return true when user has the authority', async () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER', 'ROLE_ADMIN'] };

            const result = await service.hasAuthority('ROLE_ADMIN');

            expect(result).toBe(true);
        });

        it('should return false when user does not have the authority', async () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: ['ROLE_USER'] };

            const result = await service.hasAuthority('ROLE_ADMIN');

            expect(result).toBe(false);
        });

        it('should return false when user authorities is undefined', async () => {
            service['authenticated'] = true;
            service['userIdentity'] = { authorities: undefined };

            const result = await service.hasAuthority('ROLE_ADMIN');

            expect(result).toBe(undefined);
        });
    });

    describe('identity', () => {
        it('should return cached user identity when available and force is false', async () => {
            const mockAccount = new Account();
            mockAccount.login = 'testuser';
            service['userIdentity'] = mockAccount;
            service['authenticated'] = true;

            const result = await service.identity();

            expect(result).toEqual(mockAccount);
        });

        it('should fetch user identity from server when not cached', async () => {
            const mockAccount = new Account();
            mockAccount.login = 'testuser';
            mockAccount.authorities = ['ROLE_USER'];

            jest.spyOn(applicationInsightsService, 'setUserId');
            jest.spyOn(service['authenticationState'], 'next');

            const identityPromise = service.identity();

            const req = httpMock.expectOne({ method: 'GET' });
            req.flush(mockAccount);

            const result = await identityPromise;

            expect(result).toEqual(mockAccount);
            expect(service['authenticated']).toBe(true);
            expect(applicationInsightsService.setUserId).toHaveBeenCalledWith('testuser');
            expect(service['authenticationState'].next).toHaveBeenCalledWith(mockAccount);
        });

        it('should handle null response from server', async () => {
            jest.spyOn(applicationInsightsService, 'clearUserId');
            jest.spyOn(service['authenticationState'], 'next');

            const identityPromise = service.identity();

            const req = httpMock.expectOne({ method: 'GET' });
            req.flush(null);

            const result = await identityPromise;

            expect(result).toBeNull();
            expect(service['authenticated']).toBe(false);
            expect(applicationInsightsService.clearUserId).toHaveBeenCalled();
            expect(service['authenticationState'].next).toHaveBeenCalledWith(null);
        });

        it('should handle error response from server', async () => {
            jest.spyOn(applicationInsightsService, 'clearUserId');
            jest.spyOn(service['authenticationState'], 'next');

            const identityPromise = service.identity();

            const req = httpMock.expectOne({ method: 'GET' });
            req.error(new ProgressEvent('Network error'), { status: 500, statusText: 'Internal Server Error' });

            const result = await identityPromise;

            expect(result).toBeNull();
            expect(service['authenticated']).toBe(false);
            expect(applicationInsightsService.clearUserId).toHaveBeenCalled();
            expect(service['authenticationState'].next).toHaveBeenCalledWith(null);
        });
    });

    describe('isAuthenticated', () => {
        it('should return true when user is authenticated', () => {
            service['authenticated'] = true;

            const result = service.isAuthenticated();

            expect(result).toBe(true);
        });

        it('should return false when user is not authenticated', () => {
            service['authenticated'] = false;

            const result = service.isAuthenticated();

            expect(result).toBe(false);
        });
    });

    describe('getAuthenticationState', () => {
        it('should return observable of authentication state', () => {
            const mockAccount = new Account();
            mockAccount.login = 'testuser';

            const observable = service.getAuthenticationState();

            expect(observable).toBeDefined();

            let emittedValue: any = null;
            observable.subscribe(value => {
                emittedValue = value;
            });

            service.authenticate(mockAccount);

            expect(emittedValue).toEqual(mockAccount);
        });
    });
});
