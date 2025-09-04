import { Pipe, PipeTransform } from '@angular/core';
import { IOrganicGrowthGeneralInfo } from '../models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_STATUSES } from '../utils/organic-growth-general.constants';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { LocationManagementPermissionsService } from '../utils/location-management-permissions.service';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from './organic-growth-permissions.service';

@Pipe({ name: 'OGEditable' })
export class OGEditablePipe implements PipeTransform {
    constructor(
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        private readonly organicGrowthPermissionsService: OrganicGrowthPermissionsService,
        private readonly organicGrowthUtilsService: OrganicGrowthUtilsService) {}

    transform(organicGrowth: IOrganicGrowthGeneralInfo): boolean {
        if (!organicGrowth?.isIncluded) {
            return false;
        }
        if (this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR)) {
            return true;
        }
        if (this.organicGrowthPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST)) {
            return false;
        }
        if (organicGrowth.ogStatus === ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE) {
            return false;
        }
        if (!organicGrowth.period) {
            return false;
        }
        if (this.organicGrowthUtilsService.isAfterCutOffDate(organicGrowth.period)) {
            return  false;
        } else {
            return true;
        }
    }
}
