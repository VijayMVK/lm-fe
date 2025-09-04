import { Routes } from '@angular/router';
import { LOYALTY_ROLES, ORGANIC_GROWTH_ROLES, LOCATION_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_LAYOUT_ROLES, LOCATION_LAYOUT_EDIT_ROLES, REPORT_ROLES } from './utils/constants/user-types.constants';
import { UserRouteAccessService } from './utils/services/user-route-access-service';

import { COMPANY_SUBMODULE_ROUTES } from './routes/company-submodule.routes';
import { LOCATION_SIZE_SUBMODULE_ROUTES } from './routes/location-size-submodule.routes';
import { CONFIGURATION_SUBMODULE_ROUTES } from './routes/configuration-submodule.routes';
import { LOCATION_SUBMODULE_ROUTES } from './routes/location-submodule.routes';
import { PAX_SUBMODULE_ROUTES } from './routes/pax-submodule.routes';

import { LocationLoyaltyGuard } from './utils/location-loyalty.guard';
import { OrganicGrowthGuard } from './utils/organic-growth.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from './utils/constants/location-page-title.constants';
import { UnauthorizedPageComponent } from 'app/unauthorized-page/unauthorized-page.component';
import { routeByAuthorityGuard } from './utils/guards/route-by-authority.guard';


export const locationManagementRoutes: Routes = [
  {
    path:'',
    children: [],
    canActivate: [routeByAuthorityGuard]
  },
  ...COMPANY_SUBMODULE_ROUTES,
  ...LOCATION_SUBMODULE_ROUTES,
  ...LOCATION_SIZE_SUBMODULE_ROUTES,
  ...PAX_SUBMODULE_ROUTES,
  ...CONFIGURATION_SUBMODULE_ROUTES,
  {
    path: 'self-service',
    loadChildren: () => import('./self-service-reporting/self-service-reporting.module').then(m => m.SelfServiceReportingModule),
    data: {
      authorities: REPORT_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SELF_SERVICE,
      state: 10,
      menuItem: 'self-service-reporting'
    },
    canActivate: [UserRouteAccessService]
  },
  {
    path: 'location-layout',
    loadChildren: () => import('./location-layout/location-layout.module').then(m => m.LocationLayoutModule),
    data: {
      authorities: [...LOCATION_LAYOUT_ROLES, ...LOCATION_LAYOUT_EDIT_ROLES],
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOCATION_LAYOUT,
      state: 11,
      menuItem: 'location-layout'
    },
    canActivate: [UserRouteAccessService]
  },
  {
    path: 'organic-growth/overview',
    loadChildren: () => import('./organic-growth/organic-growth.module').then(m => m.OrganicGrowthModule),
    data: {
      authorities: [...ORGANIC_GROWTH_ROLES, ...LOCATION_MANAGEMENT_ADD_EDIT_ROLES],
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.ORGANIC_GROWTH,
      state: 14,
      menuItem: 'organic-growth'
    },
    canActivate: [OrganicGrowthGuard, UserRouteAccessService]
  },
  {
    path: 'loyalty',
    data: {
      authorities: LOYALTY_ROLES,
      pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.LOYALTY,
      state: 16,
      menuItem: 'location-loyalty-overview',
    },
    canActivate: [LocationLoyaltyGuard, UserRouteAccessService],
    loadChildren: () =>
      import('./location-loyalty/location-loyalty.module').then(
        (m) => m.LocationLoyaltyModule,
      ),
  },
  {
    path: 'unauthorized',
    component: UnauthorizedPageComponent,
    data: {
      hideHeaderAndMenu: true,
    },
    canActivate: [UserRouteAccessService],
  },
];
