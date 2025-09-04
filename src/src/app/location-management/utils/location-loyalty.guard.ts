import { Injectable } from '@angular/core';
import { UrlTree } from '@angular/router';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LOYALTY_ROLES } from './constants/user-types.constants';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LocationLoyaltyGuard {
    constructor(private readonly accountService: AccountService) { }
    canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
        return this.accountService.identity().then(() => {
            return this.accountService.hasAnyAuthority(LOYALTY_ROLES);
        });
    }
}