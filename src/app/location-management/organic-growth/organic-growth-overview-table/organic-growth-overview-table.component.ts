import {
    AfterContentChecked,
    AfterViewChecked,
    ChangeDetectorRef,
    Component,
    DestroyRef,
    EventEmitter,
    HostListener,
    inject,
    OnInit,
    Output,
    QueryList,
    ViewChild,
    ViewChildren
} from '@angular/core';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { CONFIRMATION_OPTIONS } from 'app/location-management/utils/constants/binary-options.constants';
import { ITEMS_PER_PAGE } from '../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';

import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { ORGANIC_GROWTH_ALL_COLUMNS } from './organic-growth-overview-table.constants';
import { OrganicGrowthPermissionsService } from 'app/location-management/utils/organic-growth-permissions.service';
import {
    IOrganicGrowthGeneralInfo,
    IPanel,
    IPopulationType,
    IRequestParameter
} from 'app/location-management/models/organic-growth-general-info.model';
import { ILocationOverviewFilters, LocationOverviewFilters } from 'app/location-management/models/location-overview-filters.model';
import { MultiSelect } from 'primeng/multiselect';
import { Router } from '@angular/router';
import { LocationFormService } from 'app/location-management/utils/location-form.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { UserFiltersService } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import { User } from 'app/location-management/utils/models/user.model';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { IUserFilters } from 'app/location-management/models/user-filters.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/location-management/utils/constants/menu-options.constants';
import { FormControl } from '@angular/forms';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { MatDialog } from '@angular/material/dialog';
import { OrganicGrowthReviewDialogComponent } from '../organic-growth-review-dialog/organic-growth-review-dialog.component';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-organic-growth-overview-table',
    templateUrl: './organic-growth-overview-table.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class OrganicGrowthOverviewTableComponent implements OnInit, AfterViewChecked, AfterContentChecked {
    @ViewChild('organicGrowthTable') organicGrowthTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;
    @Output() onRightPanelOpen = new EventEmitter<IPanel>();
    @Output() onRightPanelClose = new EventEmitter<void>();

    isOrganicGrowthMember: boolean;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    ROWS_PER_PAGE_OPTIONS = 20;
    allCols: IGridColumn[] = [];
    tableRows: IOrganicGrowthGeneralInfo[] = [];
    gridFrozenWidth;
    loading$ = new BehaviorSubject<boolean>(false);

    filters: ILocationOverviewFilters;
    locationStatusOptions: string[];
    ogScopes: string[];
    adjustmentReasonCodes: string[];
    adjustmentReasonDescriptions: string[];
    exclusionOptions: boolean[];
    isSearchFilter: boolean;

    requestParams: any;
    currentSearch: string;
    currentPeriodId: number;
    currentFilterType: number;
    warnings: boolean;
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;

    lazyLoadEvent: LazyLoadEvent;
    userFilters: IUserFilters;
    account: User;
    isScrollable: boolean;
    screenName = LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH;
    populationResponse: IPopulationType;
    minNumberOfScrollableColumns = 2;
    showDiscrepanciesControl: FormControl;
    showDiscrepanciesDefaultValue = true;
    panelData: IPanel;
    allSelectedOnPage: boolean;
    selectedIds: number[] = [];
    readonly exclusionOptionsDropdown = 'exclusionOptions';
    readonly isIncluded = 'isIncluded';

    private readonly destroyRef = inject(DestroyRef);


    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor(
        private readonly cdr: ChangeDetectorRef,
        public helperService: HelperService,
        private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
        private readonly organicGrowthOverviewDataService: OrganicGrowthOverviewDataService,
        private readonly organicGrowthPermissionsService: OrganicGrowthPermissionsService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        private readonly userFiltersService: UserFiltersService,
        private readonly locationFormService: LocationFormService,
        private readonly alertService: AlertService,
        private readonly accountService: AccountService,
        private readonly dialog: MatDialog,
        private readonly router: Router
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.extractCurrentNavigation();
    }

    ngOnInit() {
        this.checkIfUserIsOrganicGrowthMember();
        this.listenToTableRefresh();
        this.listenToSearchChanges();
        this.listenToPeriodChanges();
        this.listenToFilterTypeChanges();
        this.listenToScrollableBodyEvents();
        this.getUserIdentity();
        this.instantiateFormControl();
        this.setControlForDefaultValue();
        this.listenToDiscrepanciesChanges();
        this.listenToTableDataChanges();
        this.filters = new LocationOverviewFilters();
        if (this.panelData) {
            this.openRightPanel(this.panelData.id, this.panelData.mode);
        }
    }

    private checkIfUserIsOrganicGrowthMember(): void {
        this.isOrganicGrowthMember = this.organicGrowthPermissionsService.isGuest() || this.organicGrowthPermissionsService.isContributor();
    }

    private instantiateFormControl(): void {
        this.showDiscrepanciesControl = new FormControl();
    }

    private setControlForDefaultValue(): void {
        this.showDiscrepanciesControl.setValue(this.showDiscrepanciesDefaultValue);
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.panelData = state.organicGrowthPanelData;
        }
    }

    listenToDiscrepanciesChanges(): void {
        this.showDiscrepanciesControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.resetSelectedOrganicGrowths();
            this.clearFilters();
        });
    }

    private listenToScrollableBodyEvents(): void {
        setTimeout(() => {
            const tableBodies = document.getElementsByClassName('ui-table-scrollable-body');
            const scrollableBody = tableBodies[1];
            if (!scrollableBody) {
                return;
            }
            scrollableBody.addEventListener('scroll', event => {
                this.closeDropdowns(event);
            });
        });
    }

    private closeDropdowns($event: any): void {
        this.locationFormService.closeSelectableFields(this.multiselectFilters, $event);
    }

    listenToTableDataChanges(): void {
        this.organicGrowthOverviewDataService.getTableData().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                if (!this.panelData) {
                    this.onRightPanelClose.next();
                }
                delete this.panelData;
            }
        });
    }

    private getUserIdentity(): void {
        this.accountService.identity().then((account: User) => {
            this.account = account;
            this.getUserFilters();
        });
    }

    private getUserFilters(): void {
        const params = {
            login: this.account.login,
            screenName: this.screenName
        };

        this.userFiltersService.getUserFilters(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.userFilters = {
                ...resp.body,
                screenName: this.screenName,
                filters: resp?.body?.filters ? JSON.parse(resp.body.filters) : {}
            };

            this.setGridScrollableColumns();
        });
    }

    saveUserFilters($event): void {
        this.overlayPanelUserFilters.hide();
        const newFilters = { ...this.userFilters.filters as Object };
        Object.keys(newFilters).forEach(key => {
            const newFilter = $event.find(filter => filter.field === key);
            newFilters[key] = !!newFilter.isVisible;
        });

        const userFilters = {
            ...this.userFilters,
            login: this.account.login,
            screenName: this.screenName,
            filters: JSON.stringify(newFilters)
        };

        this.userFiltersService.saveUserFilters(userFilters)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.userFilters = {
                    ...resp.body,
                    filters: JSON.parse(resp?.body?.filters),
                };

                this.setGridScrollableColumns();
                this.mapMultiselectFilters(this.populationResponse);
                this.onSuccess();
            },
            error: (err: any) => {
                this.onError();
            }
        });
    }

    setGridScrollableColumns(): void {
        this.allCols = ORGANIC_GROWTH_ALL_COLUMNS.filter(
            col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
        );
        if (this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    onError(): void {
        this.alertService.error('Filters could not pe updated.');
    }

    onSuccess(): void {
        this.alertService.success('Filters have been successfully saved!');
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterContentChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        if (this.currentPeriodId && this.currentFilterType) {
            this.populateOrganicGrowthsTable();
        }
    }

    listenToSearchChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams && !!this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToPeriodChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams && !!this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentPeriodId = resp.id;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToFilterTypeChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentFilterType()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams && !!this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentFilterType = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.organicGrowthOverviewDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateOrganicGrowthsTable();
            });
    }

    resetSelectedOrganicGrowths(): void {
        this.selectedIds = [];
        this.allSelectedOnPage = false;
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        this.allSelectedOnPage = event.checked;
        this.tableRows
            .forEach(organicGrowth => {
                this.selectItem(event, organicGrowth);
            });
    }

    selectItem(event: MatCheckboxChange, organicGrowth: IOrganicGrowthGeneralInfo): void {
        const index = this.selectedIds.indexOf(organicGrowth.id);

        if (index === -1 && event.checked) {
            this.selectedIds = this.selectedIds.concat(organicGrowth.id);
        } else if (index !== -1 && !event.checked) {
            this.selectedIds = this.selectedIds.filter(id => id != organicGrowth.id);
        }
        this.allSelectedOnPage = this.allOnPageAreSelected();
        this.emitTableData();
    }

    allOnPageAreSelected(): boolean {
        if (!this.selectedIds.length) {
            return false;
        }
        return this.tableRows.every(organicGrowth => this.selectedIds.includes(organicGrowth.id));
    }

    isRowSelected(organicGrowth: IOrganicGrowthGeneralInfo): boolean {
        return this.selectedIds.indexOf(organicGrowth.id) !== -1;
    }

    openRightPanel(id: number, mode: string) {
        const panelData = {
            id,
            mode
        };
        this.onRightPanelOpen.emit(panelData);
    }

    openReviewDialog(organicGrowthData: IOrganicGrowthGeneralInfo): void {
        this.dialog.open(OrganicGrowthReviewDialogComponent, {
            data: organicGrowthData,
            width: '700px'
        });
    }

    getRequestParams(event?: LazyLoadEvent) {
        const params: any = {
            periodId: this.currentPeriodId,
            size: event ? event.rows : this.lazyLoadEvent?.rows,
            showDiscrepancies: this.showDiscrepanciesControl?.value,
            ...(this.currentFilterType ? { filterType: this.currentFilterType } : {}),
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.warnings ? { warnings: !!this.warnings } : {})
        };

        this.getFilterParams(params);
        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
            params.page = this.isSearchFilter ? 0 : event.first / event.rows;
            params.page = event.first / event.rows;
            if (!event.sortField) {
                event.sortOrder = -1;
            }
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'lastModifiedDate');
            this.isSearchFilter = false;
        } else {
            if (this.lazyLoadEvent && !this.lazyLoadEvent?.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'createdDate');
            this.firstRecord = this.organicGrowthTable?.first + 1;
        }

        return params;
    }

    private getFilterParams(params: any): void {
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

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        switch (field) {
            case 'locationStatus':
                params.locationStatuses = this.filters.locationStatus.map(locationObject => locationObject.label);
                break;
            default:
                if (field === this.exclusionOptionsDropdown) {
                    params[field] = this.filters[field]?.map(fieldObject => this.negateYesNoLabels(fieldObject.label));
                } else {
                    params[field] = this.filters[field]?.map(fieldObject => fieldObject.label);
                }
                break;
        }
    }

    private negateYesNoLabels(label: string): string {
        return label === CONFIRMATION_OPTIONS.YES ? CONFIRMATION_OPTIONS.NO : CONFIRMATION_OPTIONS.YES;
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    hasEmptyFilters(): boolean {
        const emptyFilters = new LocationOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    refreshTable(): void {
        this.organicGrowthTable.first = 0;
        this.lazyLoadEvent.first = 0;
        this.organicGrowthOverviewDataService.setTableRowsRefresh('refreshFromToggle');
    }

    emitTableData(): void {
        const tableData: IRequestParameter = {
            exportParams: this.requestParams,
            gridHasRows: this.tableRows && !!this.tableRows.length,
            ids: this.selectedIds
        };
        this.getFilterParams(tableData.exportParams);
        this.organicGrowthOverviewDataService.setTableData(tableData);
    }

    private populateOrganicGrowthsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.organicGrowthOverviewService.filterOrganicGrowths(this.requestParams)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(
            {
                next: resp => {
                    this.tableRows = resp.organicGrowths.content.map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.organicGrowths.totalElements;
                    this.firstRecord = this.organicGrowthTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.populationResponse = resp;
                    this.mapMultiselectFilters(this.populationResponse);
                    this.emitTableData();
                    this.allSelectedOnPage = this.allOnPageAreSelected();
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private mapMultiselectFilters(resp: IPopulationType): void {
        const multiselectColumns = this.allCols
            .filter(col => col.filterType === 'multiselect');

        multiselectColumns.forEach((column: IGridColumn) => {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            if (column.type === 'object') {
                this.mapObjectMultiselectFilters(column, responseValues);
            } else {
                this.mapSimpleMultiselectFilters(column, responseValues);
            }
        });
    }

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: string[] | boolean[]): void {
        if (
            (!this.filters[column.filterField]?.length || !this[column.filterOptions]) &&
            responseValues
        ) {
            this[column.filterOptions] = responseValues.map((value: (string | boolean), index: number) => ({
                id: index, label: (typeof value === 'boolean' && column.type === 'boolean') ? YesNoPipe.prototype.transform(!value) : value
            }));
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (
            (!this.filters[column.filterField]?.length || !this[column.filterOptions]) &&
            responseValues
        ) {
            if (column.labelComposition && column.labelComposition.length === 3) {
                const shortName = column.labelComposition.pop();
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition, shortName);
            } else {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            }
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: IPopulationType): string[] | boolean[] {
        switch (field) {
            case 'locationStatus':
                return resp.dropdowns?.locationStatuses ? resp.dropdowns.locationStatuses : [];
            case 'isInScope':
                return resp.dropdowns?.ogScopes ? resp.dropdowns.ogScopes : [];
            case 'adjustmentReasonCode':
                return resp.dropdowns?.adjustmentReasonCodes ? resp.dropdowns.adjustmentReasonCodes : [];
            case 'adjustmentReasonDescription':
                return resp.dropdowns?.adjustmentReasonDescriptions ? resp.dropdowns.adjustmentReasonDescriptions : [];
            case this.isIncluded:
                return resp.dropdowns?.exclusionOptions ? resp.dropdowns.exclusionOptions : [];
            case 'ogStatus':
                return resp.dropdowns?.ogStatuses ? resp.dropdowns.ogStatuses : [];
        }
        return null;
    }

    private setLabelOnAllFields(gridRow: IOrganicGrowthGeneralInfo): IOrganicGrowthGeneralInfo {
        return {
            ...gridRow,
            ...gridRow.location,
            globalName: gridRow.location.globalShopName,
            globalCode: gridRow.location.globalShopCode,
            adjustmentReasonCode: gridRow.reason ? gridRow.reason.adjustmentReasonCode : null,
            adjustmentReasonDescription: gridRow.reason ? gridRow.reason.adjustmentReasonDescription : null,
            ogComments: gridRow.ogComments
        };
    }

    rowTrackById = (index: number, item: any) => {
        return item.organicGrowthId;
    };

    clearFilters(): void {
        this.resetSelectedOrganicGrowths();
        this.filters = new LocationOverviewFilters();
        this.organicGrowthTable.reset();
        this.clearColumnFilters();
    }

    clearColumnFilters(): void {
        this.multiselectFilters.forEach(filter => {
            filter.value = null;
        });
    }
}