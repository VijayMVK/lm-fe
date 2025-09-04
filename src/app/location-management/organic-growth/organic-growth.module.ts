import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Shared modules
import { PrimengModule } from 'app/shared/primeng.module';
import { AngularMaterialModule } from 'app/shared/angular-material.module';
import { OtherModule } from 'app/shared/other.module';

// Organic Growth Components
import { OrganicGrowthOverviewComponent } from './organic-growth-overview.component';


import { OrganicGrowthOverviewSearchComponent } from './organic-growth-overview-search/organic-growth-overview-search.component';
import { OrganicGrowthOverviewActionsComponent } from './organic-growth-overview-actions/organic-growth-overview-actions.component';
import { OrganicGrowthOverviewTableComponent } from './organic-growth-overview-table/organic-growth-overview-table.component';
import { OrganicGrowthTableOverlayPanelComponent } from './organic-growth-overview-table/organic-growth-table-overlay-panel/organic-growth-table-overlay-panel.component';
import { OrganicGrowthOverviewRightPanelComponent } from './organic-growth-overview-right-panel/organic-growth-overview-right-panel.component';
import { OrganicGrowthHeaderComponent } from './organic-growth-header/organic-growth-header.component';
import { ReopenConfirmationDialogComponent } from './reopen-confirmation-dialog/reopen-confirmation-dialog.component';
import { BulkCloseWarningDialogComponent } from './bulk-close-warning-dialog/bulk-close-warning-dialog.component';
import { OrganicGrowthReviewDialogComponent } from './organic-growth-review-dialog/organic-growth-review-dialog.component';
import { OrganicGrowthHistoryDialogComponent } from './organic-growth-history-dialog/organic-growth-history-dialog.component';

// Organic Growth Pipes
import { ActionVisibilityPipe } from '../utils/organic-growth-visibility.pipe';
import { PeriodPipe } from '../utils/organic-growth-period.pipe';
import { WarningPipe } from '../utils/organic-growth-warning.pipe';
import { OGEditablePipe } from '../utils/organic-growth-edit-accessibility.pipe';
import { ScopePipe } from '../utils/organic-growth-scope.pipe';
import { OrganicGrowthTooltipPipe } from '../utils/organic-growth-tooltip.pipe';

// Organic Growth Services
import { OrganicGrowthOverviewService } from './organic-growth-overview.service';
import { OrganicGrowthOverviewDataService } from './organic-growth-overview-data.service';
import { OrganicGrowthUtilsService } from './organic-growth-utils.service';

// Routing
import { OrganicGrowthRoutingModule } from './organic-growth-routing.module';

@NgModule({
  declarations: [
    OrganicGrowthOverviewComponent,
    OrganicGrowthOverviewSearchComponent,
    OrganicGrowthOverviewActionsComponent,
    OrganicGrowthOverviewTableComponent,
    OrganicGrowthTableOverlayPanelComponent,
    OrganicGrowthOverviewRightPanelComponent,
    OrganicGrowthHeaderComponent,
    ReopenConfirmationDialogComponent,
    BulkCloseWarningDialogComponent,
    OrganicGrowthReviewDialogComponent,
    OrganicGrowthHistoryDialogComponent,
    ActionVisibilityPipe,
    PeriodPipe,
    WarningPipe,
    OGEditablePipe,
    ScopePipe,
    OrganicGrowthTooltipPipe
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimengModule,
    AngularMaterialModule,
    OtherModule,
    OrganicGrowthRoutingModule
  ],
  providers: [
    OrganicGrowthOverviewService,
    OrganicGrowthOverviewDataService,
    OrganicGrowthUtilsService,
    PeriodPipe,
    ActionVisibilityPipe,
    WarningPipe,
    OGEditablePipe,
    ScopePipe,
    OrganicGrowthTooltipPipe
  ],
  exports: [
    OrganicGrowthOverviewComponent,
    OrganicGrowthOverviewSearchComponent,
    OrganicGrowthOverviewActionsComponent,
    OrganicGrowthOverviewTableComponent,
    OrganicGrowthTableOverlayPanelComponent,
    OrganicGrowthOverviewRightPanelComponent,
    OrganicGrowthHeaderComponent,
    ReopenConfirmationDialogComponent,
    BulkCloseWarningDialogComponent,
    OrganicGrowthReviewDialogComponent,
    OrganicGrowthHistoryDialogComponent
  ]
})
export class OrganicGrowthModule { }
