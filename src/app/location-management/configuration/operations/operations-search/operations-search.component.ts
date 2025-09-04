import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { OperationsDataService } from '../operations-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-operations-search',
    templateUrl: './operations-search.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class OperationsSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);
    
    currentSearch: string;

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public operationsDataService: OperationsDataService
    ) {
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.OPERATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.handleSearchInput();
        this.listenToSearchChanges();
        this.checkSessionStorage();
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000)
            )
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.operationsDataService.setCurrentSearch(this.currentSearch);
    }

    checkSessionStorage(): void {
        if (!this.overviewPageSessionStorageService.isObjectInSessionStorage()) {
            return;
        }
        this.updateGlobalSearchFromSessionStorage();
    }

    private updateGlobalSearchFromSessionStorage(): void {
        this.currentSearch = this.overviewPageSessionStorageService.updateGlobalSearch();
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }

    listenToSearchChanges(): void {
        this.operationsDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
            });
    }
}
