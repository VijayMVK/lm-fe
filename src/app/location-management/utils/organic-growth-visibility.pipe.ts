import { Pipe, PipeTransform } from '@angular/core';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { CLOSE_ACTION, REOPEN_ACTION } from './organic-growth-general.constants';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { OrganicGrowthPermissionsService } from 'app/location-management/utils/organic-growth-permissions.service';
import { IHeaderAction, IOrganicGrowthPeriod } from '../models/organic-growth.model';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';

@Pipe({
    name: 'actionVisibility'
})
export class ActionVisibilityPipe implements PipeTransform {
    constructor(
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        private readonly organicGrowthPermissionsService: OrganicGrowthPermissionsService,
        private readonly organicGrowthUtilsService: OrganicGrowthUtilsService) { }

    transform(action: IHeaderAction, period: IOrganicGrowthPeriod): boolean {
        if (this.organicGrowthPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST)) {
            return false;
        }

        switch (action) {
            case CLOSE_ACTION:
                return this.checkCloseByCutOffDate(period);
            case REOPEN_ACTION:
                return this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
            default:
                return false;
        }
    }

    private checkCloseByCutOffDate(period: IOrganicGrowthPeriod): boolean {
        if(this.organicGrowthUtilsService.isAfterCutOffDate(period)) {
            return this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        } else {
            return true;
        }
    }
}
