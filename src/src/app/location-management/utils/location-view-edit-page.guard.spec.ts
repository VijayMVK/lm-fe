import { LocationViewEditPageGuard } from './location-view-edit-page.guard';
import { HelperService } from './services/helper.service';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { ActivatedRouteSnapshot } from '@angular/router';
import { throwError } from 'rxjs';
import { SOMETHING_WENT_WRONG_MESSAGE } from './location-management-messages.constants';

describe('LocationViewEditPageGuard - catchError block', () => {
    let guard: LocationViewEditPageGuard;
    let helperService: jest.Mocked<HelperService>;
    let addEditService: jest.Mocked<LocationManagementAddEditService>;
    let permissionsService: jest.Mocked<LocationManagementPermissionsService>;

    beforeEach(() => {
        helperService = {
            triggerSnackBar: jest.fn(),
        } as any;

        addEditService = {
            getLocationDetails: jest.fn(),
        } as any;

        permissionsService = {
            isEditDisabled: jest.fn(),
        } as any;

        guard = new LocationViewEditPageGuard(helperService, permissionsService, addEditService);
    });

    it('should return false and show error message on service failure', (done) => {
        const errorMessage = 'API failed';
        addEditService.getLocationDetails.mockReturnValueOnce(
            throwError(() => ({
                error: { message: errorMessage }
            }))
        );

        const snapshot = {
            params: { id: 123 },
            routeConfig: { path: 'edit' }
        } as unknown as ActivatedRouteSnapshot;

        guard.canActivate(snapshot).subscribe(result => {
            expect(result).toBe(false);
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(errorMessage, 10, 'dismissable');
            done();
        });
    });

    it('should fallback to default error message if error message is missing', (done) => {
        addEditService.getLocationDetails.mockReturnValueOnce(
            throwError(() => ({}))
        );

        const snapshot = {
            params: { id: 123 },
            routeConfig: { path: 'edit' }
        } as unknown as ActivatedRouteSnapshot;

        guard.canActivate(snapshot).subscribe(result => {
            expect(result).toBe(false);
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(SOMETHING_WENT_WRONG_MESSAGE, 10, 'dismissable');
            done();
        });
    });
});
