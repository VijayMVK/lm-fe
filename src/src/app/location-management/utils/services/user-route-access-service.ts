import { Injectable, isDevMode } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { StateStorageService } from './state-storage.service';
import { AccountService } from './account.service';

@Injectable({ providedIn: 'root' })
export class UserRouteAccessService  {
    constructor(private readonly router: Router, private readonly accountService: AccountService, private readonly stateStorageService: StateStorageService) {}

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Promise<boolean> {
        const authorities = route.data['authorities'];
        const shouldHaveEveryAuthority = route.data['shouldHaveEveryAuthority'];
        // We need to call the checkLogin / and so the accountService.identity() function, to ensure,
        // that the client has a principal too, if they already logged in by the server.
        // This could happen on a page refresh.
        return this.checkLogin(authorities, shouldHaveEveryAuthority, state.url);
    }

    checkLogin(authorities: string[], shouldHaveEveryAuthority: boolean, url: string): Promise<boolean> {
        return this.accountService.identity().then(account => {
            if (account) {
                if (!authorities || authorities.length === 0) {
                    return true;
                }

                const hasAuthority = shouldHaveEveryAuthority
                    ? this.accountService.hasEveryAuthority(authorities)
                    : this.accountService.hasAnyAuthority(authorities);

                if (hasAuthority) {
                    return true;
                }
                if (isDevMode()) {
                    console.error(`User has not ${shouldHaveEveryAuthority ? 'all the' : 'any of'} required authorities: `, authorities);
                }
                if (!hasAuthority && [url, '', '/'].includes(this.router?.url)) {
                    this.router.navigate(['home']);
                }
                return false;
            }

            this.stateStorageService.storeUrl(url);
            this.router.navigate(['login']);
            return false;
        });
    }
}

@Injectable({ providedIn: 'root' })
export class LoggedInUserForbiddenService  {
    constructor(private readonly router: Router, private readonly accountService: AccountService) {}

    canActivate() {
        return this.accountService.identity().then(account => {
            if (account) {
                this.router.navigate(['home']);
                return false;
            }
            return true;
        });
    }
}
