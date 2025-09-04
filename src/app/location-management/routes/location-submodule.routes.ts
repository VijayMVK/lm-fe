import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_MANAGEMENT_ROLES } from '../utils/constants/user-types.constants';
import { LocationManagementAddEditComponent } from '../location-management-add-edit/location-management-add-edit.component';
import { LocationManagementOverviewComponent } from '../location-management-overview/location-management-overview.component';
import { LocationManagementViewComponent } from '../location-management-view/location-management-view.component';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';
import { LocationViewEditPageGuard } from '../utils/location-view-edit-page.guard';

export const LOCATION_SUBMODULE_ROUTES = [
    {
        path: 'locations/overview',
        component: LocationManagementOverviewComponent,
        data: {
            authorities: LOCATION_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            state: 5,
            menuItem: 'location-management',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'locations/new',
        component: LocationManagementAddEditComponent,
        data: {
            authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            state: 6,
            menuItem: 'location-management',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'locations/edit/:id',
        component: LocationManagementAddEditComponent,
        data: {
            authorities: LOCATION_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            state: 7,
            menuItem: 'location-management-add-edit'
        },
        canActivate: [UserRouteAccessService, LocationViewEditPageGuard]
    },
    {
        path: 'locations/view/:id',
        component: LocationManagementViewComponent,
        data: {
            authorities: LOCATION_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_MANAGEMENT,
            state: 8,
            menuItem: 'location-management-view'
        },
        canActivate: [UserRouteAccessService, LocationViewEditPageGuard]
    }
];
