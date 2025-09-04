import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LocationLoyaltyRoutingModule } from './location-loyalty-routing.module';
import { LocationLoyaltyOverviewComponent } from './location-loyalty-overview/location-loyalty-overview.component';
import { LoyaltyOverviewTableComponent } from "./location-loyalty-overview/loyalty-overview-table/loyalty-overview-table.component";
import { LoyaltyBrandsDialogComponent } from './location-loyalty-overview/loyalty-overview-table/loyalty-brands-dialog/loyalty-brands-dialog.component';
import { TableModule } from 'primeng/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { LocationManagementModule } from '../location-management.module';
import { CalendarModule } from 'primeng/calendar';
import { LocationLoyaltyPanelComponent } from './location-loyalty-panel/location-loyalty-panel.component';
import { LocationLoyaltyPanelEditModeComponent } from './location-loyalty-panel/location-loyalty-panel-edit-mode/location-loyalty-panel-edit-mode.component';
import { LocationLoyaltyPanelViewModeComponent } from './location-loyalty-panel/location-loyalty-panel-view-mode/location-loyalty-panel-view-mode.component';
import { LocationLoyaltyPanelHeaderComponent } from './location-loyalty-panel/location-loyalty-panel-header/location-loyalty-panel-header.component';
import { LocationLoyaltyPanelFooterComponent } from './location-loyalty-panel/location-loyalty-panel-footer/location-loyalty-panel-footer.component';
import { MatDialogModule } from '@angular/material/dialog';
import { LocationLoyaltyOverviewGlobalSearchComponent } from './location-loyalty-overview/loyalty-overview-table/loyalty-overview-global-search/loyalty-overview-global-search.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { MatExpansionModule } from '@angular/material/expansion';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { YesNoPipe } from '../utils/yes-no.pipe';
import { MultiSelectModule } from 'primeng/multiselect';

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
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    OverlayPanelModule,
    LocationLoyaltyRoutingModule,
    TableModule,
    CalendarModule,
    MatTooltipModule,
    FontAwesomeModule,
    MatDividerModule,
    MatButtonModule,
    MatDialogModule,
    ScrollPanelModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    NgSelectModule,
    MatCheckboxModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    LocationManagementModule,
    YesNoPipe,
    MultiSelectModule
  ]
})
export class LocationLoyaltyModule { }
