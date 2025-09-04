import { Injectable } from '@angular/core';
import { ILocationDetails } from '../models/location-details.model';
import { REQUEST_STATUS } from './location-management-general.constants';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import {
    REQUEST_STATUSES_APPROVE_VISIBLE,
    REQUEST_STATUSES_OTHER_ACTIONS_VISIBLE,
    REQUEST_STATUSES_SAVE_VISIBLE,
    REQUEST_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE
} from './location-management-actions.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementActionsService {
    constructor(private locationManagementPermissionsService: LocationManagementPermissionsService) {}

    isSaveVisible(requestData: ILocationDetails): boolean {
        return this.isRequestStatusEmpty(requestData) || REQUEST_STATUSES_SAVE_VISIBLE.includes(requestData.requestStatus);
    }

    isSubmitForApprovalVisible(requestData: ILocationDetails): boolean {
        const isContributorAtMost = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR);
        return (
            (this.isRequestStatusEmpty(requestData) || REQUEST_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE.includes(requestData.requestStatus)) &&
            isContributorAtMost
        );
    }

    isApproveVisible(requestData: ILocationDetails): boolean {
        const isManagerAtMost = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_MANAGER);
        const isSupervisorAtMost = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        return (
            (this.isRequestStatusEmpty(requestData) || REQUEST_STATUSES_APPROVE_VISIBLE.includes(requestData.requestStatus)) &&
            (isManagerAtMost || isSupervisorAtMost)
        );
    }

    isOtherActionsVisible(requestData: ILocationDetails): boolean {
        return REQUEST_STATUSES_OTHER_ACTIONS_VISIBLE.includes(requestData.requestStatus);
    }

    shouldLeavePageAfterSave(requestData: ILocationDetails): boolean {
        return (
            requestData.requestStatus === REQUEST_STATUS.SUBMITTED ||
            this.locationManagementPermissionsService.isContributorOnNewPendingApproval(requestData.requestStatus)
        );
    }

    isRequestStatusEmpty(requestData: ILocationDetails): boolean {
        return !requestData.requestStatus;
    }
}
