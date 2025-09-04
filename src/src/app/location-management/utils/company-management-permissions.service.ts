import { Injectable } from '@angular/core';
import { Account } from "./../utils/models/account.model";
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { LocationSizePermissionsService } from './location-size-permissions.service';
import { ICompanyGeneralInfo } from 'app/location-management/models/company-general-info.model';
import { COMPANY_STATUS } from 'app/location-management/utils/company-management-general.constants';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementPermissionsService {
    accountDetails: Account;

    constructor(
        private readonly locationSizePermissionsService: LocationSizePermissionsService
    ) {}

    getMostPermissiveRoleAvailable(): UserOptions {
        this.accountDetails = JSON.parse(sessionStorage.getItem('account'));

        if (this.isCompanySupervisor()) {
            return {
                value: USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR,
                label: 'Company Supervisor'
            };
        } else if (this.isCompanyContributor()) {
            return {
                value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
                label: 'Company Contributor'
            };
        } else if (this.locationSizePermissionsService.isLocationSizeManager()) {
            return {
                value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
                label: 'Location Size Manager'
            };
        }
    }

    private isCompanySupervisor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR);
    }

    private isCompanyContributor(): boolean {
        const authorities = this.accountDetails ? this.accountDetails.authorities : [];
        return authorities?.includes(USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR);
    }

    isLocationSizeManagerOnly(): boolean {
        const mostPermissiveRoleAvailable = this.getMostPermissiveRoleAvailable();
        return mostPermissiveRoleAvailable.value === USER_ROLE_TYPES.LOCATION_SIZE_MANAGER;
    }

    isContributorOnPendingApproval(company: ICompanyGeneralInfo): boolean {
        const pendingApprovals = [COMPANY_STATUS.NEW_PENDING_APPROVAL, COMPANY_STATUS.CHANGE_PENDING_APPROVAL];
        const mostPermissiveRoleAvailable = this.getMostPermissiveRoleAvailable();
        const isContributor = mostPermissiveRoleAvailable.value === USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR;
        return isContributor && pendingApprovals.includes(company?.requestStatus);
    }
}
