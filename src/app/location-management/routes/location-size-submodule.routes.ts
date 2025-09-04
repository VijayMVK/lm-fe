import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { LOCATION_SIZE_ROLES } from '../utils/constants/user-types.constants';
import { LocationSizeOverviewComponent } from '../location-size-overview/location-size-overview.component';
import { LocationSizeOverviewPageGuard } from '../utils/location-size-overview-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';

export const LOCATION_SIZE_SUBMODULE_ROUTES = [
    {
        path: 'location-size/overview',
        component: LocationSizeOverviewComponent,
        data: {
            authorities: LOCATION_SIZE_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_SIZE,
            state: 9,
            menuItem: 'location-size-overview'
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [LocationSizeOverviewPageGuard]
    }
];
