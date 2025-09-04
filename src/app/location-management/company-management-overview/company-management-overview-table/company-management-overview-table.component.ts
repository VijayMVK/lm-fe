import {HttpErrorResponse, HttpResponse} from '@angular/common/http';
import {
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
  ViewChildren
} from '@angular/core';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {ICluster} from 'app/location-management/models/cluster.model';
import {ICompanyGeneralInfo, ICompanyOverviewTableRow} from 'app/location-management/models/company-general-info.model';
import {
  CompanyOverviewFilters,
  getValuesFromConstant,
  ICompanyOverviewFilters
} from 'app/location-management/models/company-overview-filters.model';
import {ILocationGeneralInfo} from 'app/location-management/models/location-general-info.model';
import {CompanyFormService} from 'app/location-management/utils/company-form.service';
import {COMPANY_STATUS, COMPANY_CANNOT_EDIT} from 'app/location-management/utils/company-management-general.constants';
import {
  CompanyManagementPermissionsService
} from 'app/location-management/utils/company-management-permissions.service';
import {LOCATION_STATUS} from 'app/location-management/utils/location-management-form.constants';
import {ACTIVE_STATUS, REQUEST_STATUS} from 'app/location-management/utils/location-management-general.constants';
import {LOCATION_SESSION_STORAGE} from 'app/location-management/utils/location-management-session-storage.constants';
import {LocationManagementTrackByService} from 'app/location-management/utils/location-management-track-by.service';
import {OverviewPageSessionStorageService} from 'app/location-management/utils/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from '../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import { IDivision } from 'app/location-management/utils/models/division.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import {LazyLoadEvent} from 'primeng/api';
import {MultiSelect} from 'primeng/multiselect';
import {Table} from 'primeng/table';
import {BehaviorSubject} from 'rxjs';
import {CompanyManagementOverviewDataService} from '../company-management-overview-data.service';
import {
  DRAFT_REQUESTS_KPI,
  SUBMITTED_REQUESTS_KPI
} from '../company-management-overview-interactive-kpis/company-management-overview-kpis-constants';
import {
  CompanyManagementOverviewLocationsDialogComponent
} from '../company-management-overview-locations-dialog/company-management-overview-locations-dialog.component';
import {CompanyManagementOverviewService} from '../company-management-overview.service';
import {COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS} from './company-management-overview-table.constants';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-overview-table',
    templateUrl: './company-management-overview-table.component.html',
    styleUrls: ['../../location-management.scss'],
})
export class CompanyManagementOverviewTableComponent implements OnInit, AfterViewChecked, OnDestroy {
    @ViewChild('tableCompanies', { static: true }) companiesTable: Table;
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;

    private readonly destroyRef = inject(DestroyRef);

    USER_NOT_ALLOWED_MESSAGE = 'You do not have permission to access this page.';
    isLocationSizeManagerOnly: boolean;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    allCols: IGridColumn[] = [];
    tableRows: ICompanyOverviewTableRow[] = [];
    dialogWidth = '800px';
    filters: ICompanyOverviewFilters;
    regionOptions: any[];
    subregionOptions: any[];
    companyTypeOptions: any[];
    clusterOptions: ICluster[];
    divisionOptions: IDivision[];
    countryOptions: ICountry[];
    requestStatusOptions: string[];
    activeStatusOptions: string[];
    isSearchFilter: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;
    kpiStatusList: string[];

    allSelectedAcrossPages: boolean;
    allSelectedOnPage: boolean;
    selectedCompanyIds: number[] = [];

    lazyLoadEvent: LazyLoadEvent;
    COMPANY_CANNOT_EDIT = COMPANY_CANNOT_EDIT;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.closeDropdowns($event);
    }

    constructor(
        private cdr: ChangeDetectorRef,
        public helperService: HelperService,
        private dialog: MatDialog,
        private companyManagementOverviewService: CompanyManagementOverviewService,
        private companyManagementOverviewDataService: CompanyManagementOverviewDataService,
        private overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        private companyManagementPermissionsService: CompanyManagementPermissionsService,
        private companyFormService: CompanyFormService,
        private router: Router,
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COMPANY_TABLE_PARAMS);
    }

    private setTableColumns() {
        this.allCols = COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS.filter(
            col => !col.visibleIf || col.visibleIf.every(condition => !!this[condition]()),
        );
    }

    private closeDropdowns($event: any): void {
        this.companyFormService.closeSelectableFields(this.multiselectFilters, $event);
    }

    ngOnInit() {
        this.checkIfUserIsLocationSizeManagerOnly();
        this.setTableColumns();
        this.listenToSearchChanges();
        this.listenToKpiSelection();
        this.filters = new CompanyOverviewFilters();
    }

    private checkIfUserIsLocationSizeManagerOnly(): void {
        this.isLocationSizeManagerOnly = this.companyManagementPermissionsService.isLocationSizeManagerOnly();
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    lazyLoad(event: LazyLoadEvent) {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateCompaniesTable();
    }

    listenToSearchChanges(): void {
        this.companyManagementOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedCompanies();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToKpiSelection(): void {
        this.companyManagementOverviewDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(statusList => {
                this.kpiStatusList = statusList;
                this.currentSearch = null;
                this.resetSelectedCompanies();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    getMaxWidth(col: IGridColumn): string {
        return col.columnSize ? `${col.columnSize - 20}px` : '40px';
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.kpiStatusList ? this.getKpiStatusList() : {}),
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
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, this.lazyLoadEvent.sortOrder, 'lastModifiedDate');
            this.firstRecord = this.companiesTable.first + 1;
        }

        return params;
    }

    private getKpiStatusList(): any {
        return { requestStatuses: this.kpiStatusList };
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.allCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        textFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        });

        const multiselectFilterFields = this.allCols.filter(col => col.filterType === 'multiselect');
        multiselectFilterFields.forEach((col: IGridColumn) => {
            const field = col.filterField;
            if (!!this.filters[field] && !!this.filters[field].length) {
                if (col.isObject) {
                    this.getParamsFromObjectMultiselect(col, params);
                } else {
                    this.getParamsFromSimpleMultiselect(col, params);
                }
            }
        });

        const rangeFilterFields = this.allCols.filter(col => col.filterType === 'range').map(col => col.filterField);
        rangeFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[`${field}`] = this.filters[field];
            } else {
                this.filters[field] = [0, 100];
            }
        });

        const dateRangeFilterFields = this.allCols.filter(col => col.filterType === 'dateRange').map(col => col.filterField);
        dateRangeFilterFields.forEach(field => {
            if (this.filters[field]) {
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

    private getParamsFromSimpleMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        switch (field) {
            case 'companyTypes':
                params.companyTypes = this.filters.companyTypes.map(companyTypeObject => companyTypeObject.label);
                break;
            case 'requestStatuses':
                if (!!this.filters.requestStatuses && !!this.filters.requestStatuses.length) {
                    params.requestStatuses = this.filters.requestStatuses.map(statusObject => statusObject.label);
                }
                break;
            case 'activeStatuses':
                params.activeStatuses = this.filters.activeStatuses.map(statusObject => statusObject.label);
                break;
        }
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new CompanyOverviewFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    isNotLocationSizeManagerOnly(): boolean {
        return !this.isLocationSizeManagerOnly;
    }

    performFilterSearch($event, col, filterType): void {
        this.resetSelectedCompanies();
        this.companiesTable.filter($event, col.filterField, filterType);
        this.isSearchFilter = true;
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...{ ids: this.selectedCompanyIds || [] },
                ...(this.kpiStatusList ? this.getKpiStatusList() : []),
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.companyManagementOverviewDataService.setTableData(tableData);
    }

    private populateCompaniesTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.companyManagementOverviewService
            .filterCompanies(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
            {
                next:  resp => {
                    this.tableRows = resp.body['companies'].content;
                    this.totalRecords = resp.body['companies']['totalElements'];
                    this.setGridCols();
                    this.firstRecord = this.companiesTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.allSelectedOnPage = this.allCompaniesOnPageAreSelected();
                    this.loading$.next(false);
                    this.mapMultiselectFilters(resp);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');

        multiselectColumns.forEach((column: IGridColumn) => {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            if (column.isObject) {
                this.mapObjectMultiselectFilters(column, responseValues);
            } else {
                this.mapSimpleMultiselectFilters(column, responseValues);
            }
        });
    }

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any) {
        switch (field) {
            case 'companyType':
                return resp.body.companyTypes;
            case 'regionFull':
                return resp.body.regions;
            case 'subregionFull':
                return resp.body.subregions;
            case 'clusterFull':
                return resp.body.clusters;
            case 'divisionFull':
                return resp.body.divisions;
            case 'countryFull':
                return resp.body.countries;
            case 'requestStatus':
                return this.getRequestStatusValuesByKpi();
            case 'activeStatus':
                return this.getActiveStatusValuesByKpi();
        }
        return null;
    }

    getRequestStatusValuesByKpi() {
        switch (this.kpiStatusList) {
            case SUBMITTED_REQUESTS_KPI:
                return getValuesFromConstant(COMPANY_STATUS, [COMPANY_STATUS.DRAFT]);
            case DRAFT_REQUESTS_KPI:
                return getValuesFromConstant(COMPANY_STATUS, [COMPANY_STATUS.SUBMITTED]);
            default:
                return getValuesFromConstant(COMPANY_STATUS);
        }
    }

    getActiveStatusValuesByKpi() {
        return getValuesFromConstant(ACTIVE_STATUS);
    }

    getLocationsByCompanyAndStatus(company: ICompanyOverviewTableRow, requestStatus: string): void {
        this.companyManagementOverviewService
            .getLocationsByCompanyAndStatus({
                companyId: company.id,
                companyCode: company.companyCode,
                status: this.mapRequestStatus(requestStatus),
            })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp: HttpResponse<ILocationGeneralInfo[]>) => {
                    this.openLocationsPopUp(company, resp.body);
                },
                error: (error: HttpErrorResponse) => {
                    switch (error.status) {
                        case 400:
                            this.triggerSnackBar(error);
                            break;
                        case 403:
                            this.helperService.triggerSnackBar(this.USER_NOT_ALLOWED_MESSAGE, 5, 'dismissable');
                            break;
                    }
                }
            });
    }

    triggerSnackBar(error: HttpErrorResponse) {
        this.helperService.triggerSnackBar(error.error.message, 5, 'dismissable');
    }

    mapRequestStatus(requestStatus: string): string {
        switch (requestStatus) {
            case 'allLocations':
                return '';
            case 'submittedLocations':
                return REQUEST_STATUS.SUBMITTED;
            case 'openLocations':
                return LOCATION_STATUS.OPEN.toUpperCase();
            case 'plannedLocations':
                return LOCATION_STATUS.PLANNED.toUpperCase();
            case 'closedLocations':
                return LOCATION_STATUS.CLOSED.toUpperCase();
        }
        return null;
    }

    openLocationsPopUp(company: ICompanyOverviewTableRow, locations: ILocationGeneralInfo[]): void {
        this.dialog.open(CompanyManagementOverviewLocationsDialogComponent, {
            data: { company, locations },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
        });
    }

    rowTrackById = (index: number, item: any) => item.id;

    selectItem(event: MatCheckboxChange, company: ICompanyGeneralInfo): void {
        const index = this.selectedCompanyIds.indexOf(company.id);

        if (index === -1 && event.checked) {
            this.selectedCompanyIds.push(company.id);
        } else if (index !== -1 && !event.checked) {
            this.selectedCompanyIds.splice(index, 1);
        }
        this.allSelectedOnPage = this.allCompaniesOnPageAreSelected();
        this.allSelectedAcrossPages = this.selectedCompanyIds.length === this.totalRecords;
        this.emitTableData();
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        this.allSelectedOnPage = event?.checked;
        if (event?.checked) {
            const idsToAdd = this.tableRows?.map(company => company.id)?.filter(id => !this.selectedCompanyIds?.includes(id));
            this.selectedCompanyIds = [...this.selectedCompanyIds, ...idsToAdd];
        } else {
            const idsToRemove = this.tableRows?.map(company => company?.id);
            this.selectedCompanyIds = this.selectedCompanyIds?.filter(id => !idsToRemove?.includes(id));
        }
        this.allSelectedAcrossPages = this.selectedCompanyIds?.length === this.totalRecords;
        this.emitTableData();
    }

    allCompaniesOnPageAreSelected(): boolean {
        if (!this.selectedCompanyIds.length) {
            return false;
        }
        return this.tableRows.every(company => this.selectedCompanyIds.some(id => id === company.id));
    }

    selectAllAcrossPages(): void {
        if (!this.allSelectedAcrossPages) {
            this.companyManagementOverviewService.getAllCompanyIds(this.requestParams).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                this.selectedCompanyIds = resp.body;
                this.allSelectedOnPage = true;
                this.allSelectedAcrossPages = true;
                this.emitTableData();
            });
        } else {
            this.resetSelectedCompanies();
            this.emitTableData();
        }
    }

    resetSelectedCompanies(): void {
        this.selectedCompanyIds = [];
        this.allSelectedOnPage = false;
        this.allSelectedAcrossPages = false;
    }

    clearFilters(): void {
        this.filters = new CompanyOverviewFilters();
        this.companiesTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        this.multiselectFilters.forEach(filter => {
            filter.value = null;
            filter.updateModel(null, null);
        });
    }

    private setGridCols(): void {
        const mostPermissiveRole = this.companyManagementPermissionsService?.getMostPermissiveRoleAvailable()?.value;
        this.allCols = COMPANY_MANAGEMENT_SCROLLABLE_COLUMNS.filter(col => !this.isHiddenByRole(col, mostPermissiveRole));
    }

    private isHiddenByRole(col: IGridColumn, role: string): boolean {
        return !col?.hiddenFor ? false : col?.hiddenFor?.includes(role);
    }

    private checkSessionStorage(): void {
        if (!this.isObjectInSessionStorage()) {
            return;
        }
        this.readFromSessionStorage();
        this.updateFiltersFromSessionStorage();
        this.updateSortingFromSessionStorage();
        this.updatePaginatorFromSessionStorage();
        this.clearObjectFromSessionStorage();
    }

    private readFromSessionStorage(): void {
        this.requestParams = this.overviewPageSessionStorageService.readFromSessionStorage();
    }

    private writeToSessionStorage(): void {
        const companyModuleKeyWords: string[] = ['companies'];
        const navigatesInCompanyModule: boolean = companyModuleKeyWords.some(word => this.router.url.includes(word));

        const companyPagesKeyWords: string[] = ['new', 'edit', 'view'];
        const navigatesInCompanyPage: boolean = companyPagesKeyWords.some(word => this.router.url.includes(word));

        if (!navigatesInCompanyModule || !navigatesInCompanyPage) {
            return;
        }
        let updatedRequestParams = this.requestParams;
        if (!this.lazyLoadEvent?.sortField) {
            const filteredSortParams = this.requestParams?.sort?.filter(sort => !sort?.startsWith('lastModifiedDate'));
            updatedRequestParams = { ...this.requestParams, sort: filteredSortParams };
        }
        this.overviewPageSessionStorageService.writeToSessionStorage(updatedRequestParams);
    }

    private isObjectInSessionStorage(): boolean {
        return this.overviewPageSessionStorageService.isObjectInSessionStorage();
    }

    private updateFiltersFromSessionStorage(): void {
        const allColumns = this.allCols;
        this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'company');
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.companiesTable, this.requestParams);
        if (!this.requestParams?.sort?.length) {
            this.requestParams.sort = this.helperService.sort(this.lazyLoadEvent.sortField, -1, 'lastModifiedDate');
        }
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.companiesTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
