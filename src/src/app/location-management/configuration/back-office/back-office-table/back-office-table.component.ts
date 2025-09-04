import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { BackOfficeFilters, IBackOfficeFilters } from 'app/location-management/models/back-office-filters.model';
import { IBackOffice } from 'app/location-management/models/back-office.model';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { IManagementBackOffice } from '../../../models/back-office.model';
import { LazyLoadEvent } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Table } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { BackOfficeDataService } from '../back-office-data.service';
import { BackOfficeService } from '../back-office.service';
import { BACK_OFFICE_ALL_COLUMNS} from './back-office-table.constants';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-back-office-table',
    templateUrl: './back-office-table.component.html',
    styleUrls: ['../../configuration-management.scss'],
})
export class BackOfficeTableComponent implements OnInit, OnDestroy {
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('backOfficeTable', {static: true}) backOfficeTable: Table;

    private readonly destroyRef = inject(DestroyRef);
    
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols = BACK_OFFICE_ALL_COLUMNS;
    innerWidth: number;

    tableRows: IManagementBackOffice[] = [];
    filters: IBackOfficeFilters;
    isSearchFilter: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '600px';

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public backOfficeDataService: BackOfficeDataService,
        public backOfficeService: BackOfficeService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        public router: Router,
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS);
    }

    ngOnInit() {
        this.filters = new BackOfficeFilters();
        this.onResize();
        this.listenToSearchChanges();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.backOfficeDataService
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
        this.populateBackOfficeTable();
    }

    selectAllOnPage(event: MatCheckboxChange): void {
        this.tableRows.forEach(location => {
            this.selectItem(event, location);
        });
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
        this.filters = new BackOfficeFilters();
        this.backOfficeTable.reset();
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
            this.firstRecord = this.backOfficeTable.first + 1;
        }

        return params;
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
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new BackOfficeFilters();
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
        this.backOfficeDataService.setTableData(tableData);
    }

    private populateBackOfficeTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.backOfficeService
            .getBackOffice(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['content'].map(row => this.setLabelOnAllFields(row));
                        this.totalRecords = resp.body['totalElements'];
                        this.firstRecord = this.backOfficeTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.loading$.next(false);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => {this.loading$.next(false);}
                }
            );
    }

    private setLabelOnAllFields(gridRow: IBackOffice): IBackOffice {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['codeIso', 'name']) },
            company: { ...gridRow.company, label: this.helperService.setLabelOnEntity(gridRow.company, ['code', 'name']) },
            branch: { ...gridRow.branch, label: this.helperService.setLabelOnEntity(gridRow.branch, ['code', 'name']) },
            label: this.helperService.setLabelOnEntity(gridRow, ['code', 'name']),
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
        const moduleKeyWords: string[] = ['back-office'];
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
            const allColumns = this.allCols;
            this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'backOffice');
            if (this.requestParams.query) {
                this.backOfficeDataService.setCurrentSearch(this.requestParams.query);
            }
        });
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.backOfficeTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.backOfficeTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
