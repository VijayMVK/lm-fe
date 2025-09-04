import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { CONFIGURATION_ROLES, BRANCH_BACKOFFICE_ROLES } from '../utils/constants/user-types.constants';
import {
  BackOfficeAddEditComponent
} from '../configuration/back-office/back-office-add-edit/back-office-add-edit.component';
import {BackOfficeConfigurationComponent} from '../configuration/back-office/back-office-configuration.component';
import {BranchConfigurationComponent} from '../configuration/branch/branch-configuration.component';
import {CitiesConfigurationComponent} from '../configuration/cities/cities-configuration.component';
import {CountriesAddEditComponent} from '../configuration/countries/countries-add-edit/countries-add-edit.component';
import {CountriesConfigurationComponent} from '../configuration/countries/countries-configuration.component';
import {CountriesViewComponent} from '../configuration/countries/countries-view/countries-view.component';
import {
  OperationsAddEditComponent
} from '../configuration/operations/operations-add-edit/operations-add-edit.component';
import {OperationsConfigurationComponent} from '../configuration/operations/operations-configuration.component';
import {OperationsViewComponent} from '../configuration/operations/operations-view/operations-view.component';
import {
  TransitLocationsAddEditComponent
} from '../configuration/transit-locations/transit-locations-add-edit/transit-locations-add-edit.component';
import {
  TransitLocationsConfigurationComponent
} from '../configuration/transit-locations/transit-locations-configuration.component';
import {
  TransitLocationsViewComponent
} from '../configuration/transit-locations/transit-locations-view/transit-locations-view.component';
import {CountriesEditPageGuard} from '../utils/countries-edit-page.guard';
import {TransitLocationsEditPageGuard} from '../utils/transit-locations-edit-page.guard';
import {BackOfficeViewComponent} from '../configuration/back-office/back-office-view/back-office-view.component';
import {BackOfficeEditPageGuard} from '../utils/back-office-edit-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/location-management/utils/constants/location-page-title.constants';

export const CONFIGURATION_SUBMODULE_ROUTES = [
    {
        path: 'configuration/countries',
        component: CountriesConfigurationComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 11,
            menuItem: 'configuration',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/countries/new',
        component: CountriesAddEditComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 12,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canDeactivate: [CountriesEditPageGuard],
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/countries/edit/:id',
        component: CountriesAddEditComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 13,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canDeactivate: [CountriesEditPageGuard],
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/countries/view/:id',
        component: CountriesViewComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 14,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/cities',
        component: CitiesConfigurationComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 15,
            menuItem: 'configuration'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/transit-locations',
        component: TransitLocationsConfigurationComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 16,
            menuItem: 'configuration',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/transit-locations/new',
        component: TransitLocationsAddEditComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 17,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [TransitLocationsEditPageGuard]
    },
    {
        path: 'configuration/transit-locations/edit/:id',
        component: TransitLocationsAddEditComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 18,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [TransitLocationsEditPageGuard]
    },
    {
        path: 'configuration/transit-locations/view/:id',
        component: TransitLocationsViewComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 19,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/operations',
        component: OperationsConfigurationComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 20,
            menuItem: 'configuration',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/operations/new',
        component: OperationsAddEditComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 21,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [TransitLocationsEditPageGuard]
    },
    {
        path: 'configuration/operations/edit/:id',
        component: OperationsAddEditComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 22,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [TransitLocationsEditPageGuard]
    },
    {
        path: 'configuration/operations/view/:id',
        component: OperationsViewComponent,
        data: {
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 23,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/branch',
        component: BranchConfigurationComponent,
        data: {
            authorities: BRANCH_BACKOFFICE_ROLES,
            shouldHaveEveryAuthority: true,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 24,
            menuItem: 'configuration'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/back-office',
        component: BackOfficeConfigurationComponent,
        data: {
            authorities: BRANCH_BACKOFFICE_ROLES,
            shouldHaveEveryAuthority: true,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 25,
            menuItem: 'configuration',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/back-office/new',
        component: BackOfficeAddEditComponent,
        data: {
            authorities: BRANCH_BACKOFFICE_ROLES,
            shouldHaveEveryAuthority: true,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 26,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canDeactivate: [BackOfficeEditPageGuard],
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/back-office/edit/:id',
        component: BackOfficeAddEditComponent,
        data: {
            authorities: BRANCH_BACKOFFICE_ROLES,
            shouldHaveEveryAuthority: true,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 27,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canDeactivate: [BackOfficeEditPageGuard],
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'configuration/back-office/view/:id',
        component: BackOfficeViewComponent,
        data: {
            authorities: BRANCH_BACKOFFICE_ROLES,
            shouldHaveEveryAuthority: true,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION,
            state: 28,
            menuItem: 'configuration',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService]
    }
];
