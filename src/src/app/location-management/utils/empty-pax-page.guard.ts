import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { PaxConfigurationComponent } from '../pax-management/pax-configuration/pax-configuration.component';
import { PaxOverviewComponent } from '../pax-management/pax-overview/pax-overview.component';

@Injectable({
    providedIn: 'root'
})
export class EmptyPaxPageGuard  {
    canDeactivate(
        component: PaxOverviewComponent | PaxConfigurationComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): boolean {
        return (nextState?.url !== '/pax');
    }
}
