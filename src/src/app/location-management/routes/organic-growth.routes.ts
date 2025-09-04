import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, ORGANIC_GROWTH_ROLES } from '../utils/constants/user-types.constants';
import { organicGrowthGuard } from '../utils/organic-growth.guard';
import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { OrganicGrowthOverviewComponent } from '../organic-growth/organic-growth-overview.component';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/location-management/utils/constants/location-page-title.constants';

export const ORGANIC_GROWTH_ROUTES = [
    {
        path: 'organic-growth/overview',
        component: OrganicGrowthOverviewComponent,
        data: {
            authorities: [...ORGANIC_GROWTH_ROLES, ...LOCATION_MANAGEMENT_ADD_EDIT_ROLES],
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.ORGANIC_GROWTH,
            state: 14,
            menuItem: 'organic-growth'
        },
        canActivate: [organicGrowthGuard, UserRouteAccessService]
    }
];
