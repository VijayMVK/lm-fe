import { Injectable } from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class PaxPermissionsService {
    accountDetails: Account;

    constructor() {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        if (this.isPaxSupervisor()) {
            return {
                value: USER_ROLE_TYPES.PAX_SUPERVISOR,
                label: 'Pax Supervisor'
            };
        } else if (this.isPaxContributor()) {
            return {
                value: USER_ROLE_TYPES.PAX_CONTRIBUTOR,
                label: 'PAX Contributor'
            };
        } else if (this.isPaxManager()) {
            return {
                value: USER_ROLE_TYPES.PAX_MANAGER,
                label: 'PAX Manager'
            };
        }
    }

    isPaxSupervisor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.PAX_SUPERVISOR);
    }

    isPaxContributor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.PAX_CONTRIBUTOR);
    }

    isPaxManager(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.PAX_MANAGER);
    }
}
