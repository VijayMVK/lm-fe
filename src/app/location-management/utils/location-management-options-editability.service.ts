import { Injectable } from '@angular/core';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ILocationDetails } from '../models/location-details.model';
import {
    AVAILABLE_STATUSES_FOR_CLOSED_LOCATION,
    AVAILABLE_STATUSES_FOR_EVENT_SHOP_LOCATION,
    AVAILABLE_STATUSES_FOR_NOT_APPLICABLE_LOCATION,
    AVAILABLE_STATUSES_FOR_OPEN_LOCATION,
    AVAILABLE_STATUSES_FOR_PLANNED_LOCATION,
    AVAILABLE_STATUSES_FOR_SEASONAL_LOCATION,
    AVAILABLE_STATUSES_FOR_TEMPORARY_CLOSED_LOCATION
} from './location-management-dropdown-options-editability.constants';
import { LOCATION_STATUS } from './location-management-form.constants';
import { LocationManagementPermissionsService } from './location-management-permissions.service';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementOptionsEditabilityService {
    constructor(private helperService: HelperService, private locationManagementPermissionsService: LocationManagementPermissionsService) {}

    isOptionDisabled(requestData: ILocationDetails, field: LocationAddEditFormField, option: any): boolean {
        const optionCode = this.helperService.getCode(option);
        if (field.field === 'locationStatus') {
            return this.isLocationStatusOptionDisabled(requestData, optionCode);
        }
        return false;
    }

    isLocationStatusOptionDisabled(requestData: ILocationDetails, option: string): boolean {
        const lastLocationStatus = requestData.lastLocationStatus;

        if (
            !lastLocationStatus ||
            !requestData.alreadyInSubmitStatus ||
            this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR)
        ) {
            return false;
        }

        switch (lastLocationStatus) {
            case LOCATION_STATUS.OPEN:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_OPEN_LOCATION, option);
            case LOCATION_STATUS.CLOSED:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_CLOSED_LOCATION, option);
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_TEMPORARY_CLOSED_LOCATION, option);
            case LOCATION_STATUS.PLANNED:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_PLANNED_LOCATION, option);
            case LOCATION_STATUS.EVENT_SHOP:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_EVENT_SHOP_LOCATION, option);
            case LOCATION_STATUS.SEASONAL:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_SEASONAL_LOCATION, option);
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return !this.isOptionAvailable(AVAILABLE_STATUSES_FOR_NOT_APPLICABLE_LOCATION, option);
        }
    }

    private isOptionAvailable(constant: string[], option: string): boolean {
        return constant.includes(option);
    }
}
