import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { CompanyManagementAddEditComponent } from '../company-management-add-edit/company-management-add-edit.component';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';
import { RIGHT_PANEL_OPENING_MODS } from './right-panel-opening-mods.constants';
import { CompanyManagementAddEditService } from '../company-management-add-edit/company-management-add-edit.service';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { COMPANY_CANNOT_EDIT, DATA_VALIDATION } from './company-management-general.constants';

@Injectable({
    providedIn: 'root'
})
export class CompanyEditPageGuard {
    constructor(
        private readonly helperService: HelperService,
        private readonly companyManagementAddEditService: CompanyManagementAddEditService,
        private readonly companyManagementPermissionsService: CompanyManagementPermissionsService
    ) { }

    canActivate(next: ActivatedRouteSnapshot): Observable<boolean> {
        const id: number = next.params.id;
        const isEdit = next?.routeConfig?.path?.includes(RIGHT_PANEL_OPENING_MODS?.EDIT);

        const allowAccessObservable: Observable<boolean> = this.companyManagementAddEditService.getCompanyDetails(id).pipe(
            map(company => {
                const isContributorOnPendingApproval: boolean = !this.companyManagementPermissionsService.isContributorOnPendingApproval(company);
                const allowAccess: boolean = !isEdit || isContributorOnPendingApproval;
                if (!allowAccess) {
                    this.helperService.triggerSnackBar(COMPANY_CANNOT_EDIT, 10, 'dismissable');
                }
                return allowAccess;
            }), catchError(error => {
                if (error?.message) {
                    this.helperService.triggerSnackBar(DATA_VALIDATION, 10, 'dismissable');
                }
                return of(false);
            })
        );
        return allowAccessObservable;
    }
    canDeactivate(
        component: CompanyManagementAddEditComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): Promise<boolean> | boolean {
        if (!!component.leavePageAutomatically || nextState.url === '/login') {
            return true;
        }

        const canLeavePage: Observable<boolean> = component.dialog
            .open(DiscardChangesDialogComponent, {
                width: component.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed();

        return new Promise(resolve => {
            canLeavePage.pipe().subscribe((confirmLeavingPage: boolean) => {
                resolve(confirmLeavingPage);
            });
        });
    }
}
