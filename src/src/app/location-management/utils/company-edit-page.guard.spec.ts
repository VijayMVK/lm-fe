import { TestBed } from '@angular/core/testing';
import { CompanyEditPageGuard } from './company-edit-page.guard';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CompanyManagementAddEditService } from '../company-management-add-edit/company-management-add-edit.service';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { RIGHT_PANEL_OPENING_MODS } from './right-panel-opening-mods.constants';
import { COMPANY_CANNOT_EDIT, DATA_VALIDATION } from './company-management-general.constants';
jest.mock('app/location-management/utils/services/helper.service');

describe('CompanyEditPageGuard', () => {
    let guard: CompanyEditPageGuard;
    let companyManagementAddEditService: jest.Mocked<CompanyManagementAddEditService>;
    let companyManagementPermissionsService: jest.Mocked<CompanyManagementPermissionsService>;
    let helperService: jest.Mocked<HelperService>;

    beforeEach(() => {
        companyManagementAddEditService = {
            getCompanyDetails: jest.fn()
        } as unknown as jest.Mocked<CompanyManagementAddEditService>;

        companyManagementPermissionsService = {
            isContributorOnPendingApproval: jest.fn()
        } as unknown as jest.Mocked<CompanyManagementPermissionsService>;

        helperService = {
            triggerSnackBar: jest.fn()
        } as unknown as jest.Mocked<HelperService>;

        TestBed.configureTestingModule({
            providers: [
                CompanyEditPageGuard,
                { provide: CompanyManagementAddEditService, useValue: companyManagementAddEditService },
                { provide: CompanyManagementPermissionsService, useValue: companyManagementPermissionsService },
                { provide: HelperService, useValue: helperService }
            ]
        });

        guard = TestBed.inject(CompanyEditPageGuard);
    });

    it('should allow access if not in edit mode', (done) => {
        const route = { params: { id: 1 }, routeConfig: { path: 'view' } } as unknown as ActivatedRouteSnapshot;
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(of({}));
        guard.canActivate(route).subscribe((result) => {
            expect(result).toBe(true);
            done();
        });
    });

    it('should allow access if contributor is not on pending approval', (done) => {
        const route = { params: { id: 1 }, routeConfig: { path: RIGHT_PANEL_OPENING_MODS.EDIT } } as unknown as ActivatedRouteSnapshot;
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(of({}));
        companyManagementPermissionsService.isContributorOnPendingApproval.mockReturnValue(false);
        guard.canActivate(route).subscribe((result) => {
            expect(result).toBe(true);
            done();
        });
    });

    it('should deny access and show snackbar if contributor is on pending approval', (done) => {
        const route = { params: { id: 1 }, routeConfig: { path: RIGHT_PANEL_OPENING_MODS.EDIT } } as unknown as ActivatedRouteSnapshot;
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(of({}));
        companyManagementPermissionsService.isContributorOnPendingApproval.mockReturnValue(true);
        guard.canActivate(route).subscribe((result) => {
            expect(result).toBe(false);
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(COMPANY_CANNOT_EDIT, 10, 'dismissable');
            done();
        });
    });

    it('should deny access and show snackbar on error', (done) => {
        const route = { params: { id: 1 }, routeConfig: { path: RIGHT_PANEL_OPENING_MODS.EDIT } } as unknown as ActivatedRouteSnapshot;
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(throwError(() => new Error('Some error')));
        guard.canActivate(route).subscribe((result) => {
            expect(result).toBe(false);
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(DATA_VALIDATION, 10, 'dismissable');
            done();
        });
    });
});