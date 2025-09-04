import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { BackOfficeAddEditComponent } from '../configuration/back-office/back-office-add-edit/back-office-add-edit.component';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class BackOfficeEditPageGuard  {
    canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
        return true;
    }

    canDeactivate(
        component: BackOfficeAddEditComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): Promise<boolean> | boolean {
        if (nextState.url === '/login') {
            return true;
        }

        const canLeavePage: Observable<boolean> = component.dialog
            .open(DiscardChangesDialogComponent, {
                width: component.discardDialogWidth,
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
