import { Routes } from '@angular/router';
import { UserRouteAccessService } from '../utils/services/user-route-access-service';
import { COMPANY_MANAGEMENT_ADD_EDIT_ROLES, COMPANY_MANAGEMENT_ROLES } from '../utils/constants/user-types.constants';
import { CompanyManagementAddEditComponent } from '../company-management-add-edit/company-management-add-edit.component';
import { CompanyManagementOverviewComponent } from '../company-management-overview/company-management-overview.component';
import { CompanyManagementViewComponent } from '../company-management-view/company-management-view.component';
import { CompanyEditPageGuard } from '../utils/company-edit-page.guard';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from '../utils/constants/location-page-title.constants';
import { CompanyViewPageGuard } from '../utils/company-view-page.guard';

export const COMPANY_SUBMODULE_ROUTES: Routes = [
    {
        path: 'companies/overview',
        component: CompanyManagementOverviewComponent,
        data: {
            authorities: COMPANY_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            state: 1,
            menuItem: 'company-management',
            animation: 'Overview'
        },
        canActivate: [UserRouteAccessService]
    },
    {
        path: 'companies/new',
        component: CompanyManagementAddEditComponent,
        data: {
            authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            state: 2,
            menuItem: 'company-management',
            animation: 'NewPage'
        },
        canActivate: [UserRouteAccessService],
        canDeactivate: [CompanyEditPageGuard]
    },
    {
        path: 'companies/edit/:id',
        component: CompanyManagementAddEditComponent,
        data: {
            authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            state: 3,
            menuItem: 'company-management-add-edit'
        },
        canActivate: [UserRouteAccessService, CompanyEditPageGuard],
        canDeactivate: [CompanyEditPageGuard]
    },
    {
        path: 'companies/view/:id',
        component: CompanyManagementViewComponent,
        data: {
            authorities: COMPANY_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            state: 4,
            menuItem: 'company-management-view'
        },
        canActivate: [UserRouteAccessService, CompanyViewPageGuard]
    }
];
