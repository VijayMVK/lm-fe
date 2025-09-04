import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AccountService } from './account.service';
import { StateStorageService } from './state-storage.service';
import { UserRouteAccessService } from './user-route-access-service';

jest.mock('@angular/core', () => {
  const actual = jest.requireActual('@angular/core');
  return {
    ...actual,
    isDevMode: jest.fn(() => true),
  };
});

describe('UserRouteAccessService (Jest)', () => {
  let service: UserRouteAccessService;
  let accountService: { identity: jest.Mock; hasAnyAuthority: jest.Mock; hasEveryAuthority: jest.Mock };
  let router: { navigate: jest.Mock };
  let stateStorageService: { storeUrl: jest.Mock };

  beforeEach(() => {
    accountService = {
      identity: jest.fn(),
      hasAnyAuthority: jest.fn(),
      hasEveryAuthority: jest.fn()
    };

    router = {
      navigate: jest.fn()
    };

    stateStorageService = {
      storeUrl: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        UserRouteAccessService,
        { provide: Router, useValue: router },
        { provide: AccountService, useValue: accountService },
        { provide: StateStorageService, useValue: stateStorageService }
      ]
    });

    service = TestBed.inject(UserRouteAccessService);
  });

  it('should allow access if account exists and no authorities are required', async () => {
    accountService.identity.mockResolvedValue({ username: 'test' });

    const result = await service.checkLogin([], false, '/url');
    expect(result).toBe(true);
  });

  it('should allow access if user has any authority', async () => {
    accountService.identity.mockResolvedValue({ username: 'test' });
    accountService.hasAnyAuthority.mockReturnValue(true);

    const result = await service.checkLogin(['USER'], false, '/url');
    expect(accountService.hasAnyAuthority).toHaveBeenCalledWith(['USER']);
    expect(result).toBe(true);
  });

  it('should allow access if user has every authority', async () => {
    accountService.identity.mockResolvedValue({ username: 'test' });
    accountService.hasEveryAuthority.mockReturnValue(true);

    const result = await service.checkLogin(['ADMIN'], true, '/url');
    expect(accountService.hasEveryAuthority).toHaveBeenCalledWith(['ADMIN']);
    expect(result).toBe(true);
  });

  it('should deny access and log error if user lacks required authorities', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    accountService.identity.mockResolvedValue({ username: 'test' });
    accountService.hasAnyAuthority.mockReturnValue(false);

    const result = await service.checkLogin(['USER'], false, '/url');
    expect(consoleSpy).toHaveBeenCalled();
    expect(result).toBe(false);
    consoleSpy.mockRestore();
  });

  it('should redirect to login if not authenticated', async () => {
    accountService.identity.mockResolvedValue(null);

    const result = await service.checkLogin(['USER'], false, '/some-url');
    expect(stateStorageService.storeUrl).toHaveBeenCalledWith('/some-url');
    expect(router.navigate).toHaveBeenCalledWith(['login']);
    expect(result).toBe(false);
  });

  it('canActivate() should call checkLogin with route data', () => {
    const checkLoginSpy = jest.spyOn(service, 'checkLogin').mockResolvedValue(true);
    const route = {
      data: {
        authorities: ['ADMIN'],
        shouldHaveEveryAuthority: true
      }
    } as any;
    const state = { url: '/admin' } as any;

    const result = service.canActivate(route, state);
    expect(checkLoginSpy).toHaveBeenCalledWith(['ADMIN'], true, '/admin');
    return expect(result).resolves.toBe(true);
  });
});
