import { ChangeDetectorRef, Component, DestroyRef, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { IDownloadableReportsFilters, DownloadableReportsFilters } from 'app/location-management/models/downloadable-reports-filters.model';
import { IDownloadableReportsRow } from 'app/location-management/models/downloadable-reports-table-row.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from 'app/location-management/utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { LazyLoadEvent } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Table } from 'primeng/table';
import { DownloadableReportsDataService } from '../downloadable-reports-data.service';
import { DownloadableReportsService } from '../downloadable-reports.service';
import { REPORTING_SCROLLABLE_COLUMNS } from './downloadable-table.constants';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { Router } from '@angular/router';
import { faBusinessTime } from '@fortawesome/free-solid-svg-icons';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-downloadable-table',
    templateUrl: './downloadable-table.component.html',
    styleUrls: ['../../../self-service-reporting.scss']
})
export class DownloadableTableComponent implements OnInit, OnDestroy {
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('downloadableTable') downloadableTable: Table;
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);
    requestParams: any;
    currentSearch: string;
    selectedIds: number[] = [];
    gridScrollableCols = REPORTING_SCROLLABLE_COLUMNS;
    tableRows: IDownloadableReportsRow[] = [];
    filters: IDownloadableReportsFilters;
    isSearchFilter: boolean;
    lazyLoadEvent: LazyLoadEvent;
    faBusinessTime = faBusinessTime;
    destroyRef = inject(DestroyRef);

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public downloadableReportsDataService: DownloadableReportsDataService,
        public downloadableReportsService: DownloadableReportsService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        private readonly router: Router
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.setGridFrozenWidth();
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.REPORTING_TABLE_PARAMS);
    }

    ngOnInit() {
        this.listenToSearchChanges();
    }

    listenToSearchChanges() {
        this.downloadableReportsDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    setGridFrozenWidth(): void {
        this.filters = new DownloadableReportsFilters();
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.checkSessionStorage();
        this.populateDownloadableTable();
    }

    resetSelectedLocations(): void {
        this.selectedIds = [];
    }

    clearFilters(): void {
        this.filters = new DownloadableReportsFilters();
        this.downloadableTable.reset();
        this.clearColumnFilters();
    }

    private clearColumnFilters(): void {
        this.multiselectFilters.forEach(filter => {
            filter.value = null;
            // filter.updateLabel();
        });
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {})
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
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'processedAt');
            this.isSearchFilter = false;
        } else {
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, 0, 'processedAt');
            this.firstRecord = this.downloadableTable.first + 1;
        }

        return params;
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.gridScrollableCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        textFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        });

        const multiselectFilterFields = this.gridScrollableCols.filter(col => col.filterType === 'multiselect');
        multiselectFilterFields.forEach((col: IGridColumn) => {
            const field = col.filterField;
            if (!!this.filters[field] && !!this.filters[field].length) {
                switch (col.type) {
                    case 'object':
                        this.getParamsFromObjectMultiselect(col, params);
                        break;
                }
            }
        });
    }

    private getParamsFromObjectMultiselect(col: IGridColumn, params: any): void {
        const field = col.filterField;
        params[`${field}Ids`] = this.filters[field].map(val => val.id);
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new DownloadableReportsFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    emitTableData(): void {
        const requestParams: any = this.getRequestParams();
        const tableData = {
            exportParams: {
                sort: requestParams.sort,
                ...(this.currentSearch ? { query: this.currentSearch } : {}),
                ...{ ids: this.selectedIds || [] }
            },
            gridHasRows: this.tableRows && !!this.tableRows.length
        };
        this.getFilterParams(tableData.exportParams);
        this.downloadableReportsDataService.setTableData(tableData);
    }

    private populateDownloadableTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.downloadableReportsService
            .getDownloadableReports(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['content'].map(row => this.setLabelOnAllFields(row));
                        this.totalRecords = resp.body['totalElements'];
                        this.firstRecord = this.downloadableTable.first + 1;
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

    private mapMultiselectFilters(resp: any): void {
        const multiselectColumns = this.gridScrollableCols.filter(col => col.filterType === 'multiselect');

        multiselectColumns.forEach((column: IGridColumn) => {
            const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
            switch (column.type) {
                case 'object':
                    this.mapObjectMultiselectFilters(column, responseValues);
                    break;
                default:
                    this.mapSimpleMultiselectFilters(column, responseValues);
                    break;
            }
        });
    }

    private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
        if (!this.filters[column.filterField] || !this.filters[column.filterField].length || !this[column.filterOptions]) {
            this[column.filterOptions] = responseValues.map((value: string, index: number) => ({ id: index, label: value }));
        }
    }

    private mapObjectMultiselectFilters(column: IGridColumn, responseValues: any): void {
        responseValues = responseValues ? responseValues : [];
        if (this.filters[column.filterField]) {
            this.filters[column.filterField] = this.filters[column.filterField].filter(f => responseValues.map(r => r.id).includes(f.id));
        }
        if (!this.filters[column.filterField] || !this.filters[column.filterField].length || !this[column.filterOptions]) {
            if (column?.labelComposition?.includes('code')) {
                this[column.filterOptions] = this.helperService.addLabelAndSortByCode(responseValues, column.labelComposition);
            } else {
                this[column.filterOptions] = this.helperService.addLabelToElements(responseValues, column.labelComposition);
                this[column.filterOptions] = this.helperService.sortByLabel(this[column.filterOptions]);
            }
        }
    }

    private getMultiselectValuesByColumnField(field: string, resp: any): any[] {
        switch (field) {
            case 'country':
                return resp.body.countries;
        }
        return null;
    }

    private setLabelOnAllFields(gridRow: IDownloadableReportsRow): IDownloadableReportsRow {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) }
        };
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
        const moduleKeyWords: string[] = ['downloadableReports'];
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
        setTimeout(() => {
            const allColumns = this.gridScrollableCols;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'downloadableReports');
            if (this.requestParams.query) {
                this.downloadableReportsDataService.setCurrentSearch(this.requestParams.query);
            }
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.downloadableTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.downloadableTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    download(requestType: string, id: string) {
        this.downloadableReportsService
            .downloadableReportsPreview(id, { requestType, reportId: id })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
            });
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
