import { Injectable } from '@angular/core';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationLoyaltyPermissionsService {
    accountDetails;

    constructor(private readonly accountService: AccountService) {
        this.initializeAccountDetails();
    }

    initializeAccountDetails() {
        this.accountService.identity().then(account => this.accountDetails = account);
    }

    getMostPermissiveRoleAvailable(): UserOptions {
        if (this.isLoyalty()) {
            return {
                value: USER_ROLE_TYPES.LM_LOYALTY,
                label: 'Location Loyalty Contributor'
            };
        }
    }

    isLoyalty(): boolean {
        const authorities = this.accountDetails?.authorities || [];
        return authorities?.includes(USER_ROLE_TYPES.LM_LOYALTY);
    }
}
