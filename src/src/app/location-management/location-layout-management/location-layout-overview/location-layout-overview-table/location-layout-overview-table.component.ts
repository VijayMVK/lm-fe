import {
    AfterContentChecked,
    AfterViewChecked,
    ChangeDetectorRef,
    Component,
    DestroyRef,
    HostListener,
    inject,
    OnInit,
    QueryList,
    ViewChild,
    ViewChildren
} from '@angular/core';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';

import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { LOCATION_LAYOUT_ALL_COLUMNS } from './location-layout-overview-table.constants';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { ILocationLayoutGeneralInfo } from 'app/location-management/models/location-layout-general-info.model';
import {
    getValuesFromConstant,
    ILocationOverviewFilters,
    LocationOverviewFilters
} from 'app/location-management/models/location-overview-filters.model';
import { MultiSelect } from 'primeng/multiselect';
import { Router } from '@angular/router';
import { ICluster } from 'app/location-management/models/cluster.model';
import { IDivision } from 'app/location-management/utils/models/division.model';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { LocationFormService } from 'app/location-management/utils/location-form.service';
import { LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { UserFiltersService } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import { User } from 'app/location-management/utils/models/user.model';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { IUserFilters } from 'app/location-management/models/user-filters.model';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { OverlayPanel } from 'primeng/overlaypanel';
import { LocationLayoutSpecificFiltersService } from '../location-layout-specific-filters.service';
import { LAYOUT_STATUS, extractCustomErrorMessageFromBlob } from 'app/location-management/utils/location-layout-general.constants';
import { SHOP_COMPLETE_STATUS } from 'app/location-management/utils/location-management-general.constants';
import { ShareLayoutDialogComponent } from './share-layout-dialog/share-layout-dialog.component';
import { BYTES, MEGA_BYTES } from 'app/location-management/utils/file-size.constants';
import { LocationLayoutUtilsService } from '../../location-layout-utils.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { HttpLocationCustomError } from 'app/location-management/models/http-location-custom-error.model';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view/location-layout-edit-view-data.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { MatDialog } from '@angular/material/dialog';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-location-layout-overview-table',
    templateUrl: './location-layout-overview-table.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutOverviewTableComponent implements OnInit, AfterViewChecked, AfterContentChecked {
    @ViewChild('locationLayoutsTable') locationLayoutsTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;

    isLocationLayoutMember: boolean;

    rowsPerPage: number;
    totalRecords: number;
    totalSelectableRecords: number;
    firstRecord: number;
    lastRecord: number;
    allCols: IGridColumn[] = [];
    tableRows: ILocationLayoutGeneralInfo[] = [];
    gridFrozenWidth;
    showInactive: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    filters: ILocationOverviewFilters;
    locationTypeOptions: any[];
    approvalStatuses: string[];
    cads: string[];
    fileTypes: string[];
    layoutStatuses: string[];
    layoutYns: string[];
    regions: IRegion[];
    subregions: IRegion[];
    clusterOptions: ICluster[];
    divisionOptions: IDivision[];
    countryOptions: ICountry[];
    companyOptions: ICompany[];
    locationStatusOptions: string[];
    isSearchFilter: boolean;

    requestParams: any;
    currentSearch: string;
    kpiStatusList: string[];
    warnings: boolean;

    allSelectedOnPage: boolean;
    selectedIds: number[] = [];

    lazyLoadEvent: LazyLoadEvent;
    userFilters: IUserFilters;
    account: User;
    isScrollable: boolean;
    screenName = 'Location Layout Overview';
    populationResponse: HttpResponse<any>;
    private readonly destroyRef = inject(DestroyRef);

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor(
        private readonly cdr: ChangeDetectorRef,
        public helperService: HelperService,
        private readonly locationLayoutOverviewService: LocationLayoutOverviewService,
        private readonly locationLayoutOverviewDataService: LocationLayoutOverviewDataService,
        private readonly locationLayoutPermissionsService: LocationLayoutPermissionsService,
        private readonly overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationLayoutSpecificFiltersService: LocationLayoutSpecificFiltersService,
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        private readonly locationLayoutUtilsService: LocationLayoutUtilsService,
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly userFiltersService: UserFiltersService,
        private readonly locationFormService: LocationFormService,
        private readonly alertService: AlertService,
        private readonly accountService: AccountService,
        private readonly dialog: MatDialog,
        private readonly router: Router
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.showInactive = false;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.LOCATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.checkIfUserIsLocationLayoutMember();
        this.listenToTableRefresh();
        this.listenToSearchChanges();
        this.listenToScrollableBodyEvents();
        this.getUserIdentity();
        this.filters = new LocationOverviewFilters();
    }

    private checkIfUserIsLocationLayoutMember(): void {
        this.isLocationLayoutMember =
            this.locationLayoutPermissionsService.isManager() || this.locationLayoutPermissionsService.isContributor();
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

        this.userFiltersService
            .getUserFilters(params)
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
        const filters: Object = this.userFilters.filters;
        const newFilters = { ...filters};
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

        this.userFiltersService
            .saveUserFilters(userFilters)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.userFilters = {
                        ...resp.body,
                        filters: JSON.parse(resp.body.filters)
                    };

                    this.setGridScrollableColumns();
                    this.mapMultiselectFilters(this.populationResponse);
                    this.onSuccess();
                },
                error: (err) => {
                    this.onError();
                }
            });
    }

    setGridScrollableColumns(): void {
        this.allCols = [...LOCATION_LAYOUT_ALL_COLUMNS].filter(
            col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
        );
        if (!!this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    onError(): void {
        this.alertService.error('Filters could not be updated.');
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
        this.checkSessionStorage();
        this.populateLocationLayoutsTable();
    }

    listenToSearchChanges(): void {
        this.locationLayoutOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (this.requestParams.preventDeletingFilters) {
                    delete this.requestParams.preventDeletingFilters;
                    return;
                }
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.locationLayoutOverviewDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(successMessage => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateLocationLayoutsTable();
            });
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };

        this.getFilterParams(params);
        if (!this.showInactive) {
            params.specificFilters = this.locationLayoutSpecificFiltersService.addSpecificFilters();
        }
        if (event) {
            if (this.isSearchFilter) {
                event.first = 0;
            }
            params.page = this.isSearchFilter ? 0 : event.first / event.rows;
            params.page = event.first / event.rows;
            if (!event.sortField) {
                event.sortOrder = -1;
            }
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'createdDate');
            this.isSearchFilter = false;
        } else {
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, this.lazyLoadEvent.sortOrder, 'createdDate');
            this.firstRecord = this.locationLayoutsTable.first + 1;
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
            case 'locationType':
                params.locationTypes = this.filters.locationType.map(locationObject => locationObject.label);
                break;
            case 'locationStatus':
                params.locationStatuses = this.filters.locationStatus.map(locationObject => locationObject.label);
                break;
            case 'fileTypes':
                params.fileTypes = this.filters.fileTypes.map(fileType => fileType.label);
                break;
            default:
                params[field] = this.filters[field].map(fieldObject => fieldObject.label);
                break;
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new LocationOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    refreshTable(): void {
        this.locationLayoutsTable.first = 0;
        this.lazyLoadEvent.first = 0;
        this.locationLayoutOverviewDataService.setTableRowsRefresh('refreshFromToggle');
    }

    performFilterSearch($event, col, filterType): void {
        this.resetSelectedLocations();
        this.locationLayoutsTable.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(requestParams.specificFilters ? { specificFilters: requestParams.specificFilters } : null),
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...{ ids: this.selectedIds || [] }
            },
            gridHasRows: this.tableRows && !!this.tableRows.length
        };
        this.getFilterParams(tableData.exportParams);
        this.locationLayoutOverviewDataService.setTableData(tableData);
    }

    private populateLocationLayoutsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationLayoutOverviewService
            .filterLocations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['locationLayouts'].content.map(row => this.setLabelOnAllFields(row));
                        this.totalRecords = resp.body['locationLayouts']['totalElements'];
                        this.firstRecord = this.locationLayoutsTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.populationResponse = resp;
                        this.totalSelectableRecords = resp.body['numberOfSelectableLocationLayouts'];
                        this.mapMultiselectFilters(this.populationResponse);
                        this.allSelectedOnPage = this.allOnPageAreSelected();
                        this.loading$.next(false);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => {this.loading$.next(false);}   
                }
            );
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = LOCATION_LAYOUT_ALL_COLUMNS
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

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (
            (!this.filters[column.filterField]?.length || !this[column.filterOptions]) &&
            responseValues
        ) {
            this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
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

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        const options = this.getFieldOptions(field, resp);
        return options || [];
    }
    
    private getFieldOptions(field: string, resp: any): any[] | null {
        const fieldToOptionsMap = {
            'locationType': getValuesFromConstant(LOCATION_TYPES),
            'region': resp.body.regionOptions,
            'subregion': resp.body.subregionOptions,
            'cluster': resp.body.companyOptions,
            'division': resp.body.companyOptions,
            'country': resp.body.countryOptions,
            'company': resp.body.companyOptions,
            'layoutYN': resp.body.layoutYnOptions,
            'fileType': resp.body.fileTypeOptions,
            'versionLayoutStatus': resp.body.layoutStatusOptions,
            'cad': resp.body.cadOptions,
            'approvalStatus': resp.body.approvalStatusOptions,
            'locationStatus': resp.body.locationStatusOptions,
        };
    
        return fieldToOptionsMap[field] || null;
    }   

    private setLabelOnAllFields(gridRow: ILocationLayoutGeneralInfo): ILocationLayoutGeneralInfo {
        return {
            ...gridRow,
            company: { ...gridRow.company, label: this.helperService.setLabelOnEntity(gridRow.company, ['code', 'name']) },
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
            division: { ...gridRow.division, label: this.helperService.setLabelOnEntity(gridRow.division, ['code', 'name']) },
            region: {
                ...gridRow.company.region,
                label: this.helperService.setLabelOnEntity(gridRow.company.region, ['code', 'name'], 'shortName')
            },
            subregion: {
                ...gridRow.company.subregion,
                label: this.helperService.setLabelOnEntity(gridRow.company.subregion, ['code', 'name'], 'shortName')
            },
            cluster: { ...gridRow.cluster, label: this.helperService.setLabelOnEntity(gridRow.cluster, ['code', 'name']) },
            operation: { ...gridRow.operation, label: this.helperService.setLabelOnEntity(gridRow.operation, ['code', 'name']) },
            airport: { ...gridRow.airport, label: this.helperService.setLabelOnEntity(gridRow.airport, ['iata', 'name']) },
            terminal: { ...gridRow.terminal, label: this.helperService.setLabelOnEntity(gridRow.terminal, ['code', 'name']) },
            city: { ...gridRow.city, label: this.helperService.setLabelOnEntity(gridRow.city, ['name']) },
            branch: { ...gridRow.branch, label: this.helperService.setLabelOnEntity(gridRow.branch, ['code', 'name']) },
            backOffice: { ...gridRow.backOffice, label: this.helperService.setLabelOnEntity(gridRow.backOffice, ['codeSmall', 'name']) },
            localSellingCurrency: {
                ...gridRow.localSellingCurrency,
                label: this.helperService.setLabelOnEntity(gridRow.localSellingCurrency, ['code', 'description'])
            },
            localReportingCurrency: {
                ...gridRow.localReportingCurrency,
                label: this.helperService.setLabelOnEntity(gridRow.localReportingCurrency, ['code', 'description'])
            }
        };
    }

    rowTrackById = (index: number, item: any) => {
        return item.locationLayoutId;
    };

    isRowSelected(location: ILocationLayoutGeneralInfo): boolean {
        return this.selectedIds.indexOf(location.locationLayoutId) !== -1;
    }

    showWarning(location: ILocationLayoutGeneralInfo): boolean {
        const spaceType = typeof location.totalCommercialSpace;
        const totalSqmType = typeof location.totalSqm;
        return (
            (location.totalCommercialSpace && totalSqmType !== 'number') ||
            (spaceType === 'number' && totalSqmType === 'number' && location.totalSqm !== location.totalCommercialSpace)
        );
    }

    selectItem(event: MatCheckboxChange, location: ILocationLayoutGeneralInfo): void {
        const index = this.selectedIds.indexOf(location.locationLayoutId);

        if (index === -1 && event.checked) {
            this.selectedIds = this.selectedIds.concat(location.locationLayoutId);
        } else if (index !== -1 && !event.checked) {
            this.selectedIds = this.selectedIds.filter(id => id != location.locationLayoutId);
        }
        this.allSelectedOnPage = this.allOnPageAreSelected();
        this.emitTableData();
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        this.allSelectedOnPage = event.checked;
        this.tableRows
            .filter(row => !this.isSelectionDisabled(row))
            .forEach(location => {
                this.selectItem(event, location);
            });
    }

    noAvailableSelections(): boolean {
        const availableSelections = this.tableRows.filter(row => !this.isSelectionDisabled(row));
        return !availableSelections.length;
    }

    allOnPageAreSelected(): boolean {
        const availableSelections = this.tableRows.filter(row => !this.isSelectionDisabled(row));

        if (!this.selectedIds.length || !availableSelections.length) {
            return false;
        }
        return availableSelections.every(location => this.selectedIds.includes(location.locationLayoutId));
    }

    isSelectionDisabled(location: ILocationLayoutGeneralInfo): boolean {
        return !location.locationLayoutId;
    }

    resetSelectedLocations(): void {
        this.selectedIds = [];
        this.allSelectedOnPage = false;
    }

    clearFilters(): void {
        this.filters = new LocationOverviewFilters();
        this.locationLayoutsTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        this.multiselectFilters.forEach(filter => {
            filter.value = null;
        });
    }

    downloadLayoutPackage(): void {
        const params = {
            ids: this.selectedIds
        };

        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);

        this.locationLayoutOverviewService
            .downloadPackage(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.locationLayoutUtilsService.downloadPackage(resp);
                    this.parsingInProgressService.closeParsingInProgressDialog();
                },
                error: (err: HttpErrorResponse) => {
                    extractCustomErrorMessageFromBlob(err).then((customErrorMessage: HttpLocationCustomError) => {
                        this.locationLayoutUtilsService.onErrorDownloadPackage(customErrorMessage);
                        this.parsingInProgressService.closeParsingInProgressDialog();
                    }).catch(() => {
                        this.parsingInProgressService.closeParsingInProgressDialog();
                    });
                }
            });
    }

    isLocationComplete(completeStatus: string): boolean {
        return completeStatus && completeStatus === SHOP_COMPLETE_STATUS.COMPLETE;
    }

    shareLayoutPackage(): void {
        const body = {
            ids: this.selectedIds,
            isPackageLevel: true
        };

        this.locationLayoutEditViewDataService.dialogRef = this.dialog.open(ShareLayoutDialogComponent, {
            data: body,
            width: '600px',
            autoFocus: false,
            restoreFocus: false
        });

        this.locationLayoutEditViewDataService.dialogRef
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => (this.locationLayoutEditViewDataService.dialogRef = null));
    }

    approve(): void {
        const params = {
            newStatus: LAYOUT_STATUS.APPROVED,
            ...{ layoutIds: this.selectedIds || [] }
        };
    
        this.locationLayoutOverviewService
            .updateStatus(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.populateLocationLayoutsTable();
                    this.alertService.success('Selected layout(s) have been successfully approved!');
                },
                error: (err) => {
                    this.alertService.error(err.error?.message || 'Selected layout(s) could not be approved.');
                }
            });
    }    

    hasApprovalAccess(): boolean {
        return this.locationLayoutPermissionsService.isManager();
    }

    private checkSessionStorage(): void {
        if (!this.isObjectInSessionStorage()) {
            return;
        }
        this.readFromSessionStorage();
        this.updateKpiFromSessionStorage();
        this.updateFiltersFromSessionStorage();
        this.updateSortingFromSessionStorage();
        this.updatePaginatorFromSessionStorage();
        this.clearObjectFromSessionStorage();
    }

    private readFromSessionStorage(): void {
        this.requestParams = this.overviewPageSessionStorageService.readFromSessionStorage();
    }

    private writeToSessionStorage(): void {
        const locationModuleKeyWords: string[] = ['locationsLayout'];
        const navigatesInLocationsModule: boolean = locationModuleKeyWords.some(word => this.router.url.includes(word));

        const locationPagesKeyWords: string[] = ['new', 'edit', 'view'];
        const navigatesInLocationsPage: boolean = locationPagesKeyWords.some(word => this.router.url.includes(word));

        if (!navigatesInLocationsModule || !navigatesInLocationsPage) {
            return;
        }
        this.overviewPageSessionStorageService.writeToSessionStorage(this.requestParams);
    }

    private isObjectInSessionStorage(): boolean {
        return this.overviewPageSessionStorageService.isObjectInSessionStorage();
    }

    private updateFiltersFromSessionStorage(): void {
        setTimeout(() => {
            const allColumns = LOCATION_LAYOUT_ALL_COLUMNS;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'location');
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.locationLayoutsTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.locationLayoutsTable, this.requestParams);
    }

    private updateKpiFromSessionStorage(): void {
        if (this.requestParams.warnings) {
            setTimeout(() => {
                this.requestParams.preventDeletingFilters = true;
                this.locationLayoutOverviewDataService.setTableParamsSubject(this.requestParams);
            });
        }
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }
}
