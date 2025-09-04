import { ChangeDetectorRef, Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { IPaxByDestinationGridColumn } from 'app/location-management/utils/pax-by-destination-column.model';
import { IPaxByDestinationRow } from 'app/location-management/utils/pax-by-destination-row.model';
import { PAX_BY_DESTINATION } from 'app/location-management/utils/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { IPaxPeriodColumn } from 'app/location-management/utils/pax-table-period.model';
import { ITEMS_PER_PAGE } from 'app/location-management/utils/constants/pagination.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { PaxGridService } from '../../pax-grid.service';
import { PaxOverviewDataService } from '../../pax-overview-data.service';
import { PaxOverviewParamsService } from '../../pax-overview-params.service';
import { PaxOverviewService } from '../../pax-overview.service';
import { PAX_DESTINATION_FROZEN_COLUMNS, PAX_DESTINATION_MONTH_COLUMN } from './pax-by-destination-table.constants';
import { PaginatorState } from 'primeng/paginator';
import { _cloneDeep, _uniqBy } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-pax-by-destination-grid',
    templateUrl: './pax-by-destination-grid.component.html',
    styleUrls: ['../../../../pax-management.scss']
})
export class PaxByDestinationGridComponent implements OnInit {
    @ViewChild('paxByDestinationTable') paxByDestinationTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    @Input() period: IPaxPeriod;
    @Input() configuration: IPaxOverviewSelection;
    @Input() granularity;

    paxByDestination = PAX_BY_DESTINATION;
    tableRows: IPaxByDestinationRow[];
    selectedRow: IPaxByDestinationRow[];
    allCols: IPaxByDestinationGridColumn[] = [];
    visibleCols: IPaxByDestinationGridColumn[] = [];
    scrollableColumns: IPaxByDestinationGridColumn[];
    PAGE_SIZE_SCROLLABLE_COLUMNS = 5;
    numberOfFrozenCols: number;
    numberOfScrollableColumns: number;
    rowsPerPage = ITEMS_PER_PAGE;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    lazyLoadEvent: LazyLoadEvent;
    requestParams: any;
    isSearchFilter: boolean;
    currentSearch: string;
    hideZeros: boolean;
    lowerBoundColumn: number;
    upperBoundColumn: number;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public paxOverviewDataService: PaxOverviewDataService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        private readonly paxOverviewService: PaxOverviewService,
        public paxGridService: PaxGridService,
        public paxOverviewParamsService: PaxOverviewParamsService
    ) {
        this.setFrozenColumns();
    }

    private setFrozenColumns(): void {
        this.allCols = _cloneDeep(PAX_DESTINATION_FROZEN_COLUMNS);
    }

    ngOnInit() {
        this.listenToSearchChanges();
    }

    listenToSearchChanges(): void {
        this.paxOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.paxByDestinationTable.reset();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populatePaxByDestinationTable();
    }

    getRequestParams(event: LazyLoadEvent): void {
        const params: any = {
            subregionIds: this.configuration.subregions.map(subregion => subregion.id),
            countryIds: _uniqBy(this.configuration.countries, 'id').map(country => country.id),
            companyIds: this.configuration.companies.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
            includeZeros: !this.hideZeros,
            size: event?.rows,
            page: this.isSearchFilter ? 0 : event?.first / event?.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };

        if (event?.sortField) {
            params.sort = [`${event.sortField},${event?.sortOrder === -1 ? 'desc' : 'asc'}`];
        }

        if (this.isSearchFilter) {
            this.paxByDestinationTable.first = 0;
            this.isSearchFilter = false;
        }

        return params;
    }

    populatePaxByDestinationTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.paxOverviewService.getPaxByDestination(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.setPeriodColumns(resp.body['content']);
                    this.setVisibleColumns();
                    this.setNumberOfColumns();
                    this.tableRows = resp.body['content'].map((row, index) => this.setLabels(row, index));
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.paxByDestinationTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    delete this.selectedRow;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    private setNumberOfColumns() {
        this.numberOfFrozenCols = this.visibleCols.filter(col => col.frozen)?.length;
        this.numberOfScrollableColumns = this.visibleCols.filter(col => !col.frozen)?.length;
    }

    setVisibleColumns(): void {
        this.visibleCols = this.allCols.filter(col => col.frozen);
        this.scrollableColumns = this.allCols.filter(col => !col.frozen);
        const visibleScrollableColumns: IPaxByDestinationGridColumn[] = this.scrollableColumns.slice(this.lowerBoundColumn || 0, this.upperBoundColumn || Math.min(this.PAGE_SIZE_SCROLLABLE_COLUMNS, this.scrollableColumns?.length));
        this.visibleCols = [...this.visibleCols, ...visibleScrollableColumns];
    }

    refreshGrid(): void {
        this.populatePaxByDestinationTable();
    }

    setPeriodColumns(rows): void {
        if (!rows?.length) {
            return;
        }
        rows[0].values.sort((a, b) => b.period - a.period);
        rows[0].values.forEach((period: IPaxPeriodColumn, index: number) => {
            const column: IPaxByDestinationGridColumn = _cloneDeep(PAX_DESTINATION_MONTH_COLUMN);
            column.header = this.paxGridService.getColumnHeader(period, this.granularity);
            if (!index) {
                column.frozen = true;
            } else {
                column.frozen = false;
            }
            const isExist = this.allCols.find(col => col?.header === column?.header);
            if (!isExist) {
                this.allCols.push(column);
            }
        });

    }

    changeColumnsPage(event: PaginatorState): void {
        const cols = this.scrollableColumns.slice(event.first, event.first + event.rows);
        this.visibleCols = this.visibleCols.filter(col => !(!col.frozen && col.field === 'value'));
        this.visibleCols = [...this.visibleCols, ...cols];

        this.upperBoundColumn = event.first + event.rows;
        this.lowerBoundColumn = event.first;
        this.setNumberOfColumns();
    }

    setLabels(row, index: number): IPaxByDestinationRow {
        return {
            ...row,
            id: index,
            subregion: {
                ...row.subregion,
                label: this.helperService.setLabelOnEntity(row.subregion, ['code', 'name'], 'shortName')
            },
            country: {
                ...row.country,
                label: this.helperService.setLabelOnEntity(row.country, ['code', 'name'])
            },
            company: {
                ...row.company,
                label: this.helperService.setLabelOnEntity(row.company, ['code', 'name'])
            },
            operation: {
                ...row.operation,
                label: this.helperService.setLabelOnEntity(row.operation, ['code', 'name'])
            },
            destinationCountry: {
                ...row.destinationCountry,
                label: this.helperService.setLabelOnEntity(row.destinationCountry, ['code', 'name'])
            }
        };
    }

    toggleZeros(): void {
        this.hideZeros = !this.hideZeros;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populatePaxByDestinationTable();
    }

    rowTrackById = (index: number, item: any) => item.id;
}
