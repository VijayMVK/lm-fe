import { APP_INITIALIZER } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AccountService } from "./utils/services/account.service";
import { getAccountDetails } from "./location-management-initializer";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { ApplicationInsightsService } from "./utils/services/application-insights.service";
import { of } from "rxjs";

describe('getAccountDetails', () => {
    let accountService: AccountService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                AccountService,
                ApplicationInsightsService,
                { provide: APP_INITIALIZER, useFactory: getAccountDetails, deps: [AccountService], multi: true }
            ]
        }).compileComponents();

        accountService = TestBed.inject(AccountService);
        jest.spyOn(accountService,'identity').mockReturnValue(Promise.resolve({}));
    });

    it('should call getUserToken on getAccountDetails factory', async () => {
        const sessionStorageSpy: jest.SpyInstance = jest.spyOn(sessionStorage, 'setItem');
        jest.spyOn(accountService, 'getUserToken').mockReturnValue(of({id_token: 'token'}));

        const accountDetailsFunction = getAccountDetails(accountService);
        await accountDetailsFunction.call(accountService);

        expect(sessionStorageSpy).toHaveBeenCalled();
    });
});
