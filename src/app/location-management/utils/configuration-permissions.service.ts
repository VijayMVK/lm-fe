import {Injectable} from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';


@Injectable({
    providedIn: 'root'
})
export class ConfigurationPermissionsService {
    accountDetails: Account;

    constructor() {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        if (this.isLocationSupervisor()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
                label: 'Location Supervisor'
            };
        } else if (this.isConfiguration()) {
            return {
                value: USER_ROLE_TYPES.LM_CONFIGURATION,
                label: 'Location Configuration'
            };
        }
    }

    private isConfiguration(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LM_CONFIGURATION);
    }

    private isLocationSupervisor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
    }
}
