import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { REPORT_ROLES } from '../utils/constants/user-types.constants';
import { EmptySelfServicePageGuard } from '../utils/empty-self-service-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';

export const SELF_SERVICE_SUBMODULE_ROUTES = [
    {
        path: 'self-service',
        loadChildren: () => import('../self-service-reporting/self-service-reporting.module').then(m => m.SelfServiceReportingModule),
        data: {
            authorities: REPORT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SELF_SERVICE,
            state: 10,
            menuItem: 'self-service-reporting'
        },
        canActivate: [UserRouteAccessService]
    }
];
