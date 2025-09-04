import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { PAX_ROLES } from '../utils/constants/user-types.constants';
import { PaxConfigurationComponent } from '../pax-management/pax-configuration/pax-configuration.component';
import { PaxManagementComponent } from '../pax-management/pax-management.component';
import { PaxOverviewComponent } from '../pax-management/pax-overview/pax-overview.component';
import { EmptyPaxPageGuard } from '../utils/empty-pax-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';

export const PAX_SUBMODULE_ROUTES = [
    {
        path: 'pax',
        component: PaxManagementComponent,
        data: {
            authorities: PAX_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.PAX,
            state: 10,
            menuItem: 'pax-overview'
        },
        canActivate: [UserRouteAccessService],
        children: [
            {
                path: 'overview',
                component: PaxOverviewComponent,
                canDeactivate: [EmptyPaxPageGuard]
            },
            {
                path: 'configuration',
                component: PaxConfigurationComponent,
                canDeactivate: [EmptyPaxPageGuard]
            }
        ]
    }
];
