import { Routes } from '@angular/router';
import { LOYALTY_ROLES } from './utils/constants/user-types.constants';
import { UserRouteAccessService } from './utils/services/user-route-access-service';

import { COMPANY_SUBMODULE_ROUTES } from './routes/company-submodule.routes';
import { LOCATION_SIZE_SUBMODULE_ROUTES } from './routes/location-size-submodule.routes';
import { CONFIGURATION_SUBMODULE_ROUTES } from './routes/configuration-submodule.routes';
import { LOCATION_SUBMODULE_ROUTES } from './routes/location-submodule.routes';
import { PAX_SUBMODULE_ROUTES } from './routes/pax-submodule.routes';
import { SELF_SERVICE_SUBMODULE_ROUTES } from './routes/self-service-submodule.routes';
import { LOCATION_LAYOUT_ROUTES } from './routes/location-layout.routes';
import { ORGANIC_GROWTH_ROUTES } from './routes/organic-growth.routes';
import { LocationLoyaltyGuard } from './utils/location-loyalty.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/location-management/utils/constants/location-page-title.constants';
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
  ...SELF_SERVICE_SUBMODULE_ROUTES,
  ...LOCATION_LAYOUT_ROUTES,
  ...ORGANIC_GROWTH_ROUTES,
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
