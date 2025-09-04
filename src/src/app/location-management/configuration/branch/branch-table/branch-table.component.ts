import {ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnInit, ViewChild} from '@angular/core';
import {BranchFilters, IBranchFilters} from 'app/location-management/models/branch-filters.model';
import {IBranch} from 'app/location-management/models/branch.model';
import {LocationManagementTrackByService} from 'app/location-management/utils/location-management-track-by.service';
import {LazyLoadEvent} from 'primeng/api';
import {Table} from 'primeng/table';
import {BehaviorSubject} from 'rxjs';
import {BranchDataService} from '../branch-data.service';
import {BranchService} from '../branch.service';
import {BRANCH_ALL_COLUMNS} from './branch-table-columns.constants';
import {BranchAddEditDialogComponent} from '../branch-add-edit-dialog/branch-add-edit-dialog.component';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {MatDialog} from '@angular/material/dialog';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { _isEqual } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-branch-table',
    templateUrl: './branch-table.component.html',
    styleUrls: ['../../configuration-management.scss'],
})
export class BranchTableComponent implements OnInit {
    @ViewChild('branchTable', {static:true}) branchTable: Table;

    private readonly destroyRef = inject(DestroyRef);
    
    rowsPerPage: number;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    loading$ = new BehaviorSubject<boolean>(false);

    requestParams: any;
    currentSearch: string;

    selectedIds: number[] = [];

    allCols = BRANCH_ALL_COLUMNS;
    innerWidth: number;

    tableRows: IBranch[] = [];
    filters: IBranchFilters;
    isSearchFilter: boolean;

    lazyLoadEvent: LazyLoadEvent;
    private readonly dialogWidth = '600px';

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public branchDataService: BranchDataService,
        public branchService: BranchService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        private readonly dialog: MatDialog,
    ) {
        this.rowsPerPage = ITEMS_PER_PAGE;
        this.isSearchFilter = false;
    }

    ngOnInit() {
        this.filters = new BranchFilters();
        this.onResize();
        this.listenToSearchChanges();
        this.listenToTableRefresh();
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    listenToSearchChanges() {
        this.branchDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.clearFilters();
            });
    }

    listenToTableRefresh(): void {
        this.branchDataService
            .getTableRowsRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.requestParams = this.getRequestParams(this.lazyLoadEvent);
                this.populateBranchTable();
            });
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateBranchTable();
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
        this.filters = new BranchFilters();
        this.branchTable.reset();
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
            this.firstRecord = this.branchTable.first + 1;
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
        const emptyFilters = new BranchFilters();
        return _isEqual(this.filters, emptyFilters);
    }

    openAddEditDialog(branch: IBranch): void {
        this.dialog.open(BranchAddEditDialogComponent, {
            data: { branch },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
        });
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
        this.branchDataService.setTableData(tableData);
    }

    private populateBranchTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.branchService
            .getBranch(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            { 
                next: resp => {
                    this.tableRows = resp.body['content'].map(row => this.setLabelOnAllFields(row));
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.branchTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.loading$.next(false);
                    this.emitTableData();
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);;}
            }
        );
    }

    private setLabelOnAllFields(gridRow: IBranch): IBranch {
        return {
            ...gridRow,
            country: { ...gridRow.country, label: this.helperService.setLabelOnEntity(gridRow.country, ['code', 'name']) },
            label: this.helperService.setLabelOnEntity(gridRow, ['code', 'name']),
        };
    }

    rowTrackById = (index: number, item: any) => item.id;
}
