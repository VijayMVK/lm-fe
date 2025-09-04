import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Shared modules
import { PrimengModule } from 'app/shared/primeng.module';
import { AngularMaterialModule } from 'app/shared/angular-material.module';
import { OtherModule } from 'app/shared/other.module';

// Location Layout Components
import { LocationLayoutOverviewComponent } from '../location-layout-management/location-layout-overview/location-layout-overview.component';
import { LocationLayoutOverviewTableComponent } from '../location-layout-management/location-layout-overview/location-layout-overview-table/location-layout-overview-table.component';
import { LocationLayoutTableOverlayPanelComponent } from '../location-layout-management/location-layout-overview/location-layout-overview-table/location-layout-table-overlay-panel/location-layout-table-overlay-panel.component';
import { LocationLayoutOverviewActionsComponent } from '../location-layout-management/location-layout-overview/location-layout-overview-actions/location-layout-overview-actions.component';
import { LocationLayoutOverviewGlobalSearchComponent } from '../location-layout-management/location-layout-overview/location-layout-overview-global-search/location-layout-overview-global-search.component';
import { LocationLayoutEditViewComponent } from '../location-layout-management/location-layout-edit-view/location-layout-edit-view.component';
import { LocationLayoutNavigationSummaryComponent } from '../location-layout-management/location-layout-edit-view/location-layout-navigation-summary/location-layout-navigation-summary.component';
import { LocationLayoutVersionsTreeComponent } from '../location-layout-management/location-layout-edit-view/location-layout-versions-tree/location-layout-versions-tree.component';
import { LocationLayoutFileDetailsComponent } from '../location-layout-management/location-layout-edit-view/location-layout-file-details/location-layout-file-details.component';
import { LocationLayoutThumbnailViewComponent } from '../location-layout-management/location-layout-edit-view/location-layout-thumbnail-view/location-layout-thumbnail-view.component';
import { LocationLayoutDetailsComponent } from '../location-layout-management/location-layout-edit-view/location-layout-details/location-layout-details.component';
import { LocationLayoutListViewComponent } from '../location-layout-management/location-layout-edit-view/location-layout-list-view/location-layout-list-view.component';
import { LocationLayoutActionBarComponent } from '../location-layout-management/location-layout-edit-view/location-layout-action-bar/location-layout-action-bar.component';
import { LocationLayoutUploadedFilesComponent } from '../location-layout-management/location-layout-edit-view/location-layout-uploaded-files/location-layout-uploaded-files.component';
import { LocationLayoutHeaderBarComponent } from '../location-layout-management/location-layout-edit-view/location-layout-header-bar/location-layout-header-bar.component';
import { LocationLayoutPreviewComponent } from '../location-layout-management/location-layout-edit-view/location-layout-preview/location-layout-preview.component';
import { LocationLayoutArchivedVersionsComponent } from '../location-layout-management/location-layout-edit-view/location-layout-archived-versions/location-layout-archived-versions.component';

// Dialog Components
import { ShareLayoutDialogComponent } from '../location-layout-management/location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';
import { EndDateDialogComponent } from '../location-layout-management/location-layout-edit-view/location-layout-header-bar/end-date-dialog/end-date-dialog.component';
import { ReturnDialogComponent } from '../location-layout-management/location-layout-edit-view/location-layout-header-bar/return-dialog/return-dialog.component';

// Pipes
import { FileSizeConversionPipe } from '../utils/file-size-conversion.pipe';
import { NoLayoutsSelectedPipe } from '../utils/view-pipes/no-layouts-selected.pipe';
import { IsArchiveVersionsNodeSelectedPipe } from '../utils/view-pipes/is-archive-versions-node-selected.pipe';
import { IsLayoutDetailsValidPipe } from '../utils/view-pipes/is-layout-details-valid.pipe';
import { YesNoPipe } from '../utils/yes-no.pipe';

// Routes
import { LOCATION_LAYOUT_ROUTES } from './location-layout.routes';

@NgModule({
  declarations: [
    // Location Layout Components
    LocationLayoutOverviewComponent,
    LocationLayoutOverviewTableComponent,
    LocationLayoutTableOverlayPanelComponent,
    LocationLayoutOverviewActionsComponent,
    LocationLayoutOverviewGlobalSearchComponent,
    LocationLayoutEditViewComponent,
    LocationLayoutNavigationSummaryComponent,
    LocationLayoutVersionsTreeComponent,
    LocationLayoutFileDetailsComponent,
    LocationLayoutThumbnailViewComponent,
    LocationLayoutDetailsComponent,
    LocationLayoutListViewComponent,
    LocationLayoutActionBarComponent,
    LocationLayoutUploadedFilesComponent,
    LocationLayoutHeaderBarComponent,
    LocationLayoutPreviewComponent,
    LocationLayoutArchivedVersionsComponent,
    
    // Dialog Components
    ShareLayoutDialogComponent,
    EndDateDialogComponent,
    ReturnDialogComponent,
    
    // Pipes
    FileSizeConversionPipe,
    NoLayoutsSelectedPipe,
    IsArchiveVersionsNodeSelectedPipe,
    IsLayoutDetailsValidPipe,
    YesNoPipe
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimengModule,
    AngularMaterialModule,
    OtherModule,
    RouterModule.forChild(LOCATION_LAYOUT_ROUTES)
  ],
  providers: [
    FileSizeConversionPipe,
    NoLayoutsSelectedPipe,
    IsArchiveVersionsNodeSelectedPipe,
    IsLayoutDetailsValidPipe,
    YesNoPipe
  ]
})
export class LocationLayoutModule { }
