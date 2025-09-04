import { Injectable } from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class SelfServicePermissionsService {
    accountDetails: Account;

    constructor() {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        if (this.isReporting()) {
            return {
                value: USER_ROLE_TYPES.LM_REPORTING,
                label: 'Location Reporting'
            };
        }
    }

    private isReporting(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LM_REPORTING);
    }
}
