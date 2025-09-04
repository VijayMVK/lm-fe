import { Injectable } from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class OrganicGrowthPermissionsService {
    accountDetails: Account;

    constructor() {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        if (this.isContributor()) {
            return {
                value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR,
                label: 'Organic Growth Contributor'
            };
        }
        if (this.isGuest()) {
            return {
                value: USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST,
                label: 'Organic Growth Guest'
            };
        }
    }

    mostPermissiveRoleIs(role: string): boolean {
        return this.getMostPermissiveRoleAvailable().value === role;
    }

    isContributor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR);
    }

    isGuest(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST);
    }
}
