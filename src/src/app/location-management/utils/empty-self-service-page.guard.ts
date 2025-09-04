import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { DownloadableReportsComponent } from '../self-service-reporting/downloadable-reports/downloadable-reports.component';
import { ReportingComponent } from '../self-service-reporting/reporting/reporting.component';

@Injectable({
    providedIn: 'root'
})
export class EmptySelfServicePageGuard  {
    canDeactivate(
        component: ReportingComponent | DownloadableReportsComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): boolean {
        return (nextState?.url !== '/self-service');
    }
}
