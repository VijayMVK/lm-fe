import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, ORGANIC_GROWTH_ROLES } from '../utils/constants/user-types.constants';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrganicGrowthGuard implements CanActivate {
    constructor(private accountService: AccountService) {}

    canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
        return this.accountService.identity().then(() => {
            const hasAuthority =
                this.accountService.hasAnyAuthority(ORGANIC_GROWTH_ROLES) &&
                this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ADD_EDIT_ROLES);
            return hasAuthority;
        });
    }
}
