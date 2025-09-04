import { Pipe, PipeTransform } from '@angular/core';
import { IOrganicGrowthGeneralInfo } from '../models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_STATUSES } from './organic-growth-general.constants';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { CURRENT_MONTH_CLOSED_TOOLTIP, EDIT_DISABLED_GENERAL_TOOLTIP, EDIT_TOOLTIP, OG_EXCLUDED } from '../utils/organic-growth-messages.constants';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from './organic-growth-permissions.service';

@Pipe({ name: 'organicGrowthTooltip' })
export class OrganicGrowthTooltipPipe implements PipeTransform {
  constructor(
      private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
      private readonly organicGrowthPermissionsService: OrganicGrowthPermissionsService,
      private readonly organicGrowthUtilsService: OrganicGrowthUtilsService) { }

  transform(organicGrowth: IOrganicGrowthGeneralInfo): string {
    if (!organicGrowth?.isIncluded) {
      return OG_EXCLUDED;
    }
    if (this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR)) {
      return EDIT_TOOLTIP;
    }
    if (this.organicGrowthPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST)) {
      return EDIT_DISABLED_GENERAL_TOOLTIP;
    }
    if (organicGrowth.ogStatus === ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE) {
      return CURRENT_MONTH_CLOSED_TOOLTIP;
    }
    if (!organicGrowth.period) {
      return EDIT_DISABLED_GENERAL_TOOLTIP;
    }
    if (this.organicGrowthUtilsService.isAfterCutOffDate(organicGrowth.period)) {
      return EDIT_DISABLED_GENERAL_TOOLTIP;
    }

    return EDIT_TOOLTIP;
  }
}
