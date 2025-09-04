import {
  AfterContentChecked,
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {BINARY_OPTIONS} from 'app/location-management/utils/constants/binary-options.constants';
import {USER_ROLE_TYPES} from '../../../utils/constants/user-types.constants';
import {ITEMS_PER_PAGE} from '../../../utils/constants/pagination.constants';
import {ICompany} from 'app/location-management/utils/models/company.model';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import {IRegion} from 'app/location-management/utils/models/region.model'
import {ICountry} from 'app/location-management/utils/models/country.model';
import {LazyLoadEvent} from 'primeng/api';
import {Table} from 'primeng/table';
import {BehaviorSubject, Subject} from 'rxjs';
import {takeUntil} from 'rxjs/operators';

import {HttpResponse} from '@angular/common/http';
import {Router} from '@angular/router';
import {User} from 'app/location-management/utils/models/user.model';
import {AccountService} from 'app/location-management/utils/services/account.service';
import {
  UserFiltersService
} from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import {ICluster} from 'app/location-management/models/cluster.model';
import {ILocationGeneralInfo} from 'app/location-management/models/location-general-info.model';
import {
  getValuesFromConstant,
  ILocationOverviewFilters,
  LocationOverviewFilters,
} from 'app/location-management/models/location-overview-filters.model';
import {IUserFilters} from 'app/location-management/models/user-filters.model';
import {LocationFormService} from 'app/location-management/utils/location-form.service';
import {LOCATION_STATUS, LOCATION_TYPES} from 'app/location-management/utils/location-management-form.constants';
import {SIZE_WARNING_TOOLTIP} from 'app/location-management/utils/location-management-messages.constants';
import {
  LocationManagementPermissionsService
} from 'app/location-management/utils/location-management-permissions.service';
import {LOCATION_SESSION_STORAGE} from 'app/location-management/utils/location-management-session-storage.constants';
import {LocationManagementTrackByService} from 'app/location-management/utils/location-management-track-by.service';
import {OverviewPageSessionStorageService} from 'app/location-management/utils/overview-page-session-storage.service';
import {IDivision} from 'app/location-management/utils/models/division.model';
import {AlertService} from 'app/location-management/utils/services/alert.service';
import {HelperService} from 'app/location-management/utils/services/helper.service';
import {MultiSelect} from 'primeng/multiselect';
import {OverlayPanel} from 'primeng/overlaypanel';
import {REQUEST_STATUS, SHOP_COMPLETE_STATUS} from '../../../utils/location-management-general.constants';
import {LocationManagementOverviewDataService} from '../../location-management-overview-data.service';
import {LocationManagementOverviewService} from '../../location-management-overview.service';
import {LOCATION_MANAGEMENT_ALL_COLUMNS} from './location-management-overview-table.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from '../../../../lodash-utils/utils';

@Component({
    selector: 'jhi-location-management-overview-table',
    templateUrl: './location-management-overview-table.component.html',
    styleUrls: ['../../../location-management.scss'],
})
export class LocationManagementOverviewTableComponent implements OnInit, AfterViewChecked, AfterContentChecked, OnDestroy {
    @ViewChild('locationsTable', { static: true }) locationsTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;

    private readonly destroyRef = inject(DestroyRef);

    isLocationSizeManagerOnly: boolean;

    rowsPerPage: number;
    first: number = 0;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    SIZE_WARNING_TOOLTIP = SIZE_WARNING_TOOLTIP;
    allCols: IGridColumn[] = [];
    tableRows: ILocationGeneralInfo[] = [];
    filters: ILocationOverviewFilters;
    locationTypeOptions: any[];
    regions: IRegion[];
    subregions: IRegion[];
    clusterOptions: ICluster[];
    divisionOptions: IDivision[];
    countryOptions: ICountry[];
    companyOptions: ICompany[];
    requestStatusOptions: any[];
    completeStatusOptions: string[];
    locationStatusOptions: string[];
    is24HoursOptions: any[];
    isSearchFilter: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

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
    screenName = 'Location Management';
    populationResponse: HttpResponse<any>;
    minNumberOfScrollableColumns = 2;
    scrollableBodyEventsTimeout: ReturnType<typeof setTimeout>;
    updateFiltersTimeout: ReturnType<typeof setTimeout>;
    kpisTimeout: ReturnType<typeof setTimeout>;
    isVisible = true;
    isGuest: boolean;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor(
        private readonly cdr: ChangeDetectorRef,
        public helperService: HelperService,
        private readonly locationManagementOverviewService: LocationManagementOverviewService,
        private readonly locationManagementOverviewDataService: LocationManagementOverviewDataService,
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        private readonly overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        private readonly userFiltersService: UserFiltersService,
        private readonly locationFormService: LocationFormService,
        private readonly alertService: AlertService,
        private readonly accountService: AccountService,
        private readonly router: Router,
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.LOCATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.checkIfUserIsLocationSizeManagerOnly();
        this.checkIfGuest();
        this.listenToSearchChanges();
        this.listenToKpiSelection();
        this.getUserIdentity();
        this.filters = new LocationOverviewFilters();
    }

    private checkIfGuest(): void {
        this.isGuest = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_GUEST);
    }

    private checkIfUserIsLocationSizeManagerOnly(): void {
        this.isLocationSizeManagerOnly = this.locationManagementPermissionsService.isLocationSizeManagerOnly();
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

    saveUserFilters($event): void {
        this.overlayPanelUserFilters?.hide();
        const newFilters = { ...this.userFilters?.filters as any};
        Object.keys(newFilters)?.forEach(key => {
            const newFilter = $event?.find(filter => filter.field === key);
            newFilters[key] = !!newFilter?.isVisible;
        });

        const userFilters = {
            ...this.userFilters,
            login: this.account?.login,
            screenName: this.screenName,
            filters: JSON.stringify(newFilters),
        };

        this.userFiltersService.saveUserFilters(userFilters).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (resp) => {
                this.userFilters = {
                    ...resp.body,
                    filters: JSON.parse(resp.body.filters),
                };
                this.setGridScrollableColumns();
                this.mapMultiselectFilters(this.populationResponse);
                this.displaySuccessViaAlert();
            },
            error: (err) => {
                this.displayErrorViaAlert();
            }
        });
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent?.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.kpiStatusList ? { requestStatuses: this.kpiStatusList } : {}),
            ...(this.warnings ? { warnings: !!this.warnings } : {}),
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
            if (this.lazyLoadEvent && !this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'lastModifiedDate');
            this.firstRecord = this.first + 1;
        }

        return params;
    }

    setGridScrollableColumns(): void {
        this.allCols = [...LOCATION_MANAGEMENT_ALL_COLUMNS].filter(
            col => (col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible) && !this.isHiddenByRole(col)
        );
        if (!!this.allCols && !!this.allCols.length) {
            this.isScrollable = true;
        } else {
            this.isScrollable = false;
        }
        this.helperService.detectChanges(this.cdr);
    }

    private isHiddenByRole(col: IGridColumn): boolean {
        if (!col.hiddenFor) {
            return false;
        }
        const mostPermissiveRole = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
        return col.hiddenFor.includes(mostPermissiveRole.value);
    }

    displayErrorViaAlert(): void {
        this.alertService.error('Filters could not pe updated!');
    }

    displaySuccessViaAlert(): void {
        this.alertService.success('Filters have been successfully saved');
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
        this.populateLocationsTable();
    }

    listenToSearchChanges(): void {
        this.locationManagementOverviewDataService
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

    listenToKpiSelection(): void {
        this.locationManagementOverviewDataService
            .getTableParamsSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(tableParams => {
                if (!!tableParams && !!tableParams.length) {
                    this.kpiStatusList = tableParams;
                    this.warnings = false;
                }
                if (tableParams.warnings) {
                    this.kpiStatusList = [];
                    this.warnings = tableParams.warnings;
                    if (tableParams.preventDeletingFilters) {
                        this.locationManagementOverviewDataService.setCurrentSearch(tableParams.query);
                        return;
                    }
                }
                this.currentSearch = null;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    performFilterSearch($event, col, filterType): void {
        this.resetSelectedLocations();
        this.locationsTable?.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    private getUserFilters(): void {
        const params = {
            login: this.account?.login,
            screenName: this.screenName,
        };

        this.userFiltersService.getUserFilters(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.userFilters = {
                ...resp.body,
                screenName: this.screenName,
                filters: JSON.parse(resp.body.filters),
            };

            this.setGridScrollableColumns();
        });
    }

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        switch (field) {
            case 'locationType':
                params.locationTypes = this.filters.locationType.map(locationObject => locationObject.label);
                break;
            case 'requestStatus':
                if (!!this.filters.requestStatus && !!this.filters.requestStatus.length) {
                    params.requestStatuses = this.filters.requestStatus.map(statusObject => statusObject.label);
                }
                break;
            case 'completeStatus':
                params.completeStatuses = this.filters.completeStatus.map(statusObject => statusObject.label);
                break;
            case 'locationStatus':
                params.locationStatuses = this.filters.locationStatus.map(locationObject => locationObject.label);
                break;
            case 'is24Hours':
                params.is24Hours = this.filters.is24Hours.map(option => option.value);
                break;
        }
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.allCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        textFilterFields.forEach(field => {
            if (this.filters?.[field]) {
                params[field] = this.filters[field];
            }
        });

        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        multiselectFilterFields.forEach((col: IGridColumn) => {
            const field = col.filterField;
            if (this.filters?.[field]) {
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        });

        const dateRangeFilterFields = this.allCols.filter(col => col.filterType === 'dateRange').map(col => col.filterField);
        dateRangeFilterFields.forEach(field => {
            if (this.filters?.[field]) {
                params[field] = this.filters[field]
                    .filter((date: Date) => !!date)
                    .map((date: Date) => {
                        const [day, month, year] = [
                            date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
                            date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
                            date.getFullYear(),
                        ];
                        return [day, month, year].join('/');
                    });
            }
        });
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new LocationOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters?.[field]?.map(val => val.id);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...{ ids: this.selectedIds || [] },
                ...{ requestStatuses: this.kpiStatusList || [] },
                ...{ warnings: !!this.warnings },
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.locationManagementOverviewDataService.setTableData(tableData);
    }

    private populateLocationsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationManagementOverviewService.filterLocations(this.requestParams).subscribe(
            {
                next: resp => {
                    this.tableRows = resp.body['locations'].content;
                    this.totalRecords = resp.body['locations']['totalElements'];
                    this.rowsPerPage = this.totalRecords ? resp.body?.['locations']?.['size'] : this.locationsTable?.rows;;
                    this.first = (resp.body?.['locations']?.['number'] ?? 0) * this.rowsPerPage;
                    this.firstRecord = this.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.populationResponse = resp;
                    this.mapMultiselectFilters(this.populationResponse);
                    this.allSelectedOnPage = this.allOnPageAreSelected();
                    this.loading$.next(false);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
        });
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = LOCATION_MANAGEMENT_ALL_COLUMNS.filter(col => col.filterType === 'multiselect');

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
        if (!this.filters?.[column.filterField]?.length || !this[column.filterOptions]) {
            if (column.field === 'is24Hours') {
                this[column.filterOptions] = responseValues;
            } else {
                this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
            }
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters?.[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters?.[column.filterField]?.length || !this[column.filterOptions]) {
            if (column.labelComposition && column.labelComposition.length === 3) {
                const shortName = column.labelComposition.pop();
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition, shortName);
            } else {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            }
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        switch (field) {
            case 'locationType':
                return getValuesFromConstant(LOCATION_TYPES);
            case 'region':
                return resp.body.dropdowns.regions;
            case 'subRegion':
                return resp.body.dropdowns.subregions;
            case 'cluster':
                return resp.body.dropdowns.clusters;
            case 'division':
                return resp.body.dropdowns.divisions;
            case 'country':
                return resp.body.dropdowns.countries;
            case 'company':
                return resp.body.dropdowns.companies;
            case 'requestStatus':
                return this.kpiStatusList?.length ? this.kpiStatusList : getValuesFromConstant(REQUEST_STATUS);
            case 'shopStatus':
                return getValuesFromConstant(SHOP_COMPLETE_STATUS);
            case 'locationStatus':
                return getValuesFromConstant(LOCATION_STATUS);
            case 'is24Hours':
                return BINARY_OPTIONS;
        }
        return null;
    }

    rowTrackById = (index: number, item: any) => item.locationId;

    isRowSelected(location: ILocationGeneralInfo): boolean {
        return this.selectedIds.indexOf(location.locationId) !== -1;
    }

    showWarning(location: ILocationGeneralInfo): boolean {
        const spaceType = typeof location.totalCommercialSpace;
        const totalSqmType = typeof location.totalSqm;
        return (
            (location.totalCommercialSpace && totalSqmType !== 'number') ||
            (spaceType === 'number' && totalSqmType === 'number' && location.totalSqm !== location.totalCommercialSpace)
        );
    }

    selectItem(event: MatCheckboxChange, location: ILocationGeneralInfo): void {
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
        this.filters = new LocationOverviewFilters();
        this.locationsTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        this.multiselectFilters.forEach(filter => {
            filter.value = [];
        });
    }

    isLocationComplete(completeStatus: string): boolean {
        return completeStatus && completeStatus === SHOP_COMPLETE_STATUS.COMPLETE;
    }

    isEditDisabled(location: ILocationGeneralInfo): boolean {
        return this.locationManagementPermissionsService.isEditDisabled(location.requestStatus);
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
        const locationModuleKeyWords: string[] = ['locations'];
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
        this.updateFiltersTimeout = setTimeout(() => {
            const allColumns = LOCATION_MANAGEMENT_ALL_COLUMNS;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'location');
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.locationsTable, this.requestParams);
        if (!this.requestParams?.sort?.length) {
            this.requestParams.sort = this.helperService.sort(this.lazyLoadEvent.sortField, -1, 'lastModifiedDate');
        }
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.locationsTable, this.requestParams);
    }

    private updateKpiFromSessionStorage(): void {
        if (this.requestParams?.warnings) {
            this.kpisTimeout = setTimeout(() => {
                this.requestParams.preventDeletingFilters = true;
                this.locationManagementOverviewDataService.setTableParamsSubject(this.requestParams);
            });
        }
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
        clearInterval(this.scrollableBodyEventsTimeout);
        clearInterval(this.updateFiltersTimeout);
        clearInterval(this.kpisTimeout);
    }
}
