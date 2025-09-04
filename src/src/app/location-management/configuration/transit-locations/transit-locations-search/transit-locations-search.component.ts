import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { TransitLocationsDataService } from '../transit-locations-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-transit-locations-search',
    templateUrl: './transit-locations-search.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class TransitLocationsSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);
    

    currentSearch: string;

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public transitLocationsDataService: TransitLocationsDataService
    ) {
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.TRANSIT_LOCATIONS_TABLE_PARAMS);
    }

    ngOnInit() {
        this.handleSearchInput();
        this.listenToSearchChanges();
        this.checkSessionStorage();
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(debounceTime(1000), takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.transitLocationsDataService.setCurrentSearch(this.currentSearch);
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }

    listenToSearchChanges(): void {
        this.transitLocationsDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
            });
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
}
