import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, ORGANIC_GROWTH_ROLES } from '../utils/constants/user-types.constants';

export const organicGrowthGuard: CanActivateFn = (route, state) => {
    const accountService = inject(AccountService);
    const router = inject(Router);

    return accountService.identity().then(() => {
        const hasAuthority =
            accountService.hasAnyAuthority(ORGANIC_GROWTH_ROLES) &&
            accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ADD_EDIT_ROLES);
        if (!hasAuthority && [state?.url, '', '/'].includes(router?.url)) {
            router.navigate(['home']);
        }
        return hasAuthority;
    });
};
