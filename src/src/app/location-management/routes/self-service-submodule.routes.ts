import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { REPORT_ROLES } from '../utils/constants/user-types.constants';
import { DownloadableReportsComponent } from '../self-service-reporting/downloadable-reports/downloadable-reports.component';
import { SelfServiceReportingComponent } from '../self-service-reporting/self-service-reporting.component';
import { ReportingComponent } from '../self-service-reporting/reporting/reporting.component';
import { EmptySelfServicePageGuard } from '../utils/empty-self-service-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';

export const SELF_SERVICE_SUBMODULE_ROUTES = [
    {
        path: 'self-service',
        component: SelfServiceReportingComponent,
        data: {
            authorities: REPORT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SELF_SERVICE,
            state: 10,
            menuItem: 'self-service-reporting'
        },
        canActivate: [UserRouteAccessService],
        children: [
            {
                path: 'reporting',
                component: ReportingComponent,
                canDeactivate: [EmptySelfServicePageGuard]
            },
            {
                path: 'downloadable-reports',
                component: DownloadableReportsComponent,
                canDeactivate: [EmptySelfServicePageGuard]
            }
        ]
    }
];
