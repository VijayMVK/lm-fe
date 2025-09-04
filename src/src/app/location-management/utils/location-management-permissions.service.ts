import { Injectable } from '@angular/core';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

import { UserOptions } from './models/user-selection.model';
import { REQUEST_STATUS } from './location-management-general.constants';
import { LocationSizePermissionsService } from './location-size-permissions.service';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementPermissionsService {
    accountDetails;

    constructor(
        private readonly locationSizePermissionsService: LocationSizePermissionsService
    ) {}

    getMostPermissiveRoleAvailable(): UserOptions {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));

        if (this.isLocationSupervisor()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
                label: 'Location Supervisor'
            };
        } else if (this.isLocationManager()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_MANAGER,
                label: 'Location Manager'
            };
        } else if (this.isLocationContributor()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_CONTRIBUTOR,
                label: 'Location Contributor'
            };
        } else if (this.isLocationGuest()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_GUEST,
                label: 'Location Guest'
            };
        } else if (this.locationSizePermissionsService.isLocationSizeManager()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            };
        }
    }

    mostPermissiveRoleIs(role: string): boolean {
        return this.getMostPermissiveRoleAvailable().value === role;
    }

    isEditDisabled(requestStatus: string): boolean {
        return this.isContributorOnNewPendingApproval(requestStatus);
    }

    canAccessLocationModule(): boolean {
        return this.isLocationManager() || this.isLocationContributor();
    }

    private isLocationContributor(): boolean {
        const authorities = this.accountDetails?.authorities ?? [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR);
    }

    private isLocationManager(): boolean {
        const authorities = this.accountDetails?.authorities ?? [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_MANAGER);
    }

    private isLocationSupervisor(): boolean {
        const authorities = this.accountDetails?.authorities ?? [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
    }

    private isLocationGuest(): boolean {
        const authorities = this.accountDetails?.authorities ?? [];
        return authorities?.includes(USER_ROLE_TYPES.LOCATION_GUEST);
    }

    isHavingCompanies(): boolean {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));
        return this.accountDetails?.companies?.length > 0;
    }

    isLocationSizeManagerOnly(): boolean {
        const mostPermissiveRoleAvailable = this.getMostPermissiveRoleAvailable();
        return mostPermissiveRoleAvailable.value === USER_ROLE_TYPES.LOCATION_SIZE_MANAGER;
    }

    isContributorOnNewPendingApproval(requestStatus: string): boolean {
        return (
            this.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR) &&
            (requestStatus === REQUEST_STATUS.NEW_PENDING_APPROVAL || requestStatus === REQUEST_STATUS.CHANGE_PENDING_APPROVAL)
        );
    }
}
