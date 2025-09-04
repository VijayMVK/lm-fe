import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AccountService } from './account.service';
import { LoggedInUserForbiddenService } from './user-route-access-service';

describe('LoggedInUserForbiddenService (Jest)', () => {
  let service: LoggedInUserForbiddenService;
  let router: { navigate: jest.Mock };
  let accountService: { identity: jest.Mock };

  beforeEach(() => {
    router = { navigate: jest.fn() };
    accountService = { identity: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        LoggedInUserForbiddenService,
        { provide: Router, useValue: router },
        { provide: AccountService, useValue: accountService }
      ]
    });

    service = TestBed.inject(LoggedInUserForbiddenService);
  });

  it('should redirect to home if user is logged in', async () => {
    accountService.identity.mockResolvedValue({ username: 'test' });

    const result = await service.canActivate();
    expect(router.navigate).toHaveBeenCalledWith(['home']);
    expect(result).toBe(false);
  });

  it('should allow access if user is not logged in', async () => {
    accountService.identity.mockResolvedValue(null);

    const result = await service.canActivate();
    expect(result).toBe(true);
  });
});
