import { Injectable } from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationLayoutPermissionsService {
    accountDetails: Account;

    constructor() {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        if (this.isManager()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER,
                label: 'Location Media Manager'
            };
        }
        if (this.isContributor()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR,
                label: 'Location Media Contributor'
            };
        }
        if (this.isGuest()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST,
                label: 'Location Media Guest'
            };
        }
    }

    mostPermissiveRoleIs(role: string): boolean {
        return this.getMostPermissiveRoleAvailable().value === role;
    }

    isGuestAtMost(): boolean {
        return this.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MEDIA_GUEST);
    }

    isContributorAtMost(): boolean {
        return this.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR);
    }

    isManagerAtMost(): boolean {
        return this.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER);
    }

    isManager(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER);
    }

    isContributor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR);
    }

    isGuest(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_MEDIA_GUEST);
    }
}