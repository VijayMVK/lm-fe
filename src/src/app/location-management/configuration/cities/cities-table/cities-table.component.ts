import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnInit, ViewChild } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { CityFilters, ICityFilters } from 'app/location-management/models/cities-filters.model';
import { ICity } from 'app/location-management/models/city.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { CitiesDataService } from '../cities-data.service';
import { CitiesService } from '../cities.service';
import {CITIES_ALL_COLUMNS } from './cities-table-columns.constants';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-cities-table',
    templateUrl: './cities-table.component.html',
    styleUrls: ['../../configuration-management.scss'],
})
export class CitiesTableComponent implements OnInit {
    @ViewChild('citiesTable', { static: true }) citiesTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols = CITIES_ALL_COLUMNS;
    innerWidth: number;

    tableRows: ICity[] = [];
    filters: ICityFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public citiesDataService: CitiesDataService,
        public citiesService: CitiesService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
    }

    ngOnInit() {
        this.filters = new CityFilters();
        this.onResize();
        this.listenToSearchChanges();
        this.listenToGridRefresh();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.citiesDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToGridRefresh() {
        this.citiesDataService
            .getGridRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.populateCitiesTable();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateCitiesTable();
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
        this.filters = new CityFilters();
        this.citiesTable.reset();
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
            this.firstRecord = this.citiesTable.first + 1;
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
        const emptyFilters = new CityFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    openAddEditDialog(city: ICity): void {
        this.citiesDataService.openAddEditDialog(city);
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
        this.citiesDataService.setTableData(tableData);
    }

    private populateCitiesTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.citiesService
            .getCities(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            { 
                next: resp => {
                    this.tableRows = resp.body['content'].map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.citiesTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.loading$.next(false);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private setLabelOnAllFields(gridRow: ICity): ICity {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
        };
    }

    rowTrackById = (index: number, item: any) => item.id;
}
