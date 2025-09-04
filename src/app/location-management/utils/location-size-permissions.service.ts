import { Injectable } from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationSizePermissionsService {
    accountDetails: Account;

    constructor() {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
    }

    getMostPermissiveRoleAvailable(): UserOptions {

        if (this.isLocationSizeManager()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            };
        }
    }

    isLocationSizeManager(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_SIZE_MANAGER);
    }
}
