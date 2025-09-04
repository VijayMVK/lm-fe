import {DecimalPipe} from '@angular/common';
import {APP_INITIALIZER, NgModule} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatListModule} from '@angular/material/list';
import {MAT_DIALOG_SCROLL_STRATEGY, MatDialogModule} from '@angular/material/dialog';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {RouterModule} from '@angular/router';
import {ClipboardModule} from 'ngx-clipboard';
import {NgxMaterialTimepickerModule} from 'ngx-material-timepicker';
import {NgxScrollTopModule} from 'ngx-scrolltop';
import {CalendarModule} from 'primeng/calendar';
import {CheckboxModule} from 'primeng/checkbox';
import {TableModule} from 'primeng/table';
import {MultiSelectModule} from 'primeng/multiselect';
import {OverlayPanelModule} from 'primeng/overlaypanel';
import {PaginatorModule} from 'primeng/paginator';
import {SelectButtonModule} from 'primeng/selectbutton';
import {SliderModule} from 'primeng/slider';
import {TreeTableModule} from 'primeng/treetable';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatStepperModule} from '@angular/material/stepper';
import {CompanyManagementAddEditComponent} from './company-management-add-edit/company-management-add-edit.component';
import {
  CompanyManagementHistoryDialogComponent
} from './company-management-history-dialog/company-management-history-dialog.component';
import {
  CompanyManagementOverviewActionsComponent
} from './company-management-overview/company-management-overview-actions/company-management-overview-actions.component';
import {
  CompanyManagementOverviewGeneralSearchComponent
} from './company-management-overview/company-management-overview-general-search/company-management-overview-general-search.component';
import {
  CompanyManagementOverviewInteractiveKpisComponent
} from './company-management-overview/company-management-overview-interactive-kpis/company-management-overview-interactive-kpis.component';
import {
  CompanyManagementOverviewLocationsDialogComponent
} from './company-management-overview/company-management-overview-locations-dialog/company-management-overview-locations-dialog.component';
import {
  CompanyManagementOverviewTableComponent
} from './company-management-overview/company-management-overview-table/company-management-overview-table.component';
import {CompanyManagementOverviewComponent} from './company-management-overview/company-management-overview.component';
import {CompanyManagementViewComponent} from './company-management-view/company-management-view.component';
import {CitiesActionsComponent} from './configuration/cities/cities-actions/cities-actions.component';
import {
  CitiesAddEditDialogComponent
} from './configuration/cities/cities-add-edit-dialog/cities-add-edit-dialog.component';
import {CitiesConfigurationComponent} from './configuration/cities/cities-configuration.component';
import {CitiesSearchComponent} from './configuration/cities/cities-search/cities-search.component';
import {CitiesTableComponent} from './configuration/cities/cities-table/cities-table.component';
import {CountriesActionsComponent} from './configuration/countries/countries-actions/countries-actions.component';
import {CountriesAddEditComponent} from './configuration/countries/countries-add-edit/countries-add-edit.component';
import {CountriesConfigurationComponent} from './configuration/countries/countries-configuration.component';
import {CountriesSearchComponent} from './configuration/countries/countries-search/countries-search.component';
import {CountriesTableComponent} from './configuration/countries/countries-table/countries-table.component';
import {CountriesViewComponent} from './configuration/countries/countries-view/countries-view.component';
import {OperationsActionsComponent} from './configuration/operations/operations-actions/operations-actions.component';
import {OperationsAddEditComponent} from './configuration/operations/operations-add-edit/operations-add-edit.component';
import {OperationsConfigurationComponent} from './configuration/operations/operations-configuration.component';
import {OperationsSearchComponent} from './configuration/operations/operations-search/operations-search.component';
import {
  OperationsDialogComponent
} from './configuration/operations/operations-table/operations-dialog/operations-dialog.component';
import {OperationsTableComponent} from './configuration/operations/operations-table/operations-table.component';
import {OperationsViewComponent} from './configuration/operations/operations-view/operations-view.component';
import {
  TransitLocationsActionsComponent
} from './configuration/transit-locations/transit-locations-actions/transit-locations-actions.component';
import {
  TransitLocationsAddEditComponent
} from './configuration/transit-locations/transit-locations-add-edit/transit-locations-add-edit.component';
import {
  TransitLocationsConfigurationComponent
} from './configuration/transit-locations/transit-locations-configuration.component';
import {
  TransitLocationsSearchComponent
} from './configuration/transit-locations/transit-locations-search/transit-locations-search.component';
import {
  TransitLocationsDialogComponent
} from './configuration/transit-locations/transit-locations-table/transit-locations-dialog/transit-locations-dialog.component';
import {
  TransitLocationsTableComponent
} from './configuration/transit-locations/transit-locations-table/transit-locations-table.component';
import {
  TransitLocationsViewComponent
} from './configuration/transit-locations/transit-locations-view/transit-locations-view.component';
import {DiscardChangesDialogComponent} from './discard-changes-dialog/discard-changes-dialog.component';
import {EditInputComponent} from './edit-input/edit-input.component';
import {
  LocationManagementActionsDialogComponent
} from './location-management-actions-dialog/location-management-actions-dialog.component';
import {
  LocationManagementAddEditComponent
} from './location-management-add-edit/location-management-add-edit.component';
import {
  LocationManagementHistoryDialogComponent
} from './location-management-history-dialog/location-management-history-dialog.component';
import {
  LocationManagementOverviewActionsComponent
} from './location-management-overview/components/location-management-overview-actions/location-management-overview-actions.component';
import {
  LocationManagementOverviewGlobalSearchComponent
} from './location-management-overview/components/location-management-overview-global-search/location-management-overview-global-search.component';
import {
  LocationManagementOverviewInteractiveKpisComponent
} from './location-management-overview/components/location-management-overview-interactive-kpis/location-management-overview-interactive-kpis.component';
import {
  LocationManagementOverviewTableComponent
} from './location-management-overview/components/location-management-overview-table/location-management-overview-table.component';
import {
  LocationManagementOverviewComponent
} from './location-management-overview/location-management-overview.component';
import {
  LocationManagementReasonsDialogComponent
} from './location-management-reasons-dialog/location-management-reasons-dialog.component';
import {
  LocationManagementViewBrandsDialogComponent
} from './location-management-view/location-management-view-brands-dialog/location-management-view-brands-dialog.component';
import {
  LocationManagementViewSizeDetailsDialogComponent
} from './location-management-view/location-management-view-size-details-dialog/location-management-view-size-details-dialog.component';
import {LocationManagementViewComponent} from './location-management-view/location-management-view.component';
import {locationManagementRoutes} from './location-management.route';
import {
  LocationSizeIncludePaxDialogComponent
} from './location-size-overview/components/location-size-overview-actions/location-size-include-pax-dialog/location-size-include-pax-dialog.component';
import {
  LocationSizeOverviewActionsComponent
} from './location-size-overview/components/location-size-overview-actions/location-size-overview-actions.component';
import {
  LocationSizeOverviewGlobalSearchComponent
} from './location-size-overview/components/location-size-overview-global-search/location-size-overview-global-search.component';
import {
  LocationSizeOverviewInteractiveKpisComponent
} from './location-size-overview/components/location-size-overview-interactive-kpis/location-size-overview-interactive-kpis.component';
import {
  LocationSizeOverviewMassUpdateDialogComponent
} from './location-size-overview/components/location-size-overview-mass-update-dialog/location-size-overview-mass-update-dialog.component';
import {
  LocationSizeStatusIndicatorComponent
} from './location-size-overview/components/location-size-overview-right-panel/location-size-status-indicator/location-size-status-indicator.component';
import {
  PartialSubmittedSectionComponent
} from './location-size-overview/components/location-size-overview-mass-update-dialog/partial-submitted-section/partial-submitted-section.component';
import {
  LocationSizeOverviewRightPanelComponent
} from './location-size-overview/components/location-size-overview-right-panel/location-size-overview-right-panel.component';
import {
  LocationSizeReasonDialogComponent
} from './location-size-overview/components/location-size-overview-right-panel/location-size-reason-dialog/location-size-reason-dialog.component';
import {
  LocationSizeRightPanelDataContentComponent
} from './location-size-overview/components/location-size-overview-right-panel/location-size-right-panel-data-content/location-size-right-panel-data-content.component';
import {
  RightPanelLockDialogComponent
} from './location-size-overview/components/location-size-overview-right-panel/right-panel-lock-dialog/right-panel-lock-dialog.component';
import {
  SaveConfirmationDialogComponent
} from './location-size-overview/components/location-size-overview-right-panel/save-confirmation-dialog/save-confirmation-dialog.component';
import {
  LocationSizeOverviewTableComponent
} from './location-size-overview/components/location-size-overview-table/location-size-overview-table.component';
import {
  LocationSizeTableOverlayPanelComponent
} from './location-size-overview/components/location-size-overview-table/location-size-table-overlay-panel/location-size-table-overlay-panel.component';
import {
  UserFiltersComponent
} from './location-size-overview/components/location-size-overview-table/user-filters/user-filters.component';
import {LocationSizeOverviewComponent} from './location-size-overview/location-size-overview.component';
import {ParsingInProgressDialogComponent} from './parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import {
  PaxConfigurationAggregationRuleEditorComponent
} from './pax-management/pax-configuration/pax-configuration-aggregation-rule-editor/pax-configuration-aggregation-rule-editor.component';
import {
  PaxConfigurationMainStoreSelectionDialogComponent
} from './pax-management/pax-configuration/pax-configuration-aggregation-rule-editor/pax-configuration-main-store-selection-dialog/pax-configuration-main-store-selection-dialog.component';
import {
  PaxConfigurationSaveRuleDialogComponent
} from './pax-management/pax-configuration/pax-configuration-aggregation-rule-editor/pax-configuration-save-rule-dialog/pax-configuration-save-rule-dialog.component';
import {
  PaxConfigurationSelectionComponent
} from './pax-management/pax-configuration/pax-configuration-selection/pax-configuration-selection.component';
import {
  PaxConfigurationVersionsOverviewComponent
} from './pax-management/pax-configuration/pax-configuration-versions-overview/pax-configuration-versions-overview.component';
import {PaxConfigurationComponent} from './pax-management/pax-configuration/pax-configuration.component';
import {PaxManagementComponent} from './pax-management/pax-management.component';
import {
  PaxByDestinationGridComponent
} from './pax-management/pax-overview/pax-by-destination/pax-by-destination-grid/pax-by-destination-grid.component';
import {PaxByDestinationComponent} from './pax-management/pax-overview/pax-by-destination/pax-by-destination.component';
import {
  PaxByTerminalGridComponent
} from './pax-management/pax-overview/pax-by-terminal/pax-by-terminal-grid/pax-by-terminal-grid.component';
import {PaxByTerminalComponent} from './pax-management/pax-overview/pax-by-terminal/pax-by-terminal.component';
import {
  PaxOverviewActionsComponent
} from './pax-management/pax-overview/pax-overview-actions/pax-overview-actions.component';
import {
  PaxDataUploadIndicatorDialogComponent
} from './pax-management/pax-overview/pax-overview-actions/pax-data-upload-indicator-dialog/pax-data-upload-indicator-dialog.component';
import {
  PaxDataUploadValidationComponent
} from './pax-management/pax-overview/pax-overview-actions/pax-data-upload-indicator-dialog/pax-data-upload-validation/pax-data-upload-validation.component';
import {
  PaxDataQuaterValidationComponent
} from './pax-management/pax-overview/pax-overview-actions/pax-data-upload-indicator-dialog/pax-data-quarter-validation/pax-data-quarter-validation.component';
import {
  PaxOverviewGlobalSearchComponent
} from './pax-management/pax-overview/pax-overview-global-search/pax-overview-global-search.component';
import {
  PaxOverviewPeriodSelectionComponent
} from './pax-management/pax-overview/pax-overview-period-selection/pax-overview-period-selection.component';
import {
  PaxOverviewSelectionComponent
} from './pax-management/pax-overview/pax-overview-selection/pax-overview-selection.component';
import {PaxOverviewComponent} from './pax-management/pax-overview/pax-overview.component';
import {
  PaxRuleVisualizationDialogComponent
} from './pax-management/pax-overview/pax-rule-visualization/pax-rule-visualization-dialog/pax-rule-visualization-dialog.component';
import {
  PaxRuleVisualizationComponent
} from './pax-management/pax-overview/pax-rule-visualization/pax-rule-visualization.component';
import {PaxTabRibbonComponent} from './pax-management/pax-overview/pax-tab-ribbon/pax-tab-ribbon.component';
import {
  DownloadableReportsComponent
} from './self-service-reporting/downloadable-reports/downloadable-reports.component';
import {ReportingTableComponent} from './self-service-reporting/reporting/reporting-table/reporting-table.component';
import {ReportingComponent} from './self-service-reporting/reporting/reporting.component';
import {SelfServiceReportingComponent} from './self-service-reporting/self-service-reporting.component';
import {SuccessfulSaveDialogComponent} from './successful-save-dialog/successful-save-dialog.component';
import {
  DownloadableTableComponent
} from './self-service-reporting/downloadable-reports/downloadable-table/downloadable-table.component';
import {DigitsOnlyDirective} from './utils/digits-only.directive';
import {FloorPipe} from './utils/floor.pipe';
import {StatusPipe} from './utils/status.pipe';
import {MenuModule} from 'primeng/menu';
import {TreeModule} from 'primeng/tree';
import {UnitConversionPipe} from './utils/unit-conversion.pipe';
import {UnitSymbolPipe} from './utils/unit-symbol.pipe';
import {BranchConfigurationComponent} from './configuration/branch/branch-configuration.component';
import {BranchSearchComponent} from './configuration/branch/branch-search/branch-search.component';
import {BranchActionsComponent} from './configuration/branch/branch-actions/branch-actions.component';
import {BranchTableComponent} from './configuration/branch/branch-table/branch-table.component';
import {
  BranchAddEditDialogComponent
} from './configuration/branch/branch-add-edit-dialog/branch-add-edit-dialog.component';
import {BackOfficeConfigurationComponent} from './configuration/back-office/back-office-configuration.component';
import {BackOfficeSearchComponent} from './configuration/back-office/back-office-search/back-office-search.component';
import {
  BackOfficeActionsComponent
} from './configuration/back-office/back-office-actions/back-office-actions.component';
import {BackOfficeTableComponent} from './configuration/back-office/back-office-table/back-office-table.component';
import {
  BackOfficeAddEditComponent
} from './configuration/back-office/back-office-add-edit/back-office-add-edit.component';
import {BackOfficeViewComponent} from './configuration/back-office/back-office-view/back-office-view.component';
import {ReportPanelComponent} from './self-service-reporting/reporting/report-panel/report-panel.component';
import {
  ReportConfigurationComponent
} from './self-service-reporting/reporting/report-panel/report-configuration/report-configuration.component';
import {NgxMatIntlTelInputComponent} from 'ngx-mat-intl-tel-input';
import {ScrollStrategyOptions} from '@angular/cdk/overlay';
import {
  LocationLayoutActionBarComponent
} from './location-layout-management/location-layout-edit-view/location-layout-action-bar/location-layout-action-bar.component';
import {
  LocationLayoutDetailsComponent
} from './location-layout-management/location-layout-edit-view/location-layout-details/location-layout-details.component';
import {
  LocationLayoutEditViewComponent
} from './location-layout-management/location-layout-edit-view/location-layout-edit-view.component';
import {
  LocationLayoutListViewComponent
} from './location-layout-management/location-layout-edit-view/location-layout-list-view/location-layout-list-view.component';
import {
  LocationLayoutNavigationSummaryComponent
} from './location-layout-management/location-layout-edit-view/location-layout-navigation-summary/location-layout-navigation-summary.component';
import {
  LocationLayoutUploadedFilesComponent
} from './location-layout-management/location-layout-edit-view/location-layout-uploaded-files/location-layout-uploaded-files.component';
import {
  LocationLayoutVersionsTreeComponent
} from './location-layout-management/location-layout-edit-view/location-layout-versions-tree/location-layout-versions-tree.component';
import {
  LocationLayoutOverviewActionsComponent
} from './location-layout-management/location-layout-overview/location-layout-overview-actions/location-layout-overview-actions.component';
import {
  LocationLayoutOverviewGlobalSearchComponent
} from './location-layout-management/location-layout-overview/location-layout-overview-global-search/location-layout-overview-global-search.component';
import {
  LocationLayoutOverviewTableComponent
} from './location-layout-management/location-layout-overview/location-layout-overview-table/location-layout-overview-table.component';
import {
  LocationLayoutTableOverlayPanelComponent
} from './location-layout-management/location-layout-overview/location-layout-overview-table/location-layout-table-overlay-panel/location-layout-table-overlay-panel.component';
import {
  LocationLayoutOverviewComponent
} from './location-layout-management/location-layout-overview/location-layout-overview.component';
import {FileSizeConversionPipe} from './utils/file-size-conversion.pipe';
import {OrganicGrowthOverviewComponent} from './organic-growth/organic-growth-overview.component';
import {
  OrganicGrowthOverviewSearchComponent
} from './organic-growth/organic-growth-overview-search/organic-growth-overview-search.component';
import {
  OrganicGrowthOverviewActionsComponent
} from './organic-growth/organic-growth-overview-actions/organic-growth-overview-actions.component';
import {
  ReopenConfirmationDialogComponent
} from './organic-growth/reopen-confirmation-dialog/reopen-confirmation-dialog.component';
import {
  BulkCloseWarningDialogComponent
} from './organic-growth/bulk-close-warning-dialog/bulk-close-warning-dialog.component';
import {OrganicGrowthHeaderComponent} from './organic-growth/organic-growth-header/organic-growth-header.component';
import {ActionVisibilityPipe} from './utils/organic-growth-visibility.pipe';
import {
  OrganicGrowthOverviewTableComponent
} from './organic-growth/organic-growth-overview-table/organic-growth-overview-table.component';
import {
  OrganicGrowthTableOverlayPanelComponent
} from './organic-growth/organic-growth-overview-table/organic-growth-table-overlay-panel/organic-growth-table-overlay-panel.component';
import {PeriodPipe} from './utils/organic-growth-period.pipe';
import {WarningPipe} from './utils/organic-growth-warning.pipe';
import {
  OrganicGrowthOverviewRightPanelComponent
} from './organic-growth/organic-growth-overview-right-panel/organic-growth-overview-right-panel.component';

import {OGEditablePipe} from './utils/organic-growth-edit-accessibility.pipe';
import {ScopePipe} from './utils/organic-growth-scope.pipe';
import {
  OrganicGrowthReviewDialogComponent
} from './organic-growth/organic-growth-review-dialog/organic-growth-review-dialog.component';
import {
  ShareLayoutDialogComponent
} from './location-layout-management/location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';
import {NoLayoutsSelectedPipe} from './utils/view-pipes/no-layouts-selected.pipe';
import {IsArchiveVersionsNodeSelectedPipe} from './utils/view-pipes/is-archive-versions-node-selected.pipe';
import {
  LocationLayoutHeaderBarComponent
} from './location-layout-management/location-layout-edit-view/location-layout-header-bar/location-layout-header-bar.component';
import {
  ReturnDialogComponent
} from './location-layout-management/location-layout-edit-view/location-layout-header-bar/return-dialog/return-dialog.component';
import {
  EndDateDialogComponent
} from './location-layout-management/location-layout-edit-view/location-layout-header-bar/end-date-dialog/end-date-dialog.component';
import {IsLayoutDetailsValidPipe} from './utils/view-pipes/is-layout-details-valid.pipe';
import {
  LocationLayoutThumbnailViewComponent
} from './location-layout-management/location-layout-edit-view/location-layout-thumbnail-view/location-layout-thumbnail-view.component';
import {
  LocationLayoutFileDetailsComponent
} from './location-layout-management/location-layout-edit-view/location-layout-file-details/location-layout-file-details.component';
import {
  LocationLayoutArchivedVersionsComponent
} from './location-layout-management/location-layout-edit-view/location-layout-archived-versions/location-layout-archived-versions.component';
import {
  LocationLayoutPreviewComponent
} from './location-layout-management/location-layout-edit-view/location-layout-preview/location-layout-preview.component';
import {DialogModule} from 'primeng/dialog';
import {NgxExtendedPdfViewerModule} from 'ngx-extended-pdf-viewer';
import {CarouselModule} from 'primeng/carousel';
import {ToastModule} from 'primeng/toast';
import {OrganicGrowthTooltipPipe} from './utils/organic-growth-tooltip.pipe';
import {LocationStatusPipe} from './utils/location-status.pipe';
import {DisplayWsrl3FieldsPipe} from './utils/location-management-pipes/display-wsrl3-fields.pipe';
import {GetFieldValueViewPipe} from './utils/location-management-pipes/get-field-value-view.pipe';
import {SaveAsDraftPipe} from './utils/location-management-pipes/save-as-draft.pipe';
import {SaveAsDraftTooltipPipe} from './utils/location-management-pipes/save-as-draft-tooltip.pipe';
import {
  LocationManagementTooltipDialogComponent
} from './location-management-add-edit/location-management-tooltip-dialog/location-management-tooltip-dialog.component';
import {AccordionModule} from 'primeng/accordion';
import {PlaceholderPipe} from './utils/location-management-pipes/placeholder.pipe';
import {
  LocationManagementTotalOperationDialogComponent
} from './location-management-add-edit/location-management-total-operation-dialog/location-management-total-operation-dialog.component';
import {
  OrganicGrowthHistoryDialogComponent
} from './organic-growth/organic-growth-history-dialog/organic-growth-history-dialog.component';
import {
  LocationManagementGlobalNameOverlayComponent
} from './location-management-add-edit/location-management-global-name-overlay/location-management-global-name-overlay.component';
import {DisableCompanyEditPipe} from './utils/company-management-edit-disable.pipe';
import {TransitionWarningDialogComponent} from './transition-warning-dialog/transition-warning-dialog.component';
import {SelectedDayPipe} from './utils/selected-day.pipe';
import {FormatTime12Pipe} from './utils/format-time12.pipe';
import {HistoryClassPipe} from './utils/history-class.pipe';
import {IsHyperLinkColumnPipe} from './utils/is-hyper-link-column.pipe';
import {IsCompanyActivePipe} from './utils/is-company-active.pipe';
import {BarColorPipe} from './utils/bar-color.pipe';
import {RowSelectedPipe} from './utils/row-selected.pipe';
import {IsSaveDisabledPipe} from './utils/is-save-disabled.pipe';
import {DraftTooltipPipe} from './utils/draft-tooltip.pipe';
import {HasCellErrorPipe} from './utils/has-cell-error.pipe';
import {IsCompanyDisabledPipe} from './utils/is-company-disabled.pipe';
import {IsCompanyFieldMandatoryPipe} from './utils/is-company-field-mandatory.pipe';
import {DependentFieldTooltipPipe} from './utils/dependent-field-tooltip.pipe';
import {FieldHasValuePipe} from './utils/field-has-value.pipe';
import {GetFieldErrorPipe} from './utils/get-field-error.pipe';
import {PaxWeekNumberFormatPipe} from './utils/pax-week-format.pipe';
import {PaxLowerYearPipe} from './utils/pax-lower-year.pipe';
import {PaxRuleChangePipe} from './utils/pax-rule-change.pipe';
import {PaxScrollbarPipe} from './utils/pax-scrollbar.pipe';
import {PaxCheckPipe} from './utils/pax-check.pipe';
import {PaxCheckMonthPipe} from './utils/pax-check-month.pipe';
import {PaxRowDisplayPipe} from './utils/pax-row-display.pipe';
import {PaxTooltipPipe} from './utils/pax-tooltip.pipe';
import {PaxEstimatePipe} from './utils/pax-estimate.pipe';
import {PaxPeriodValuePipe} from './utils/pax-period-value.pipe';
import {getAccountDetails} from './location-management-initializer';
import {AccountService} from './utils/services/account.service';
import {GridScrollbarDirective} from './utils/grid-scrollbar.directive';
import {IsConfigurationFieldDisabledPipe} from './utils/is-configuration-field-disabled.pipe';
import {IsSSRFieldDisabledPipe} from './utils/is-ssr-field-disabled.pipe';
import {SSRFieldTooltipPipe} from './utils/ssr-field-tooltip.pipe';
import {SSRCalendarBoundaryPipe} from './utils/ssr-calendar-boundary.pipe';
import {IsFieldDisabledTransit} from './utils/field-disabled-transit.pipe';
import {IsFieldDisabledOperations} from './utils/field-disabled-operations.pipe';
import {PaxSameWeekNumberPipe} from './utils/pax-same-week-number.pipe';
import {PaxPageSelectedPipe} from './utils/pax-page-selected.pipe';
import {EffectiveDateLowerThanMinPipe} from './utils/location-size-pipes/effective-date-lower-than-min.pipe';
import {MinEffectiveDateCalendarPipe} from './utils/location-size-pipes/min-effective-date-calendar.pipe';
import {SnackbarMessagesComponent} from './utils/services/snackbar/snackbar.component';
import {JhiAlertComponent} from './utils/services/alert/alert.component';
import {PreventUnwantedKeysDirective} from './utils/directives/prevent-unwanted-keys.directive';
import {YesNoPipe} from './utils/yes-no.pipe';
import {FontAwesomeModule} from '@fortawesome/angular-fontawesome';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {NgSelectModule} from '@ng-select/ng-select';
import {MatCardModule} from '@angular/material/card';
import {NgbAlertModule, NgbCarouselModule, NgbPopoverModule} from '@ng-bootstrap/ng-bootstrap';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatTableModule} from '@angular/material/table';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatMenuModule} from '@angular/material/menu';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatTabsModule} from '@angular/material/tabs';
import {MatRadioModule} from '@angular/material/radio';
import {MatChipsModule} from '@angular/material/chips';
import { GreyOutFieldsPipe } from './utils/location-management-pipes/grey-out-fields.pipe';
import { GetAdjacentFieldPipe } from './utils/location-management-pipes/get-adjacent-field.pipe';
import { UnauthorizedPageComponent } from '../unauthorized-page/unauthorized-page.component';
import { MenuComponent } from '../menu/menu.component';
import { UnitOfMeasureComponent } from './units-of-measure/units-of-measure.component';
import { HeaderComponent } from '../header/header.component';
import { UserAuthenticatedComponent } from '../header/user-authenticated/user-authenticated.component';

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
        FloorPipe,
        LocationManagementOverviewInteractiveKpisComponent,
        StatusPipe,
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
        PaxConfigurationMainStoreSelectionDialogComponent,
        PaxByTerminalComponent,
        PaxByDestinationComponent,
        PaxByTerminalGridComponent,
        PaxOverviewPeriodSelectionComponent,
        PaxByDestinationGridComponent,
        PaxTabRibbonComponent,
        ReportingComponent,
        ReportPanelComponent,
        ReportConfigurationComponent,
        ReportingTableComponent,
        DownloadableReportsComponent,
        DownloadableTableComponent,
        SelfServiceReportingComponent,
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
        DigitsOnlyDirective,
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
        UnitConversionPipe,
        UnitSymbolPipe,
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
        FileSizeConversionPipe,
        OrganicGrowthOverviewComponent,
        OrganicGrowthHeaderComponent,
        ActionVisibilityPipe,
        PeriodPipe,
        WarningPipe,
        OrganicGrowthOverviewSearchComponent,
        OrganicGrowthOverviewActionsComponent,
        OrganicGrowthOverviewTableComponent,
        OrganicGrowthTableOverlayPanelComponent,
        ReopenConfirmationDialogComponent,
        BulkCloseWarningDialogComponent,
        OrganicGrowthReviewDialogComponent,
        OrganicGrowthOverviewRightPanelComponent,
        OrganicGrowthHistoryDialogComponent,
        ScopePipe,
        OGEditablePipe,
        ShareLayoutDialogComponent,
        FileSizeConversionPipe,
        LocationLayoutHeaderBarComponent,
        EndDateDialogComponent,
        LocationLayoutPreviewComponent,
        LocationLayoutArchivedVersionsComponent,
        ReturnDialogComponent,
        IsArchiveVersionsNodeSelectedPipe,
        IsLayoutDetailsValidPipe,
        NoLayoutsSelectedPipe,
        OrganicGrowthTooltipPipe,
        FileSizeConversionPipe,
        LocationStatusPipe,
        DisplayWsrl3FieldsPipe,
        GreyOutFieldsPipe,
        GetAdjacentFieldPipe,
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
        RowSelectedPipe,
        HasCellErrorPipe,
        GridScrollbarDirective,
        IsConfigurationFieldDisabledPipe,
        IsSSRFieldDisabledPipe,
        SSRFieldTooltipPipe,
        SSRCalendarBoundaryPipe,
        IsFieldDisabledOperations,
        IsFieldDisabledTransit,
        PaxSameWeekNumberPipe,
        PaxPageSelectedPipe,
        EffectiveDateLowerThanMinPipe,
        MinEffectiveDateCalendarPipe,
        SnackbarMessagesComponent,
        JhiAlertComponent,
        PreventUnwantedKeysDirective
    ],
    imports: [
        FormsModule,
        TableModule,
        CheckboxModule,
        ReactiveFormsModule,
        NgxMatIntlTelInputComponent,
        NgxMaterialTimepickerModule,
        MatProgressSpinnerModule,
        MultiSelectModule,
        SliderModule,
        MatListModule,
        TreeTableModule,
        CalendarModule,
        NgxScrollTopModule,
        PaginatorModule,
        ClipboardModule,
        SelectButtonModule,
        MatSlideToggleModule,
        OverlayPanelModule,
        MatSidenavModule,
        MatStepperModule,
        MenuModule,
        TreeModule,
        NgxExtendedPdfViewerModule,
        CarouselModule,
        ToastModule,
        DialogModule,
        AccordionModule,
        YesNoPipe,
        FontAwesomeModule,
        MatDialogModule,
        MatIconModule,
        MatTooltipModule,
        NgSelectModule,
        MatCardModule,
        NgbCarouselModule,
        MatFormFieldModule,
        MatCheckboxModule,
        MatProgressBarModule,
        MatDatepickerModule,
        MatTableModule,
        MatPaginatorModule,
        MatAutocompleteModule,
        MatMenuModule,
        MatExpansionModule,
        MatButtonModule,
        NgbAlertModule,
        MatInputModule,
        MatSelectModule,
        MatTabsModule,
        MatRadioModule,
        NgbPopoverModule,
        MatChipsModule,
        RouterModule.forChild(locationManagementRoutes),
    ],
    providers: [
        DecimalPipe,
        UnitConversionPipe,
        UnitSymbolPipe,
        PeriodPipe,
        IsArchiveVersionsNodeSelectedPipe,
        IsLayoutDetailsValidPipe,
        DisplayWsrl3FieldsPipe,
        GetFieldValueViewPipe,
        SaveAsDraftPipe,
        SaveAsDraftTooltipPipe,
        PlaceholderPipe,
        PaxSameWeekNumberPipe,
        EffectiveDateLowerThanMinPipe,
        MinEffectiveDateCalendarPipe,
        {
            provide: MAT_DIALOG_SCROLL_STRATEGY,
            useFactory: (scrollStrategyOptions: ScrollStrategyOptions) => scrollStrategyOptions.block,
            deps: [ScrollStrategyOptions],
        },
        {
            provide: APP_INITIALIZER,
            useFactory: getAccountDetails,
            multi: true,
            deps: [AccountService]
          }
    ],
    exports: [StatusPipe, UserFiltersComponent, JhiAlertComponent, MenuComponent, UnitOfMeasureComponent, HeaderComponent, UserAuthenticatedComponent, UnauthorizedPageComponent]
})
export class LocationManagementModule { }


