import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimengModule } from 'app/shared/primeng.module';
import { AngularMaterialModule } from 'app/shared/angular-material.module';
import { OtherModule } from 'app/shared/other.module';

// Components
import { SelfServiceReportingComponent } from './self-service-reporting.component';
import { ReportingComponent } from './reporting/reporting.component';
import { ReportPanelComponent } from './reporting/report-panel/report-panel.component';
import { ReportConfigurationComponent } from './reporting/report-panel/report-configuration/report-configuration.component';
import { ReportingTableComponent } from './reporting/reporting-table/reporting-table.component';
import { DownloadableReportsComponent } from './downloadable-reports/downloadable-reports.component';
import { DownloadableTableComponent } from './downloadable-reports/downloadable-table/downloadable-table.component';

// Pipes
import { IsSSRFieldDisabledPipe } from '../utils/is-ssr-field-disabled.pipe';
import { SSRFieldTooltipPipe } from '../utils/ssr-field-tooltip.pipe';
import { SSRCalendarBoundaryPipe } from '../utils/ssr-calendar-boundary.pipe';

// Routing
import { SelfServiceReportingRoutingModule } from './self-service-reporting-routing.module';

@NgModule({
    declarations: [
        SelfServiceReportingComponent,
        ReportingComponent,
        ReportPanelComponent,
        ReportConfigurationComponent,
        ReportingTableComponent,
        DownloadableReportsComponent,
        DownloadableTableComponent,
        IsSSRFieldDisabledPipe,
        SSRFieldTooltipPipe,
        SSRCalendarBoundaryPipe
    ],
    imports: [
        CommonModule,
        FormsModule,
        PrimengModule,
        AngularMaterialModule,
        OtherModule,
        SelfServiceReportingRoutingModule
    ],
    exports: [
        SelfServiceReportingComponent,
        ReportingComponent,
        ReportPanelComponent,
        ReportConfigurationComponent,
        ReportingTableComponent,
        DownloadableReportsComponent,
        DownloadableTableComponent
    ]
})
export class SelfServiceReportingModule { }
