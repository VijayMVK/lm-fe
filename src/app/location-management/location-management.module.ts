import { APP_INITIALIZER, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CompanyManagementAddEditComponent } from './company-management-add-edit/company-management-add-edit.component';
import { CompanyManagementHistoryDialogComponent } from './company-management-history-dialog/company-management-history-dialog.component';
import { CompanyManagementOverviewActionsComponent } from './company-management-overview/company-management-overview-actions/company-management-overview-actions.component';
import { CompanyManagementOverviewGeneralSearchComponent } from './company-management-overview/company-management-overview-general-search/company-management-overview-general-search.component';
import { CompanyManagementOverviewInteractiveKpisComponent } from './company-management-overview/company-management-overview-interactive-kpis/company-management-overview-interactive-kpis.component';
import { CompanyManagementOverviewLocationsDialogComponent } from './company-management-overview/company-management-overview-locations-dialog/company-management-overview-locations-dialog.component';
import { CompanyManagementOverviewTableComponent } from './company-management-overview/company-management-overview-table/company-management-overview-table.component';
import { CompanyManagementOverviewComponent } from './company-management-overview/company-management-overview.component';
import { CompanyManagementViewComponent } from './company-management-view/company-management-view.component';
import { CitiesActionsComponent } from './configuration/cities/cities-actions/cities-actions.component';
import { CitiesAddEditDialogComponent } from './configuration/cities/cities-add-edit-dialog/cities-add-edit-dialog.component';
import { CitiesConfigurationComponent } from './configuration/cities/cities-configuration.component';
import { CitiesSearchComponent } from './configuration/cities/cities-search/cities-search.component';
import { CitiesTableComponent } from './configuration/cities/cities-table/cities-table.component';
import { CountriesActionsComponent } from './configuration/countries/countries-actions/countries-actions.component';
import { CountriesAddEditComponent } from './configuration/countries/countries-add-edit/countries-add-edit.component';
import { CountriesConfigurationComponent } from './configuration/countries/countries-configuration.component';
import { CountriesSearchComponent } from './configuration/countries/countries-search/countries-search.component';
import { CountriesTableComponent } from './configuration/countries/countries-table/countries-table.component';
import { CountriesViewComponent } from './configuration/countries/countries-view/countries-view.component';
import { OperationsActionsComponent } from './configuration/operations/operations-actions/operations-actions.component';
import { OperationsAddEditComponent } from './configuration/operations/operations-add-edit/operations-add-edit.component';
import { OperationsConfigurationComponent } from './configuration/operations/operations-configuration.component';
import { OperationsSearchComponent } from './configuration/operations/operations-search/operations-search.component';
import { OperationsDialogComponent } from './configuration/operations/operations-table/operations-dialog/operations-dialog.component';
import { OperationsTableComponent } from './configuration/operations/operations-table/operations-table.component';
import { OperationsViewComponent } from './configuration/operations/operations-view/operations-view.component';
import { TransitLocationsActionsComponent } from './configuration/transit-locations/transit-locations-actions/transit-locations-actions.component';
import { TransitLocationsAddEditComponent } from './configuration/transit-locations/transit-locations-add-edit/transit-locations-add-edit.component';
import { TransitLocationsConfigurationComponent } from './configuration/transit-locations/transit-locations-configuration.component';
import { TransitLocationsSearchComponent } from './configuration/transit-locations/transit-locations-search/transit-locations-search.component';
import { TransitLocationsDialogComponent } from './configuration/transit-locations/transit-locations-table/transit-locations-dialog/transit-locations-dialog.component';
import { TransitLocationsTableComponent } from './configuration/transit-locations/transit-locations-table/transit-locations-table.component';
import { TransitLocationsViewComponent } from './configuration/transit-locations/transit-locations-view/transit-locations-view.component';
import { DiscardChangesDialogComponent } from './discard-changes-dialog/discard-changes-dialog.component';
import { EditInputComponent } from './edit-input/edit-input.component';
import { LocationManagementActionsDialogComponent } from './location-management-actions-dialog/location-management-actions-dialog.component';
import { LocationManagementAddEditComponent } from './location-management-add-edit/location-management-add-edit.component';
import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog/location-management-history-dialog.component';
import { LocationManagementOverviewActionsComponent } from './location-management-overview/components/location-management-overview-actions/location-management-overview-actions.component';
import { LocationManagementOverviewGlobalSearchComponent } from './location-management-overview/components/location-management-overview-global-search/location-management-overview-global-search.component';
import { LocationManagementOverviewInteractiveKpisComponent } from './location-management-overview/components/location-management-overview-interactive-kpis/location-management-overview-interactive-kpis.component';
import { LocationManagementOverviewTableComponent } from './location-management-overview/components/location-management-overview-table/location-management-overview-table.component';
import { LocationManagementOverviewComponent } from './location-management-overview/location-management-overview.component';
import { LocationManagementReasonsDialogComponent } from './location-management-reasons-dialog/location-management-reasons-dialog.component';
import { LocationManagementViewBrandsDialogComponent } from './location-management-view/location-management-view-brands-dialog/location-management-view-brands-dialog.component';
import { LocationManagementViewSizeDetailsDialogComponent } from './location-management-view/location-management-view-size-details-dialog/location-management-view-size-details-dialog.component';
import { LocationManagementViewComponent } from './location-management-view/location-management-view.component';
import { locationManagementRoutes } from './location-management.route';
import { LocationSizeIncludePaxDialogComponent } from './location-size-overview/components/location-size-overview-actions/location-size-include-pax-dialog/location-size-include-pax-dialog.component';
import { LocationSizeOverviewActionsComponent } from './location-size-overview/components/location-size-overview-actions/location-size-overview-actions.component';
import { LocationSizeOverviewGlobalSearchComponent } from './location-size-overview/components/location-size-overview-global-search/location-size-overview-global-search.component';
import { LocationSizeOverviewInteractiveKpisComponent } from './location-size-overview/components/location-size-overview-interactive-kpis/location-size-overview-interactive-kpis.component';
import { LocationSizeOverviewMassUpdateDialogComponent } from './location-size-overview/components/location-size-overview-mass-update-dialog/location-size-overview-mass-update-dialog.component';
import { LocationSizeStatusIndicatorComponent } from './location-size-overview/components/location-size-overview-right-panel/location-size-status-indicator/location-size-status-indicator.component';
import { PartialSubmittedSectionComponent } from './location-size-overview/components/location-size-overview-mass-update-dialog/partial-submitted-section/partial-submitted-section.component';
import { LocationSizeOverviewRightPanelComponent } from './location-size-overview/components/location-size-overview-right-panel/location-size-overview-right-panel.component';
import { LocationSizeReasonDialogComponent } from './location-size-overview/components/location-size-overview-right-panel/location-size-reason-dialog/location-size-reason-dialog.component';
import { LocationSizeRightPanelDataContentComponent } from './location-size-overview/components/location-size-overview-right-panel/location-size-right-panel-data-content/location-size-right-panel-data-content.component';
import { RightPanelLockDialogComponent } from './location-size-overview/components/location-size-overview-right-panel/right-panel-lock-dialog/right-panel-lock-dialog.component';
import { SaveConfirmationDialogComponent } from './location-size-overview/components/location-size-overview-right-panel/save-confirmation-dialog/save-confirmation-dialog.component';
import { LocationSizeOverviewTableComponent } from './location-size-overview/components/location-size-overview-table/location-size-overview-table.component';
import { LocationSizeTableOverlayPanelComponent } from './location-size-overview/components/location-size-overview-table/location-size-table-overlay-panel/location-size-table-overlay-panel.component';
import { UserFiltersComponent } from './location-size-overview/components/location-size-overview-table/user-filters/user-filters.component';
import { LocationSizeOverviewComponent } from './location-size-overview/location-size-overview.component';
import { ParsingInProgressDialogComponent } from './parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { PaxConfigurationAggregationRuleEditorComponent } from './pax-management/pax-configuration/pax-configuration-aggregation-rule-editor/pax-configuration-aggregation-rule-editor.component';
import { PaxConfigurationMainStoreSelectionDialogComponent } from './pax-management/pax-configuration/pax-configuration-aggregation-rule-editor/pax-configuration-main-store-selection-dialog/pax-configuration-main-store-selection-dialog.component';
import { PaxConfigurationSaveRuleDialogComponent } from './pax-management/pax-configuration/pax-configuration-aggregation-rule-editor/pax-configuration-save-rule-dialog/pax-configuration-save-rule-dialog.component';
import { PaxConfigurationSelectionComponent } from './pax-management/pax-configuration/pax-configuration-selection/pax-configuration-selection.component';
import { PaxConfigurationVersionsOverviewComponent } from './pax-management/pax-configuration/pax-configuration-versions-overview/pax-configuration-versions-overview.component';
import { PaxConfigurationComponent } from './pax-management/pax-configuration/pax-configuration.component';
import { PaxManagementComponent } from './pax-management/pax-management.component';
import { PaxByDestinationGridComponent } from './pax-management/pax-overview/pax-by-destination/pax-by-destination-grid/pax-by-destination-grid.component';
import { PaxByDestinationComponent } from './pax-management/pax-overview/pax-by-destination/pax-by-destination.component';
import { PaxByTerminalGridComponent } from './pax-management/pax-overview/pax-by-terminal/pax-by-terminal-grid/pax-by-terminal-grid.component';
import { PaxByTerminalComponent } from './pax-management/pax-overview/pax-by-terminal/pax-by-terminal.component';
import { PaxOverviewActionsComponent } from './pax-management/pax-overview/pax-overview-actions/pax-overview-actions.component';
import { PaxDataUploadIndicatorDialogComponent } from './pax-management/pax-overview/pax-overview-actions/pax-data-upload-indicator-dialog/pax-data-upload-indicator-dialog.component';
import { PaxDataUploadValidationComponent } from './pax-management/pax-overview/pax-overview-actions/pax-data-upload-indicator-dialog/pax-data-upload-validation/pax-data-upload-validation.component';
import { PaxDataQuaterValidationComponent } from './pax-management/pax-overview/pax-overview-actions/pax-data-upload-indicator-dialog/pax-data-quarter-validation/pax-data-quarter-validation.component';
import { PaxOverviewGlobalSearchComponent } from './pax-management/pax-overview/pax-overview-global-search/pax-overview-global-search.component';
import { PaxOverviewPeriodSelectionComponent } from './pax-management/pax-overview/pax-overview-period-selection/pax-overview-period-selection.component';
import { PaxOverviewSelectionComponent } from './pax-management/pax-overview/pax-overview-selection/pax-overview-selection.component';
import { PaxOverviewComponent } from './pax-management/pax-overview/pax-overview.component';
import { PaxRuleVisualizationDialogComponent } from './pax-management/pax-overview/pax-rule-visualization/pax-rule-visualization-dialog/pax-rule-visualization-dialog.component';
import { PaxRuleVisualizationComponent } from './pax-management/pax-overview/pax-rule-visualization/pax-rule-visualization.component';
import { PaxTabRibbonComponent } from './pax-management/pax-overview/pax-tab-ribbon/pax-tab-ribbon.component';
import { SuccessfulSaveDialogComponent } from './successful-save-dialog/successful-save-dialog.component';
import { BranchConfigurationComponent } from './configuration/branch/branch-configuration.component';
import { BranchSearchComponent } from './configuration/branch/branch-search/branch-search.component';
import { BranchActionsComponent } from './configuration/branch/branch-actions/branch-actions.component';
import { BranchTableComponent } from './configuration/branch/branch-table/branch-table.component';
import { BranchAddEditDialogComponent } from './configuration/branch/branch-add-edit-dialog/branch-add-edit-dialog.component';
import { BackOfficeConfigurationComponent } from './configuration/back-office/back-office-configuration.component';
import { BackOfficeSearchComponent } from './configuration/back-office/back-office-search/back-office-search.component';
import { BackOfficeActionsComponent } from './configuration/back-office/back-office-actions/back-office-actions.component';
import { BackOfficeTableComponent } from './configuration/back-office/back-office-table/back-office-table.component';
import { BackOfficeAddEditComponent } from './configuration/back-office/back-office-add-edit/back-office-add-edit.component';
import { BackOfficeViewComponent } from './configuration/back-office/back-office-view/back-office-view.component';

import { OrganicGrowthModule } from './organic-growth/organic-growth.module';
import { LocationStatusPipe } from './utils/location-status.pipe';
import { DisplayWsrl3FieldsPipe } from './utils/location-management-pipes/display-wsrl3-fields.pipe';
import { GetFieldValueViewPipe } from './utils/location-management-pipes/get-field-value-view.pipe';
import { SaveAsDraftPipe } from './utils/location-management-pipes/save-as-draft.pipe';
import { SaveAsDraftTooltipPipe } from './utils/location-management-pipes/save-as-draft-tooltip.pipe';
import { LocationManagementTooltipDialogComponent } from './location-management-add-edit/location-management-tooltip-dialog/location-management-tooltip-dialog.component';
import { PlaceholderPipe } from './utils/location-management-pipes/placeholder.pipe';
import { LocationManagementTotalOperationDialogComponent } from './location-management-add-edit/location-management-total-operation-dialog/location-management-total-operation-dialog.component';
import { LocationManagementGlobalNameOverlayComponent } from './location-management-add-edit/location-management-global-name-overlay/location-management-global-name-overlay.component';
import { DisableCompanyEditPipe } from './utils/company-management-edit-disable.pipe';
import { TransitionWarningDialogComponent } from './transition-warning-dialog/transition-warning-dialog.component';
import { SelectedDayPipe } from './utils/selected-day.pipe';
import { FormatTime12Pipe } from './utils/format-time12.pipe';
import { HistoryClassPipe } from './utils/history-class.pipe';
import { IsHyperLinkColumnPipe } from './utils/is-hyper-link-column.pipe';
import { IsCompanyActivePipe } from './utils/is-company-active.pipe';
import { BarColorPipe } from './utils/bar-color.pipe';
import { RowSelectedPipe } from './utils/row-selected.pipe';
import { IsSaveDisabledPipe } from './utils/is-save-disabled.pipe';
import { DraftTooltipPipe } from './utils/draft-tooltip.pipe';
import { HasCellErrorPipe } from './utils/has-cell-error.pipe';
import { IsCompanyDisabledPipe } from './utils/is-company-disabled.pipe';
import { IsCompanyFieldMandatoryPipe } from './utils/is-company-field-mandatory.pipe';
import { DependentFieldTooltipPipe } from './utils/dependent-field-tooltip.pipe';
import { FieldHasValuePipe } from './utils/field-has-value.pipe';
import { GetFieldErrorPipe } from './utils/get-field-error.pipe';
import { PaxWeekNumberFormatPipe } from './utils/pax-week-format.pipe';
import { PaxLowerYearPipe } from './utils/pax-lower-year.pipe';
import { PaxRuleChangePipe } from './utils/pax-rule-change.pipe';
import { PaxScrollbarPipe } from './utils/pax-scrollbar.pipe';
import { PaxCheckPipe } from './utils/pax-check.pipe';
import { PaxCheckMonthPipe } from './utils/pax-check-month.pipe';
import { PaxRowDisplayPipe } from './utils/pax-row-display.pipe';
import { PaxTooltipPipe } from './utils/pax-tooltip.pipe';
import { PaxEstimatePipe } from './utils/pax-estimate.pipe';
import { PaxPeriodValuePipe } from './utils/pax-period-value.pipe';
import { getAccountDetails } from './location-management-initializer';
import { AccountService } from './utils/services/account.service';
import { IsConfigurationFieldDisabledPipe } from './utils/is-configuration-field-disabled.pipe';

import { IsFieldDisabledTransit } from './utils/field-disabled-transit.pipe';
import { IsFieldDisabledOperations } from './utils/field-disabled-operations.pipe';
import { PaxSameWeekNumberPipe } from './utils/pax-same-week-number.pipe';
import { PaxPageSelectedPipe } from './utils/pax-page-selected.pipe';
import { EffectiveDateLowerThanMinPipe } from './utils/location-size-pipes/effective-date-lower-than-min.pipe';
import { MinEffectiveDateCalendarPipe } from './utils/location-size-pipes/min-effective-date-calendar.pipe';
import { MenuComponent } from 'app/menu/menu.component';
import { UnitOfMeasureComponent } from './units-of-measure/units-of-measure.component';
import { HeaderComponent } from 'app/header/header.component';
import { UserAuthenticatedComponent } from 'app/header/user-authenticated/user-authenticated.component';
import { UnauthorizedPageComponent } from 'app/unauthorized-page/unauthorized-page.component';
import { PrimengModule } from 'app/shared/primeng.module';
import { AngularMaterialModule } from 'app/shared/angular-material.module';
import { OtherModule } from 'app/shared/other.module';

@NgModule({
    declarations: [
        UnauthorizedPageComponent,
        MenuComponent,
        UnitOfMeasureComponent,
        HeaderComponent,
        UserAuthenticatedComponent,
        LocationManagementOverviewComponent,
        LocationManagementOverviewTableComponent,
        LocationManagementOverviewGlobalSearchComponent,
        LocationManagementOverviewInteractiveKpisComponent,
        LocationManagementOverviewActionsComponent,
        LocationManagementAddEditComponent,
        LocationManagementActionsDialogComponent,
        LocationManagementReasonsDialogComponent,
        LocationManagementViewComponent,
        CompanyManagementOverviewComponent,
        LocationManagementHistoryDialogComponent,
        CompanyManagementOverviewTableComponent,
        CompanyManagementOverviewInteractiveKpisComponent,
        CompanyManagementOverviewGeneralSearchComponent,
        CompanyManagementOverviewActionsComponent,
        CompanyManagementAddEditComponent,
        CompanyManagementViewComponent,
        CompanyManagementOverviewLocationsDialogComponent,
        DiscardChangesDialogComponent,
        LocationSizeOverviewComponent,
        LocationSizeOverviewTableComponent,
        LocationSizeOverviewInteractiveKpisComponent,
        LocationSizeOverviewGlobalSearchComponent,
        LocationSizeOverviewActionsComponent,
        LocationSizeOverviewRightPanelComponent,
        LocationSizeOverviewMassUpdateDialogComponent,
        LocationSizeStatusIndicatorComponent,
        RightPanelLockDialogComponent,
        PartialSubmittedSectionComponent,
        CompanyManagementHistoryDialogComponent,
        PaxOverviewComponent,
        PaxManagementComponent,
        PaxConfigurationComponent,
        PaxConfigurationSelectionComponent,
        PaxConfigurationVersionsOverviewComponent,
        PaxConfigurationAggregationRuleEditorComponent,
        PaxConfigurationSaveRuleDialogComponent,
        PaxOverviewSelectionComponent,
        PaxConfigurationMainStoreSelectionDialogComponent,
        PaxRuleVisualizationComponent,
        PaxOverviewGlobalSearchComponent,
        PaxRuleVisualizationDialogComponent,
        PaxOverviewActionsComponent,
        PaxDataUploadIndicatorDialogComponent,
        PaxDataUploadValidationComponent,
        PaxDataQuaterValidationComponent,
        PaxByTerminalComponent,
        PaxByDestinationComponent,
        PaxByTerminalGridComponent,
        PaxOverviewPeriodSelectionComponent,
        PaxByDestinationGridComponent,
        PaxTabRibbonComponent,
        LocationManagementViewBrandsDialogComponent,
        LocationSizeRightPanelDataContentComponent,
        LocationManagementViewSizeDetailsDialogComponent,
        CountriesConfigurationComponent,
        CitiesConfigurationComponent,
        TransitLocationsConfigurationComponent,
        OperationsConfigurationComponent,
        CountriesSearchComponent,
        CountriesActionsComponent,
        CountriesTableComponent,
        CountriesAddEditComponent,
        CountriesViewComponent,
        CitiesSearchComponent,
        CitiesActionsComponent,
        CitiesTableComponent,
        CitiesAddEditDialogComponent,
        TransitLocationsAddEditComponent,
        TransitLocationsViewComponent,
        OperationsConfigurationComponent,
        TransitLocationsSearchComponent,
        TransitLocationsTableComponent,
        TransitLocationsActionsComponent,
        TransitLocationsDialogComponent,
        OperationsSearchComponent,
        OperationsActionsComponent,
        OperationsTableComponent,
        OperationsAddEditComponent,
        OperationsViewComponent,
        OperationsDialogComponent,
        SaveConfirmationDialogComponent,
        EditInputComponent,
        LocationSizeIncludePaxDialogComponent,
        LocationSizeTableOverlayPanelComponent,
        LocationSizeReasonDialogComponent,
        ParsingInProgressDialogComponent,
        UserFiltersComponent,
        SuccessfulSaveDialogComponent,
        BranchConfigurationComponent,
        BranchSearchComponent,
        BranchActionsComponent,
        BranchTableComponent,
        BranchAddEditDialogComponent,
        BackOfficeConfigurationComponent,
        BackOfficeSearchComponent,
        BackOfficeActionsComponent,
        BackOfficeTableComponent,
        BackOfficeAddEditComponent,
        BackOfficeViewComponent,

        LocationStatusPipe,
        DisplayWsrl3FieldsPipe,
        GetFieldValueViewPipe,
        SaveAsDraftPipe,
        SaveAsDraftTooltipPipe,
        PlaceholderPipe,
        LocationManagementTooltipDialogComponent,
        LocationManagementTotalOperationDialogComponent,
        LocationManagementGlobalNameOverlayComponent,
        DisableCompanyEditPipe,
        TransitionWarningDialogComponent,
        SelectedDayPipe,
        FormatTime12Pipe,
        HistoryClassPipe,
        IsHyperLinkColumnPipe,
        IsCompanyActivePipe,
        BarColorPipe,
        RowSelectedPipe,
        IsSaveDisabledPipe,
        DraftTooltipPipe,
        HasCellErrorPipe,
        IsCompanyDisabledPipe,
        IsCompanyFieldMandatoryPipe,
        DependentFieldTooltipPipe,
        FieldHasValuePipe,
        GetFieldErrorPipe,
        PaxWeekNumberFormatPipe,
        PaxLowerYearPipe,
        PaxRuleChangePipe,
        PaxScrollbarPipe,
        PaxCheckPipe,
        PaxCheckMonthPipe,
        PaxRowDisplayPipe,
        PaxTooltipPipe,
        PaxEstimatePipe,
        PaxPeriodValuePipe,
        IsConfigurationFieldDisabledPipe,

        IsFieldDisabledOperations,
        IsFieldDisabledTransit,
        PaxSameWeekNumberPipe,
        PaxPageSelectedPipe,
        EffectiveDateLowerThanMinPipe,
        MinEffectiveDateCalendarPipe
    ],
    imports: [
        PrimengModule,
        AngularMaterialModule,
        OtherModule,
        OrganicGrowthModule,
        RouterModule.forChild(locationManagementRoutes)
    ],
    providers: [
        DisplayWsrl3FieldsPipe,
        GetFieldValueViewPipe,
        SaveAsDraftPipe,
        SaveAsDraftTooltipPipe,
        PlaceholderPipe,
        PaxSameWeekNumberPipe,
        EffectiveDateLowerThanMinPipe,
        MinEffectiveDateCalendarPipe,
        {
            provide: APP_INITIALIZER,
            useFactory: getAccountDetails,
            multi: true,
            deps: [AccountService]
          }
    ],
    exports: [
        MenuComponent, 
        UnitOfMeasureComponent, 
        HeaderComponent, 
        UserAuthenticatedComponent, 
        UnauthorizedPageComponent,
        UserFiltersComponent
    ]
})
export class LocationManagementModule { }


