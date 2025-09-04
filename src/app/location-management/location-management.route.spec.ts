import { Routes } from '@angular/router';
import { locationManagementRoutes } from './location-management.route';
import { LOYALTY_ROLES, ORGANIC_GROWTH_ROLES, LOCATION_MANAGEMENT_ADD_EDIT_ROLES } from './utils/constants/user-types.constants';
import { UserRouteAccessService } from './utils/services/user-route-access-service';
import { LocationLoyaltyGuard } from './utils/location-loyalty.guard';
import { OrganicGrowthGuard } from './utils/organic-growth.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/location-management/utils/constants/location-page-title.constants';
import { UnauthorizedPageComponent } from 'app/unauthorized-page/unauthorized-page.component';
import { routeByAuthorityGuard } from './utils/guards/route-by-authority.guard';

// Mock all route constants
jest.mock('./utils/constants/user-types.constants', () => ({
  LOYALTY_ROLES: ['LOYALTY_USER', 'LOYALTY_ADMIN'],
  ORGANIC_GROWTH_ROLES: ['ORGANIC_GROWTH_USER', 'ORGANIC_GROWTH_ADMIN'],
  LOCATION_MANAGEMENT_ADD_EDIT_ROLES: ['LOCATION_MANAGEMENT_USER', 'LOCATION_MANAGEMENT_ADMIN']
}));

// Mock all route submodules
jest.mock('./routes/company-submodule.routes', () => ({
  COMPANY_SUBMODULE_ROUTES: [
    { path: 'company', component: 'CompanyComponent' }
  ]
}));
jest.mock('./routes/location-size-submodule.routes', () => ({
  LOCATION_SIZE_SUBMODULE_ROUTES: [
    { path: 'location-size', component: 'LocationSizeComponent' }
  ]
}));
jest.mock('./routes/configuration-submodule.routes', () => ({
  CONFIGURATION_SUBMODULE_ROUTES: [
    { path: 'configuration', component: 'ConfigurationComponent' }
  ]
}));
jest.mock('./routes/location-submodule.routes', () => ({
  LOCATION_SUBMODULE_ROUTES: [
    { path: 'location', component: 'LocationComponent' }
  ]
}));
jest.mock('./routes/pax-submodule.routes', () => ({
  PAX_SUBMODULE_ROUTES: [
    { path: 'pax', component: 'PaxComponent' }
  ]
}));
jest.mock('./routes/self-service-submodule.routes', () => ({
  SELF_SERVICE_SUBMODULE_ROUTES: [
    { path: 'self-service', component: 'SelfServiceComponent' }
  ]
}));
jest.mock('./routes/location-layout.routes', () => ({
  LOCATION_LAYOUT_ROUTES: [
    { path: 'location-layout', component: 'LocationLayoutComponent' }
  ]
}));

// Mock guards and services
jest.mock('./utils/location-loyalty.guard', () => ({
  LocationLoyaltyGuard: class MockLocationLoyaltyGuard {}
}));
jest.mock('./utils/organic-growth.guard', () => ({
  OrganicGrowthGuard: class MockOrganicGrowthGuard {}
}));
jest.mock('./utils/services/user-route-access-service', () => ({
  UserRouteAccessService: class MockUserRouteAccessService {}
}));
jest.mock('./utils/guards/route-by-authority.guard', () => ({
  routeByAuthorityGuard: class MockRouteByAuthorityGuard {}
}));

// Mock constants
jest.mock('app/location-management/utils/constants/location-page-title.constants', () => ({
  LOCATION_MANAGEMENT_PAGE_TITLE: {
    ORGANIC_GROWTH: 'Organic Growth',
    LOYALTY: 'Loyalty'
  }
}));

// Mock components
jest.mock('app/unauthorized-page/unauthorized-page.component', () => ({
  UnauthorizedPageComponent: class MockUnauthorizedPageComponent {}
}));

describe('locationManagementRoutes', () => {
  let routes: Routes;

  beforeEach(() => {
    routes = locationManagementRoutes;
  });

  it('should be defined', () => {
    expect(routes).toBeDefined();
  });

  it('should be an array', () => {
    expect(Array.isArray(routes)).toBeTruthy();
  });

  it('should have the correct number of routes', () => {
    // 1 default route + 7 submodule routes + 3 specific routes = 11 total
    expect(routes.length).toBe(11);
  });

  describe('default route', () => {
    let defaultRoute: any;

    beforeEach(() => {
      defaultRoute = routes[0];
    });

    it('should have empty path', () => {
      expect(defaultRoute.path).toBe('');
    });

    it('should have empty children array', () => {
      expect(defaultRoute.children).toEqual([]);
    });

    it('should have routeByAuthorityGuard as canActivate', () => {
      expect(defaultRoute.canActivate).toContain(routeByAuthorityGuard);
    });
  });

  describe('company submodule routes', () => {
    it('should include company submodule routes', () => {
      const companyRoute = routes.find(route => route.path === 'company');
      expect(companyRoute).toBeDefined();
    });
  });

  describe('location submodule routes', () => {
    it('should include location submodule routes', () => {
      const locationRoute = routes.find(route => route.path === 'location');
      expect(locationRoute).toBeDefined();
    });
  });

  describe('location-size submodule routes', () => {
    it('should include location-size submodule routes', () => {
      const locationSizeRoute = routes.find(route => route.path === 'location-size');
      expect(locationSizeRoute).toBeDefined();
    });
  });

  describe('pax submodule routes', () => {
    it('should include pax submodule routes', () => {
      const paxRoute = routes.find(route => route.path === 'pax');
      expect(paxRoute).toBeDefined();
    });
  });

  describe('configuration submodule routes', () => {
    it('should include configuration submodule routes', () => {
      const configurationRoute = routes.find(route => route.path === 'configuration');
      expect(configurationRoute).toBeDefined();
    });
  });

  describe('self-service submodule routes', () => {
    it('should include self-service submodule routes', () => {
      const selfServiceRoute = routes.find(route => route.path === 'self-service');
      expect(selfServiceRoute).toBeDefined();
    });
  });

  describe('location-layout submodule routes', () => {
    it('should include location-layout submodule routes', () => {
      const locationLayoutRoute = routes.find(route => route.path === 'location-layout');
      expect(locationLayoutRoute).toBeDefined();
    });
  });

  describe('organic-growth route', () => {
    let organicGrowthRoute: any;

    beforeEach(() => {
      organicGrowthRoute = routes.find(route => route.path === 'organic-growth/overview');
    });

    it('should be defined', () => {
      expect(organicGrowthRoute).toBeDefined();
    });

    it('should have correct path', () => {
      expect(organicGrowthRoute.path).toBe('organic-growth/overview');
    });

    it('should use loadChildren for lazy loading', () => {
      expect(typeof organicGrowthRoute.loadChildren).toBe('function');
    });

    it('should load OrganicGrowthModule', () => {
      const loadChildrenResult = organicGrowthRoute.loadChildren();
      expect(loadChildrenResult).toBeDefined();
    });

    it('should have correct authorities in data', () => {
      const expectedAuthorities = [...ORGANIC_GROWTH_ROLES, ...LOCATION_MANAGEMENT_ADD_EDIT_ROLES];
      expect(organicGrowthRoute.data.authorities).toEqual(expectedAuthorities);
    });

    it('should have correct pageTitle in data', () => {
      expect(organicGrowthRoute.data.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.ORGANIC_GROWTH);
    });

    it('should have correct state in data', () => {
      expect(organicGrowthRoute.data.state).toBe(14);
    });

    it('should have correct menuItem in data', () => {
      expect(organicGrowthRoute.data.menuItem).toBe('organic-growth');
    });

    it('should have correct guards', () => {
      expect(organicGrowthRoute.canActivate).toContain(OrganicGrowthGuard);
      expect(organicGrowthRoute.canActivate).toContain(UserRouteAccessService);
    });
  });

  describe('loyalty route', () => {
    let loyaltyRoute: any;

    beforeEach(() => {
      loyaltyRoute = routes.find(route => route.path === 'loyalty');
    });

    it('should be defined', () => {
      expect(loyaltyRoute).toBeDefined();
    });

    it('should have correct path', () => {
      expect(loyaltyRoute.path).toBe('loyalty');
    });

    it('should use loadChildren for lazy loading', () => {
      expect(typeof loyaltyRoute.loadChildren).toBe('function');
    });

    it('should load LocationLoyaltyModule', () => {
      const loadChildrenResult = loyaltyRoute.loadChildren();
      expect(loadChildrenResult).toBeDefined();
    });

    it('should have correct authorities in data', () => {
      expect(loyaltyRoute.data.authorities).toEqual(LOYALTY_ROLES);
    });

    it('should have correct pageTitle in data', () => {
      expect(loyaltyRoute.data.pageTitle).toBe(LOCATION_MANAGEMENT_PAGE_TITLE.LOYALTY);
    });

    it('should have correct state in data', () => {
      expect(loyaltyRoute.data.state).toBe(16);
    });

    it('should have correct menuItem in data', () => {
      expect(loyaltyRoute.data.menuItem).toBe('location-loyalty-overview');
    });

    it('should have correct guards', () => {
      expect(loyaltyRoute.canActivate).toContain(LocationLoyaltyGuard);
      expect(loyaltyRoute.canActivate).toContain(UserRouteAccessService);
    });
  });

  describe('unauthorized route', () => {
    let unauthorizedRoute: any;

    beforeEach(() => {
      unauthorizedRoute = routes.find(route => route.path === 'unauthorized');
    });

    it('should be defined', () => {
      expect(unauthorizedRoute).toBeDefined();
    });

    it('should have correct path', () => {
      expect(unauthorizedRoute.path).toBe('unauthorized');
    });

    it('should have UnauthorizedPageComponent as component', () => {
      expect(unauthorizedRoute.component).toBe(UnauthorizedPageComponent);
    });

    it('should have correct data properties', () => {
      expect(unauthorizedRoute.data.hideHeaderAndMenu).toBe(true);
    });

    it('should have UserRouteAccessService as guard', () => {
      expect(unauthorizedRoute.canActivate).toContain(UserRouteAccessService);
    });
  });

  describe('route structure validation', () => {
    it('should have all routes with required properties', () => {
      routes.forEach(route => {
        expect(route).toHaveProperty('path');
        expect(typeof route.path).toBe('string');
      });
    });

    it('should have no duplicate paths', () => {
      const paths = routes.map(route => route.path);
      const uniquePaths = new Set(paths);
      expect(paths.length).toBe(uniquePaths.size);
    });

    it('should have proper route hierarchy', () => {
      const mainRoutes = routes.filter(route => !route.path.includes('/'));
      const subRoutes = routes.filter(route => route.path.includes('/'));
      
      expect(mainRoutes.length).toBeGreaterThan(0);
      expect(subRoutes.length).toBeGreaterThan(0);
    });
  });

  describe('lazy loading validation', () => {
    it('should use loadChildren for feature modules', () => {
      const lazyLoadedRoutes = routes.filter(route => 
        route.path === 'organic-growth/overview' || route.path === 'loyalty'
      );
      
      lazyLoadedRoutes.forEach(route => {
        expect(typeof route.loadChildren).toBe('function');
        expect(route.component).toBeUndefined();
      });
    });

    it('should have component for non-lazy routes', () => {
      const nonLazyRoutes = routes.filter(route => 
        route.path === 'unauthorized' || route.path === ''
      );
      
      nonLazyRoutes.forEach(route => {
        if (route.path === 'unauthorized') {
          expect(route.component).toBeDefined();
        }
      });
    });
  });

  describe('guard validation', () => {
    it('should have proper guard types', () => {
      routes.forEach(route => {
        if (route.canActivate) {
          expect(Array.isArray(route.canActivate)).toBeTruthy();
          route.canActivate.forEach(guard => {
            expect(guard).toBeDefined();
          });
        }
      });
    });
  });

  describe('data validation', () => {
    it('should have proper data structure for protected routes', () => {
      const protectedRoutes = routes.filter(route => 
        route.path === 'organic-growth/overview' || route.path === 'loyalty'
      );
      
      protectedRoutes.forEach(route => {
        expect(route.data).toBeDefined();
        expect(route.data.authorities).toBeDefined();
        expect(route.data.pageTitle).toBeDefined();
        expect(route.data.state).toBeDefined();
        expect(route.data.menuItem).toBeDefined();
      });
    });
  });
});
