import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { IOperationFilters, OperationFilters } from 'app/location-management/models/operation-filters.model';
import { IOperationRow } from 'app/location-management/models/operation-table-row.model';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LazyLoadEvent } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Table } from 'primeng/table';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OperationsDataService } from '../operations-data.service';
import { OperationsService } from '../operations.service';
import { OperationsDialogComponent } from './operations-dialog/operations-dialog.component';
import { OPERATIONS_ALL_COLUMNS } from './operations-table.constants';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-operations-table',
    templateUrl: './operations-table.component.html',
    styleUrls: ['../../configuration-management.scss'],
})
export class OperationsTableComponent implements OnInit, OnDestroy {
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('operationsTable', { static: true }) operationsTable: Table;

    private readonly destroyRef = inject(DestroyRef);
    
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols = OPERATIONS_ALL_COLUMNS;
    innerWidth: number;

    tableRows: IOperationRow[] = [];
    filters: IOperationFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '600px';

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public operationsDataService: OperationsDataService,
        public operationsService: OperationsService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        private readonly dialog: MatDialog,
        private readonly router: Router,
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.OPERATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.filters = new OperationFilters();
        this.onResize();
        this.listenToSearchChanges();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.operationsDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateOperationsTable();
    }

    resetSelectedLocations(): void {
        this.selectedIds = [];
    }

    selectItem(event: MatCheckboxChange, location: any): void {
        const index = this.selectedIds.indexOf(location.id);

        if (index === -1 && event.checked) {
            this.selectedIds.push(location.id);
        } else if (index !== -1 && !event.checked) {
            this.selectedIds.splice(index, 1);
        }
        this.emitTableData();
    }

    clearFilters(): void {
        this.filters = new OperationFilters();
        this.operationsTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        this.multiselectFilters.forEach(filter => {
            filter.value = [];
        });
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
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
            this.firstRecord = this.operationsTable.first + 1;
        }

        return params;
    }

    getFilterParams(params: any): void {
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
                if (col.type === 'object') {
                    this.getParamsFromObjectMultiselect(col, params);
                }
            }
        });
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new OperationFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...{ ids: this.selectedIds || [] },
            },
            gridHasRows: this.tableRows && !!this.tableRows.length,
        };
        this.getFilterParams(tableData.exportParams);
        this.operationsDataService.setTableData(tableData);
    }

    private populateOperationsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.operationsService
            .getOperations(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                { 
                    next: resp => {
                        this.tableRows = resp.body['operations']['content'].map(row => this.setLabelOnAllFields(row));
                        this.totalRecords = resp.body['operations']['totalElements'];
                        this.firstRecord = this.operationsTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.mapMultiselectFilters(resp);
                        this.loading$.next(false);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => {this.loading$.next(false);}    
                }
            );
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

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
            if (column.labelComposition.includes('code')) {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            } else {
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition);
                this[column.filterOptions] = this.helperService.sortByLabel(this[column.filterOptions]);
            }
        }
    }

    getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        if (field === 'country') {
            return resp.body.countries;
        }
        return null;
    }

    private setLabelOnAllFields(gridRow: IOperationRow): IOperationRow {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
        };
    }

    openCompaniesPopUp(operation: IOperationRow): void {
        this.dialog.open(OperationsDialogComponent, {
            data: { operation, display: 'companies' },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
        });
    }

    openTransitLocationsPopUp(operation: IOperationRow): void {
        this.dialog.open(OperationsDialogComponent, {
            data: { operation, display: 'transitLocations' },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
        });
    }

    rowTrackById = (index: number, item: any) => item.id;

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
        const moduleKeyWords: string[] = ['operations'];
        const navigatesInModule: boolean = moduleKeyWords.some(word => this.router.url.includes(word));

        const pagesKeyWords: string[] = ['new', 'edit', 'view'];
        const navigatesInPage: boolean = pagesKeyWords.some(word => this.router.url.includes(word));

        if (!navigatesInModule || !navigatesInPage) {
            return;
        }
        this.overviewPageSessionStorageService.writeToSessionStorage(this.requestParams);
    }

    private isObjectInSessionStorage(): boolean {
        return this.overviewPageSessionStorageService.isObjectInSessionStorage();
    }

    private updateFiltersFromSessionStorage(): void {
        const allColumns = this.allCols;
        this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'operations');
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.operationsTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.operationsTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
