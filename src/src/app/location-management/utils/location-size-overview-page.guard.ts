import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';
import { LocationSizeOverviewComponent } from '../location-size-overview/location-size-overview.component';
import { RIGHT_PANEL_OPENING_MODS } from './right-panel-opening-mods.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeOverviewPageGuard  {
    canDeactivate(
        component: LocationSizeOverviewComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): Promise<boolean> | boolean {
        if (
            !component.location ||
            component.openingMode !== RIGHT_PANEL_OPENING_MODS.EDIT ||
            !component.period ||
            nextState.url === '/login'
        ) {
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
                if (confirmLeavingPage) {
                    component.deactivateLock();
                }
                resolve(confirmLeavingPage);
            });
        });
    }
}
