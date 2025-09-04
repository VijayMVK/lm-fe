import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { LOCATION_LAYOUT_ROLES, LOCATION_LAYOUT_EDIT_ROLES } from '../utils/constants/user-types.constants';
import { LocationLayoutOverviewComponent } from '../location-layout-management/location-layout-overview/location-layout-overview.component';
import { LocationLayoutEditViewComponent } from '../location-layout-management/location-layout-edit-view/location-layout-edit-view.component';
import { LayoutEditViewPageGuard } from '../utils/layout-edit-view-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';

export const LOCATION_LAYOUT_ROUTES = [
    {
        path: 'location-layout/overview',
        component: LocationLayoutOverviewComponent,
        data: {
            authorities: LOCATION_LAYOUT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            state: 11,
            menuItem: 'location-layout'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'location-layout/edit/:id',
        component: LocationLayoutEditViewComponent,
        data: {
            authorities: LOCATION_LAYOUT_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            state: 12,
            menuItem: 'location-layout'
        },
        canActivate: [UserRouteAccessService, LayoutEditViewPageGuard]
    },
    {
        path: 'location-layout/view/:id',
        component: LocationLayoutEditViewComponent,
        data: {
            authorities: LOCATION_LAYOUT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
            state: 13,
            menuItem: 'location-layout'
        },
        canActivate: [UserRouteAccessService, LayoutEditViewPageGuard]
    }
];