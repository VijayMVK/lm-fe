import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SelfServiceReportingComponent } from './self-service-reporting.component';
import { ReportingComponent } from './reporting/reporting.component';
import { DownloadableReportsComponent } from './downloadable-reports/downloadable-reports.component';
import { EmptySelfServicePageGuard } from '../utils/empty-self-service-page.guard';

const routes: Routes = [
    {
        path: '',
        component: SelfServiceReportingComponent,
        children: [
            {
                path: 'reporting',
                component: ReportingComponent,
                canDeactivate: [EmptySelfServicePageGuard]
            },
            {
                path: 'downloadable-reports',
                component: DownloadableReportsComponent,
                canDeactivate: [EmptySelfServicePageGuard]
            },
            {
                path: '',
                redirectTo: 'reporting',
                pathMatch: 'full'
            }
        ]
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class SelfServiceReportingRoutingModule { }

