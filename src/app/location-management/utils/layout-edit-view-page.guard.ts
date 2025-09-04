import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { REQUEST_STATUS } from './location-management-general.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';

@Injectable({
    providedIn: 'root'
})
export class LayoutEditViewPageGuard implements CanActivate {
    constructor(private locationManagementAddEditService: LocationManagementAddEditService, private helperService: HelperService) {}

    canActivate(next: ActivatedRouteSnapshot): Observable<boolean> | Promise<boolean> | boolean {
        const id: number = next.params.id;

        return this.locationManagementAddEditService
            .getLocationDetails(id)
            .toPromise()
            .then(resp => {
                const requestStatus: string = resp.requestStatus;
                const allowAccess: boolean = requestStatus === REQUEST_STATUS.SUBMITTED;
                if (!allowAccess) {
                    this.helperService.triggerSnackBar('This location is not available for layout actions.', 5, 'dismissable');
                }
                return allowAccess;
            })
            .catch(() => {
                this.helperService.triggerSnackBar('Location does not exist.', 5, 'dismissable');
                return false;
            });
    }
}
