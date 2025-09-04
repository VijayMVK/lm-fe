import { AfterViewChecked, ChangeDetectorRef, Component, DestroyRef, ElementRef, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ILocationGeneralInfo } from 'app/location-management/models/location-general-info.model';
import { IPaxConfigurationSelection } from 'app/location-management/utils/pax-configuration-selection.model';
import { IRuleAggregation } from 'app/location-management/utils/rule-aggregation.model';
import { ITEMS_PER_PAGE } from 'app/location-management/utils/constants/pagination.constants';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';
import { BehaviorSubject, fromEvent } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PaxConfigurationService } from '../../pax-configuration.service';
import { MAIN_STORE_TABLE_COLUMNS } from './pax-configuration-main-store-selection-table.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-main-store-selection-dialog',
    templateUrl: './pax-configuration-main-store-selection-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss']
})
export class PaxConfigurationMainStoreSelectionDialogComponent implements OnInit, AfterViewChecked {
    @ViewChild('mainStoreTable', { static: true }) mainStoreTable: Table;
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);

    rule: IRuleAggregation;
    configuration: IPaxConfigurationSelection;
    currentSearch: string;
    tableColumns = MAIN_STORE_TABLE_COLUMNS;
    tableRows: ILocationGeneralInfo[] = [];
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    rowsPerPage = ITEMS_PER_PAGE;
    isSearchFilter: boolean;
    lazyLoadEvent: LazyLoadEvent;
    mainStore: ILocationGeneralInfo;
    mainStoreChanged: boolean;
    requestParams: any;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        @Inject(MAT_DIALOG_DATA)
        public data: { rule: IRuleAggregation; configuration: IPaxConfigurationSelection; mainStore: ILocationGeneralInfo },
        private readonly dialogRef: MatDialogRef<PaxConfigurationMainStoreSelectionDialogComponent>,
        public paxConfigService: PaxConfigurationService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        ({ rule: this.rule, configuration: this.configuration, mainStore: this.mainStore } = this.data);
        this.handleSearchInput();
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateMainStoreTable();
    }

    getRequestParams(event: LazyLoadEvent): void {
        const params: any = {
            size: event.rows,
            page: this.isSearchFilter ? 0 : event.first / event.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
            ...(this.configuration?.company ? { companyId: this.configuration?.company?.id } : {}),
            operationId: this.rule?.operation?.id,
            terminalId: this.rule?.terminal?.id,
            subregionId: this.configuration?.subregion?.id,
            terminalPassengerTypeForPax: this.rule?.terminalPassengerType
        };

        if (!event.sortField) {
            event.sortOrder = -1;
        }

        params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'id');

        if (this.isSearchFilter) {
            this.mainStoreTable.first = 0;
            this.isSearchFilter = false;
        }

        return params;
    }

    populateMainStoreTable() {
        queueMicrotask(() => this.loading$.next(true));
        this.paxConfigService
            .getStores(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            { 
                next: resp => {
                    this.tableRows = resp.body['content'];
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.mainStoreTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                 error: () => {this.loading$.next(false);}
            }
        );
    }

    isMainStore(store: ILocationGeneralInfo): boolean {
        return !!this.mainStore && this.mainStore.id === store.id;
    }

    setMainStore(store: ILocationGeneralInfo): void {
        this.mainStore = store;
        this.mainStoreChanged = true;
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000),
                distinctUntilChanged(),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.isSearchFilter = true;
        this.lazyLoad(this.lazyLoadEvent);
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }

    rowTrackById = (index: number, item: any) => item.id;

    close(): void {
        this.dialogRef.close();
    }

    save(): void {
        this.dialogRef.close(this.mainStore);
    }
}
