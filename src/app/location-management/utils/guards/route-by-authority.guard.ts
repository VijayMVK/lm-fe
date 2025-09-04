import { Router, type CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AccountService } from '../services/account.service';
import { COMPANY_MANAGEMENT_ROLES, LOCATION_MANAGEMENT_ROLES, LOCATION_SIZE_ROLES, PAX_ROLES, CONFIGURATION_ROLES, REPORT_ROLES, LOCATION_LAYOUT_ROLES, LOYALTY_ROLES } from '../constants/user-types.constants';

export const routeByAuthorityGuard: CanActivateFn = (_route, _state) => {
  const router = inject(Router);
  const routeByAuthority = getRouteByAuthority();
  router.navigate(routeByAuthority);
  return true;
};


function getRouteByAuthority(): string[] {
  const accountService = inject(AccountService);

  if (accountService.hasAnyAuthority(COMPANY_MANAGEMENT_ROLES)) {
    return ['/companies/overview'];
  }
  if (accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES)) {
    return ['/locations/overview'];
  }
  if (accountService.hasAnyAuthority(LOCATION_SIZE_ROLES)) {
    return ['/location-size/overview'];
  }
  if (accountService.hasAnyAuthority(PAX_ROLES)) {
    return ['/pax'];
  }
  if (accountService.hasAnyAuthority(CONFIGURATION_ROLES)) {
    return ['/configuration/countries'];
  }
  if (accountService.hasAnyAuthority(REPORT_ROLES)) {
    return ['/self-service/reporting'];
  }
  if (accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES)) {
    return ['/location-layout/overview'];
  }
  if (accountService.hasAnyAuthority(LOYALTY_ROLES)) {
    return ['/loyalty/overview'];
  }
  return ['/unauthorized'];
}

