import { ChangeDetectorRef, Component, DestroyRef, HostListener, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { Router } from '@angular/router';
import { CountriesFilters, ICountriesFilters } from 'app/location-management/models/countries-filters.model';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { LazyLoadEvent } from 'primeng/api';
import { MultiSelect } from 'primeng/multiselect';
import { Table } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { CountriesDataService } from '../countries-data.service';
import { CountriesService } from '../countries.service';
import { COUNTRIES_ALL_COLUMNS} from './countries-table.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-countries-table',
    templateUrl: './countries-table.component.html',
    styleUrls: ['../../configuration-management.scss'],
})
export class CountriesTableComponent implements OnInit, OnDestroy {
    @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
    @ViewChild('countriesTable', { static: true }) countriesTable: Table;

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols = COUNTRIES_ALL_COLUMNS;
    innerWidth: number;

    tableRows: IManagementCountry[] = [];
    filters: ICountriesFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;
    dialogWidth = '600px';

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public countriesDataService: CountriesDataService,
        public countriesService: CountriesService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        public router: Router,
        public destroyRef?: DestroyRef
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS);
    }

    ngOnInit() {
        this.filters = new CountriesFilters();
        this.onResize();
        this.listenToSearchChanges();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.countriesDataService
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
        this.populateCountriesTable();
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
        this.filters = new CountriesFilters();
        this.countriesTable.reset();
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
            this.firstRecord = this.countriesTable.first + 1;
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
        const emptyFilters = new CountriesFilters();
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
        this.countriesDataService.setTableData(tableData);
    }

    private populateCountriesTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.countriesService
            .getCountries(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: resp => {
                        this.tableRows = resp.body['content'];
                        this.totalRecords = resp.body['totalElements'];
                        this.firstRecord = this.countriesTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.loading$.next(false);
                        this.emitTableData();
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => {this.loading$.next(false);}
                }
            );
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
        const moduleKeyWords: string[] = ['countries'];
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
        this.overviewPageSessionStorageService.updateFilters(allColumns, this.requestParams, this.filters, 'country');
    }

    private updateSortingFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updateSorting(this.countriesTable, this.requestParams);
    }

    private updatePaginatorFromSessionStorage(): void {
        this.overviewPageSessionStorageService.updatePaginator(this.countriesTable, this.requestParams);
    }

    private clearObjectFromSessionStorage(): void {
        this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
    }

    ngOnDestroy() {
        this.writeToSessionStorage();
    }
}
