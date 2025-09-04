import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { TransitLocationsAddEditComponent } from '../configuration/transit-locations/transit-locations-add-edit/transit-locations-add-edit.component';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class TransitLocationsEditPageGuard  {
    canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
        return true;
    }

    canDeactivate(
        component: TransitLocationsAddEditComponent,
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
