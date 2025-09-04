import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LazyLoadEvent } from 'primeng/api';
import { LOCATION_LAYOUT_ARCHIVED_VERSIONS_COLUMNS } from './location-layout-archived-versions.constants';
import {
    ILocationLayoutArchivedVersionsFilters,
    LocationLayoutArchivedVersionsFilters
} from 'app/location-management/models/location-layout-archived-versions-filters.model';
import { MatDialog } from '@angular/material/dialog';
import { Table } from 'primeng/table';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { ShareLayoutDialogComponent } from '../../location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';
import { LocationLayoutOverviewService } from '../../location-layout-overview/location-layout-overview.service';
import { LocationLayoutUtilsService } from '../../location-layout-utils.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpLocationCustomError } from 'app/location-management/models/http-location-custom-error.model';
import { extractCustomErrorMessageFromBlob } from 'app/location-management/utils/location-layout-general.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/lodash-utils/utils';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-location-layout-archived-versions',
    templateUrl: './location-layout-archived-versions.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutArchivedVersionsComponent implements OnInit {
    @ViewChild('archivedVersionsTable') archivedVersionsTable: Table;
    @Input('locationDetails') locationDetails: ILocationDetails;
    @Output() layoutDetailsOpened: EventEmitter<ILayoutVersion> = new EventEmitter<ILayoutVersion>();

    gridCols: IGridColumn[] = LOCATION_LAYOUT_ARCHIVED_VERSIONS_COLUMNS;
    tableRows: ILayoutVersion[] = [];
    filters: ILocationLayoutArchivedVersionsFilters;
    isSearchFilter: boolean;
    lazyLoadEvent: LazyLoadEvent = {};
    requestParams: any;
    loading$ = new BehaviorSubject<boolean>(false);

    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    currentSearch: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly dialog: MatDialog,
        public cdr: ChangeDetectorRef,
        public helperService: HelperService,
        public locationLayoutEditViewService: LocationLayoutEditViewService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly locationLayoutOverviewService: LocationLayoutOverviewService,
        private readonly locationLayoutUtilsService: LocationLayoutUtilsService,
        private readonly parsingInProgressService: ParsingInProgressService
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
    }

    ngOnInit() {
        this.filters = new LocationLayoutArchivedVersionsFilters();
        this.listenToSearchChanges();
    }

    lazyLoad($event: LazyLoadEvent): void {
        this.lazyLoadEvent = $event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateArchivedVersionsTable();
    }

    getRequestParams(event?: LazyLoadEvent): void {
        const params: any = {
            size: event ? event.rows : this.lazyLoadEvent.rows,
            locationId: this.locationDetails.id,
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
            params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'createdDate');
            this.isSearchFilter = false;
        } else {
            if (!this.lazyLoadEvent.sortField) {
                this.lazyLoadEvent.sortOrder = -1;
            }
            params.sort = this.helperService.sort(this.lazyLoadEvent.sortField, this.lazyLoadEvent.sortOrder, 'createdDate');
        }

        return params;
    }

    private getFilterParams(params: any): void {
        if (this.hasEmptyFilters()) {
            return;
        }

        const textFilterFields = this.gridCols.filter(col => col.filterType === 'text').map(col => col.filterField);
        textFilterFields.forEach(field => {
            if (this.filters[field]) {
                params[field] = this.filters[field];
            }
        });

        const dateFilterFields = this.gridCols.filter(col => col.filterType === 'date').map(col => col.filterField);

        dateFilterFields.forEach(field => {
            if (this.filters[field]) {
                const date = this.filters[field];
                const [day, month, year] = [
                    date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
                    date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
                    date.getFullYear()
                ];
                params[field] = [day, month, year].join('/');
            }
        });
    }

    private hasEmptyFilters(): boolean {
        const emptyFilters = new LocationLayoutArchivedVersionsFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    private populateArchivedVersionsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.locationLayoutEditViewService
            .getArchivedLayouts(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                { 
                    next: resp => {
                        this.tableRows = resp.body['content'];
                        this.totalRecords = resp.body['totalElements'];
                        this.firstRecord = this.archivedVersionsTable.first + 1;
                        this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                        this.loading$.next(false);
                        this.helperService.detectChanges(this.cdr);
                    },
                    error: () => {this.loading$.next(false);}
                }
            );
    }

    listenToSearchChanges(): void {
        this.locationLayoutEditViewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    clearFilters(): void {
        this.filters = new LocationLayoutArchivedVersionsFilters();
        this.archivedVersionsTable.reset();
    }

    rowTrackById = (index: number, item: any) => {
        return item.id;
    };

    openLayoutDetails(layout: ILayoutVersion) {
        this.layoutDetailsOpened.next(layout);
    }

    downloadLayoutPackage(layout: ILayoutVersion): void {
        const params = {
            ids: [layout.id]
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
            (async () => {
                const customErrorMessage: HttpLocationCustomError = await extractCustomErrorMessageFromBlob(err);
                this.locationLayoutUtilsService.onErrorDownloadPackage(customErrorMessage);
                this.parsingInProgressService.closeParsingInProgressDialog();
            })();
        }
    });
    }

    shareLayout(layout: ILayoutVersion) {
        const body = {
            ids: [layout.id],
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
}
