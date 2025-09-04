import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { RIGHT_PANEL_OPENING_MODS } from './right-panel-opening-mods.constants';
import { SOMETHING_WENT_WRONG_MESSAGE } from './location-management-messages.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationViewEditPageGuard {
    constructor(
        private readonly helperService: HelperService,
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        private readonly locationManagementAddEditService: LocationManagementAddEditService
    ) { }

    canActivate(next: ActivatedRouteSnapshot): Observable<boolean> {
        const id: number = next.params.id;
        const isEdit: boolean = next?.routeConfig?.path?.includes(RIGHT_PANEL_OPENING_MODS?.EDIT);

        const allowAccessObservable: Observable<boolean> = this.locationManagementAddEditService.getLocationDetails(id).pipe(
            map(resp => {
                const requestStatus: string = resp.requestStatus;
                const allowAccess: boolean = !this.locationManagementPermissionsService.isEditDisabled(requestStatus);
                return !isEdit || allowAccess;
            }), catchError(error => {
                this.helperService.triggerSnackBar(error?.error?.message ?? SOMETHING_WENT_WRONG_MESSAGE, 10, 'dismissable');
                return of(false);
            })
        );
        return allowAccessObservable;
    }
}
