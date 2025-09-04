import { NgModule } from '@angular/core';
import { LocationLoyaltyRoutingModule } from './location-loyalty-routing.module';
import { LocationLoyaltyOverviewComponent } from './location-loyalty-overview/location-loyalty-overview.component';
import { LoyaltyOverviewTableComponent } from "./location-loyalty-overview/loyalty-overview-table/loyalty-overview-table.component";
import { LoyaltyBrandsDialogComponent } from './location-loyalty-overview/loyalty-overview-table/loyalty-brands-dialog/loyalty-brands-dialog.component';
import { LocationManagementModule } from '../location-management.module';
import { LocationLoyaltyPanelComponent } from './location-loyalty-panel/location-loyalty-panel.component';
import { LocationLoyaltyPanelEditModeComponent } from './location-loyalty-panel/location-loyalty-panel-edit-mode/location-loyalty-panel-edit-mode.component';
import { LocationLoyaltyPanelViewModeComponent } from './location-loyalty-panel/location-loyalty-panel-view-mode/location-loyalty-panel-view-mode.component';
import { LocationLoyaltyPanelHeaderComponent } from './location-loyalty-panel/location-loyalty-panel-header/location-loyalty-panel-header.component';
import { LocationLoyaltyPanelFooterComponent } from './location-loyalty-panel/location-loyalty-panel-footer/location-loyalty-panel-footer.component';
import { LocationLoyaltyOverviewGlobalSearchComponent } from './location-loyalty-overview/loyalty-overview-table/loyalty-overview-global-search/loyalty-overview-global-search.component';
import { PrimengModule } from '../../shared/primeng.module';
import { AngularMaterialModule } from '../../shared/angular-material.module';
import { OtherModule } from '../../shared/other.module';

@NgModule({
  declarations: [
    LocationLoyaltyOverviewComponent,
    LoyaltyOverviewTableComponent,
    LocationLoyaltyPanelComponent,
    LocationLoyaltyPanelEditModeComponent,
    LocationLoyaltyPanelViewModeComponent,
    LocationLoyaltyPanelHeaderComponent,
    LocationLoyaltyPanelFooterComponent,
    LoyaltyBrandsDialogComponent,
    LocationLoyaltyOverviewGlobalSearchComponent
  ],
  imports: [
    LocationLoyaltyRoutingModule,
    LocationManagementModule,
    PrimengModule,
    AngularMaterialModule,
    OtherModule
  ]
})
export class LocationLoyaltyModule { }
