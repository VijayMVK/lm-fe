import { DatePipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import {
    ChangeDetectorRef,
    Component,
    DestroyRef,
    EventEmitter,
    HostListener,
    inject,
    Input,
    OnInit,
    Output,
    QueryList,
    ViewChild,
    ViewChildren
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { User } from 'app/location-management/utils/models/user.model';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { DiscardChangesDialogComponent } from 'app/location-management/discard-changes-dialog/discard-changes-dialog.component';
import { ILocationSizeGeneralInfo } from 'app/location-management/models/location-size-general-info.model';
import {
    ILocationSizeOverviewFilters,
    LocationSizeOverviewFilters,
    getValuesFromConstant
} from 'app/location-management/models/location-size-overview-filters.model';
import { SQM_VALUE } from 'app/location-management/units-of-measure/units-of-measure.constants';
import { resetTime } from 'app/location-management/utils/datepicker-formats.constants';
import { LOCATION_STATUS, LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';
import { SIZE_WARNING_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { moment } from '../../../utils/moment-util';
import { LazyLoadEvent } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { BehaviorSubject, Observable } from 'rxjs';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { LocationSizeSpecificFiltersService } from '../../location-size-specific-filters.service';
import { RightPanelLockDialogComponent } from '../location-size-overview-right-panel/right-panel-lock-dialog/right-panel-lock-dialog.component';
import { LOCATION_SIZE_ALL_COLS } from './location-size-overview-table.constants';
import { UserFiltersService } from './user-filters/user-filters.service';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { DATA_ACCURACY_STATUS } from '../../../utils/location-size-data-accuracy-status.constants';
import { LocationSizeDataMappingService } from '../location-size-overview-right-panel/location-size-data-mapping.service';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-overview-table',
    templateUrl: './location-size-overview-table.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationSizeOverviewTableComponent implements OnInit {
    @Input() rightPanelOpeningMode: string;
    @Input() rightPanelLocation: ILocationSizeGeneralInfo;
    @Input() unitOfMeasure: string;

    @Output() onRightPanelOpen = new EventEmitter<any>();

    @ViewChild('locationsSizeTable', { static: true }) locationsSizeTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters', { static: true }) overlayPanelUserFilters: OverlayPanel;

    private readonly destroyRef = inject(DestroyRef);
    
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;
    SIZE_WARNING_TOOLTIP = SIZE_WARNING_TOOLTIP;
    SQM_VALUE = SQM_VALUE;
    DATA_ACCURACY_STATUS = DATA_ACCURACY_STATUS;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    allCols = LOCATION_SIZE_ALL_COLS;
    tableRows: ILocationSizeGeneralInfo[] = [];
    loading$ = new BehaviorSubject<boolean>(false);

    filters: ILocationSizeOverviewFilters;
    locationTypeOptions: any[];
    regions: IRegion[];
    subregions: IRegion[];
    countryOptions: ICountry[];
    companyOptions: ICompany[];
    locationStatusOptions: any[];
    dataAccuracyStatusOptions: string[] = [];
    reportingActiveStatusOptions: string[] = [];
    isSearchFilter: boolean;

    requestParams: any;
    currentSearch: string;
    selectedPeriod: Date;
    showInactive: boolean;

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '500px';
    locationFromView: ILocationSizeGeneralInfo;
    userFilters: any;
    account: User;
    isScrollable: boolean;
    screenName = 'Location Size';
    populationResponse: HttpResponse<any>;
    allSelectedOnPage: boolean;
    selectedIds: number[] = [];

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor(
        public locationSizeOverviewDataService: LocationSizeOverviewDataService,
        public locationSizeOverviewService: LocationSizeOverviewService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public locationSizeSpecificFiltersService: LocationSizeSpecificFiltersService,
        private readonly locationSizeDataMappingService: LocationSizeDataMappingService,
        private userFiltersService: UserFiltersService,
        public helperService: HelperService,
        private cdr: ChangeDetectorRef,
        private dialog: MatDialog,
        private datePipe: DatePipe,
        private alertService: AlertService,
        private accountService: AccountService,
        private unitConversionPipe: UnitConversionPipe,
        private router: Router
    ) {
        this.extractCurrentNavigation();
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.showInactive = false;
        this.filters = new LocationSizeOverviewFilters();
    }

    ngOnInit() {
        this.listenToPeriodChanges();
        this.listenToKpiSelection();
        this.listenToSearchChanges();
        this.listenToTableRefresh();
        this.getUserIdentity();
    }

    listenToPeriodChanges(): void {
        this.locationSizeOverviewDataService
            .getSelectedPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: Date) => {
                this.locationSizeOverviewDataService.setTableParamsSubject(null);
                this.selectedPeriod = resp;
                this.lazyLoad(this.lazyLoadEvent);
            });
    }

    listenToKpiSelection(): void {
        this.locationSizeOverviewDataService
            .getTableParamsSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (!resp) {
                    return;
                }
                this.currentSearch = null;
                this.requestParams = resp;
                this.clearFilters();
            });
    }

    listenToSearchChanges(): void {
        this.locationSizeOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.locationSizeOverviewDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateLocationsTable();
            });
    }

    closeDropdowns($event: any): void {
        this.closeSelectableFields(this.multiselectFilters, $event);
    }

    closeSelectableFields(queryList: QueryList<any>, event?: any) {
        queryList.forEach(field => field.close(event));
    }

    getUserIdentity(): void {
        this.accountService.identity().then((account: User) => {
            this.account = account;
            this.getUserFilters();
        });
    }

    getUserFilters(): void {
        const params = {
            login: this.account.login,
            screenName: this.screenName
        };

        this.userFiltersService.getUserFilters(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.userFilters = {
                ...resp.body,
                screenName: this.screenName,
                filters: JSON.parse(resp.body.filters)
            };

            this.setGridScrollableColumns();
        });
    }

    performSaveOnUserFilters($event): void {
        this.overlayPanelUserFilters.hide();
        const updatedFilters = {
            ...this.userFilters.filters
        };

        Object.keys(updatedFilters).forEach(key => {
            const newFilter = $event.find(filter => filter.field === key);
            updatedFilters[key] = newFilter.isVisible;
        });

        const userFilters = {
            ...this.userFilters,
            login: this.account.login,
            screenName: this.screenName,
            filters: JSON.stringify(updatedFilters)
        };

        this.userFiltersService.saveUserFilters(userFilters).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: resp => {
                this.userFilters = {
                    ...resp.body,
                    filters: JSON.parse(resp.body.filters)
                };

                this.setGridScrollableColumns();
                this.mapMultiselectFilters(this.populationResponse);
                this.onSuccess();
            },
            error: () => {
                this.onError();
            }
        });
    }

    setGridScrollableColumns(): void {
        this.allCols = LOCATION_SIZE_ALL_COLS.filter(
            col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
        );
        if (!!this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.locationFromView = {
                locationId: state.location.id,
                ...state.location
            };
            this.selectedPeriod = state.period;
        }
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateLocationsTable();
    }

    getRequestParams(event?: LazyLoadEvent): any {
        const params: any = {
            size: this.getSize(event),
            ...this.getSearchQuery(),
            ...this.getTotalSqmParam(),
            ...this.getWarningsParam(),
            period: this.getPeriod(),
        };

        this.getFilterParams(params);

        if (!this.showInactive) {
            params.specificFilters = this.locationSizeSpecificFiltersService.addSpecificFilters();
        }
        this.applyPagingAndSorting(event, params);
        return params;
    }

    private getSize(event?: LazyLoadEvent): number | undefined {
        return event ? event.rows : this.lazyLoadEvent?.rows;
    }

    private getSearchQuery(): object {
        return this.currentSearch ? { query: this.currentSearch } : {};
    }

    private getTotalSqmParam(): object {
        return this.requestParams && this.requestParams.totalSqm === null ? { totalSqm: null } : {};
    }

    private getWarningsParam(): object {
        return this.requestParams?.warnings ? { warnings: this.requestParams.warnings } : {};
    }

    private getPeriod(): string | null {
        return this.datePipe.transform(
            this.selectedPeriod || this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date()),
            'dd/MM/yyyy'
        );
    }

    private applyPagingAndSorting(event: LazyLoadEvent | undefined, params: any): void {
        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
            params.page = this.isSearchFilter ? 0 : event.first / event.rows;
            params.page = event.first / event.rows;
            if (!event.sortField) {
                event.sortOrder = -1;
            }
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'id');
            this.isSearchFilter = false;
        } else {
            if (this.lazyLoadEvent && !this.lazyLoadEvent?.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'id');
            this.firstRecord = this.locationsSizeTable.first + 1;
        }
    }

    getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.allCols
            .filter(col => col.filterType === 'text')
            .map(col => col.filterField);
        textFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        });

        const numberFilterFields = this.allCols
            .filter(col => col.filterType === 'number')
            .map(col => col.filterField);
        numberFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[field] = this.unitConversionPipe.transform(this.filters[field], this.unitOfMeasure, SQM_VALUE).toFixed(0);
            }
        });

        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        multiselectFilterFields.forEach((col: IGridColumn) => {
            const field = col.filterField;
            if (this.filters[field]) {
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        });

        const dateRangeFilterFields = this.allCols
            .filter(col => col.filterType === 'dateRange')
            .map(col => col.filterField);
        dateRangeFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[field] = this.filters[field]
                    .filter((date: Date) => !!date)
                    .map((date: Date) => {
                        const [day, month, year] = [
                            date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
                            date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
                            date.getFullYear()
                        ];
                        return [day, month, year].join('/');
                    });
            }
        });
    }

    getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        switch (field) {
            case 'dataAccuracyStatus':
                params.dataAccuracyStatuses = this.filters.dataAccuracyStatus.map(accuracyStatus => accuracyStatus.label);
                break;
            case 'locationType':
                params.locationTypes = this.filters.locationType.map(locationObject => locationObject.label);
                break;
            case 'locationStatus':
                params.locationStatuses = this.filters.locationStatus.map(locationObject => locationObject.label);
                break;
            case 'reportingActiveStatus':
                params.reportingActiveStatuses = this.filters?.reportingActiveStatus?.map(activeStatus => activeStatus?.label);
                break;
        }
    }

    getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    hasEmptyFilters(): boolean {
        const emptyFilters = new LocationSizeOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    refreshTable(): void {
        this.locationsSizeTable.first = 0;
        this.lazyLoadEvent.first = 0;
        this.locationSizeOverviewDataService.setTableRowsRefresh('refreshFromToggle');
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                period: this.datePipe.transform(this.selectedPeriod || this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date()), 'dd/MM/yyyy'),
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...(requestParams.totalSqm === null ? { totalSqm: null } : {}),
                ...(this.requestParams?.warnings ? { warnings: this.requestParams.warnings } : {}),
                ...{ ids: this.selectedIds || [] }
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
            showInactive: this.showInactive
        };
        this.getFilterParams(tableData.exportParams);
        this.locationSizeOverviewDataService.setExportDataSubject(tableData);
    }

    populateLocationsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationSizeOverviewService
            .filterLocations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.tableRows = resp.body['locations'].content.map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.body['locations']['totalElements'];
                    this.firstRecord = this.locationsSizeTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.populationResponse = resp;
                    this.mapMultiselectFilters(this.populationResponse);
                    this.allSelectedOnPage = this.allOnPageAreSelected();
                    this.emitTableData();
                    this.locationSizeOverviewDataService.setCloseRightPanel();
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                    if (this.locationFromView) {
                        this.selectLocation(this.locationFromView, RIGHT_PANEL_OPENING_MODS.VIEW);
                        delete this.locationFromView;
                    }
                },
                error: () => {this.loading$.next(false);}
        });
    }

    onError(): void {
        this.alertService.error('Filters could not pe updated.');
    }

    onSuccess(): void {
        this.alertService.success('Filters have been successfully saved!');
    }

    mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');

        multiselectColumns.forEach((column: IGridColumn) => {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            if (column.type === 'object') {
                this.mapObjectMultiselectFilters(column, responseValues);
            } else {
                this.mapSimpleMultiselectFilters(column, responseValues);
            }
        });
    }

    mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
        }
    }

    mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
        }
    }

    getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        switch (field) {
            case 'dataAccuracyStatus':
                return getValuesFromConstant(DATA_ACCURACY_STATUS);
            case 'locationType':
                return getValuesFromConstant(LOCATION_TYPES);
            case 'locationStatus':
                return getValuesFromConstant(LOCATION_STATUS);
            case 'region':
                return resp.body.dropdowns.regions;
            case 'subregion':
                return resp.body.dropdowns.subregions;
            case 'country':
                return resp.body.dropdowns.countries;
            case 'company':
                return resp.body.dropdowns.companies;
            case 'reportingActiveStatus':
                return resp?.body?.dropdowns?.reportingActiveStatuses;
        }
        return null;
    }

    setLabelOnAllFields(gridRow: ILocationSizeGeneralInfo): ILocationSizeGeneralInfo {
        return {
            ...gridRow,
            company: gridRow.company
                ? { ...gridRow.company, label: this.helperService.setLabelOnEntity(gridRow.company, ['code', 'name']) }
                : {},
            country: gridRow.country
                ? { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) }
                : {},
            region: gridRow.company.region
                ? { ...gridRow.company.region, label: this.helperService.setLabelOnEntity(gridRow.company.region, ['code', 'name'], 'shortName') }
                : {},
            subregion: gridRow.company.subregion
                ? { ...gridRow.company.subregion, label: this.helperService.setLabelOnEntity(gridRow.company.subregion, ['code', 'name'], 'shortName') }
                : {},
            operation: gridRow.operation
                ? { ...gridRow.operation, label: this.helperService.setLabelOnEntity(gridRow.operation, ['code', 'name']) }
                : {},
            airport: gridRow.airport
                ? { ...gridRow.airport, label: this.helperService.setLabelOnEntity(gridRow.airport, ['iata', 'name']) }
                : {},
            terminal: gridRow.terminal
                ? { ...gridRow.terminal, label: this.helperService.setLabelOnEntity(gridRow.terminal, ['code', 'name']) }
                : {},
            totalSqm: gridRow.totalSqm || 0,
            totalBackOfHouseSqm: gridRow.totalBackOfHouseSqm || 0,
            totalFrontOfHouseSqm: gridRow.totalFrontOfHouseSqm || 0,
            determinedClass: this.getClassByDataAccuracyStatus(gridRow)
        };
    }

    getClassByDataAccuracyStatus(gridRow: ILocationSizeGeneralInfo): string {
        const status = gridRow.dataAccuracyStatus = gridRow.dataAccuracyStatus || DATA_ACCURACY_STATUS.UNVERIFIED;
        switch (status) {
            case DATA_ACCURACY_STATUS.UNVERIFIED:
                return 'unverified';
            case DATA_ACCURACY_STATUS.ESTIMATED:
                return 'estimated';
            case DATA_ACCURACY_STATUS.VERIFIED:
                return 'verified';
            default:
                return '';
        }
    }

    rowTrackById = (index: number, item: any) => item.id;

    isRowSelected(location: ILocationSizeGeneralInfo): boolean {
        return this.selectedIds.indexOf(location.locationId) !== -1;
    }

    selectItem(event: MatCheckboxChange, location: ILocationSizeGeneralInfo): void {
        const index = this.selectedIds.indexOf(location.locationId);

        if (index === -1 && event.checked) {
            this.selectedIds.push(location.locationId);
        } else if (index !== -1 && !event.checked) {
            this.selectedIds.splice(index, 1);
        }
        this.allSelectedOnPage = this.allOnPageAreSelected();
        this.emitTableData();
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        this.allSelectedOnPage = event.checked;
        this.tableRows.forEach(location => {
            this.selectItem(event, location);
        });
    }

    allOnPageAreSelected(): boolean {
        if (!this.selectedIds.length) {
            return false;
        }
        return this.tableRows.every(location => this.selectedIds.includes(location.locationId));
    }

    resetSelectedLocations(): void {
        this.selectedIds = [];
        this.allSelectedOnPage = false;
    }

    clearFilters(): void {
        this.filters = new LocationSizeOverviewFilters();
        this.locationsSizeTable?.reset();
        this.clearColumnFilters();
    }

    clearColumnFilters(): void {
        this.multiselectFilters?.forEach(filter => {
            filter.value = [];

        });
    }

    isEditDisabled(): boolean {
        return this.isSelectedPeriodInThePast() || this.isSelectedPeriodMoreThanAYearInAdvance();
    }

    isSelectedPeriodInThePast(): boolean {
        const selectedPeriod = moment(this.selectedPeriod).toDate() || getFirstDayOfMonth(new Date());
        const currentPeriod = getFirstDayOfMonth(new Date());

        resetTime(currentPeriod);
        resetTime(selectedPeriod);

        return selectedPeriod < currentPeriod;
    }

    isSelectedPeriodMoreThanAYearInAdvance(): boolean {
        const selectedPeriod = moment(this.selectedPeriod).toDate() || getFirstDayOfMonth(new Date());
        const currentPeriod = getFirstDayOfMonth(new Date());
        resetTime(currentPeriod);
        resetTime(selectedPeriod);
        currentPeriod.setFullYear(currentPeriod.getFullYear() + 1);
        return selectedPeriod > currentPeriod;
    }

    getEditTooltip(): string {
        if (this.isSelectedPeriodInThePast()) {
            return 'Editing in the past is not allowed';
        } else if (this.isSelectedPeriodMoreThanAYearInAdvance()) {
            return 'Editing more than a year in advance is not allowed.';
        }
        return 'Edit Location Size';
    }

    selectLocation(location: ILocationSizeGeneralInfo, openingMode: string): void {
        if (this.isEditDisabled() && openingMode === RIGHT_PANEL_OPENING_MODS.EDIT) {
            let message: string;
            if (this.isSelectedPeriodInThePast()) {
                message = 'Editing in the past is not allowed';
            } else if (this.isSelectedPeriodMoreThanAYearInAdvance()) {
                message = 'Editing more than a year in advance is not allowed.';
            }
            this.triggerSnackBar(message);
            return;
        }

        if (this.isRightPanelInEditMode()) {
            this.closeRightPanel().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                if (resp) {
                    this.deactivateLock(this.rightPanelLocation);
                    this.initialisePanel(openingMode, location);
                }
            });
        } else {
            this.initialisePanel(openingMode, location);
        }
    }

    triggerSnackBar(message: string) {
        this.helperService.triggerSnackBar(message, 5, 'dismissable');
    }

    initialisePanel(openingMode: string, location: ILocationSizeGeneralInfo): void {
        this.rightPanelOpeningMode = openingMode;
        if (this.isRightPanelInEditMode()) {
            this.activateLock(location).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                next: (resp: HttpResponse<string>) => {
                    this.openRightPanel(location, openingMode);
                },
                error: (err) => {
                    if (err?.status === 400) {
                        const errorMessage = JSON.parse(err.error);
                        const message = errorMessage.message;
                        this.displayLockMessage(message);
                        this.rightPanelOpeningMode = null;
                    }
                }
            });
        } else {
            this.openRightPanel(location, openingMode);
        }
    }

    displayLockMessage(message: string): void {
        this.dialog.open(RightPanelLockDialogComponent, {
            data: {
                message
            },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    isRightPanelInEditMode(): boolean {
        return this.rightPanelOpeningMode === RIGHT_PANEL_OPENING_MODS.EDIT;
    }

    activateLock(location: ILocationSizeGeneralInfo): Observable<HttpResponse<string>> {
        const params = {
            locationId: location.locationId,
            period: this.datePipe.transform(this.selectedPeriod || getFirstDayOfMonth(new Date()), 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.activateLock(params);
    }

    deactivateLock(location: ILocationSizeGeneralInfo): void {
        const params = {
            locationId: location.locationId,
            period: this.datePipe.transform(this.selectedPeriod || getFirstDayOfMonth(new Date()), 'dd/MM/yyyy')
        };
        this.locationSizeOverviewService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    }

    openRightPanel(location: ILocationSizeGeneralInfo, openingMode: string): void {
        const panelData = {
            location,
            openingMode,
            period: this.selectedPeriod || getFirstDayOfMonth(new Date())
        };
        this.onRightPanelOpen.emit(panelData);
    }

    closeRightPanel(): Observable<boolean> {
        return this.dialog
            .open(DiscardChangesDialogComponent, {
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed();
    }
}
