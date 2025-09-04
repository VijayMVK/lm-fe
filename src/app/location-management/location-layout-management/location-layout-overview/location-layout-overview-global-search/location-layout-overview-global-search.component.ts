import { Component, ElementRef, OnInit, ViewChild, DestroyRef, inject } from '@angular/core';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-overview-global-search',
    templateUrl: './location-layout-overview-global-search.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutOverviewGlobalSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    currentSearch: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly locationLayoutOverviewDataService: LocationLayoutOverviewDataService,
        private readonly overviewPageSessionStorageService: OverviewPageSessionStorageService
    ) {
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.LOCATIONS_LAYOUT_TABLE_PARAMS);
    }

    ngOnInit() {
        this.handleSearchInput();
        this.listenToKpiSelection();
        this.listenToSearchChanges();
        this.checkSessionStorage();
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.locationLayoutOverviewDataService.setCurrentSearch(this.currentSearch);
    }

    private listenToKpiSelection(): void {
        this.locationLayoutOverviewDataService
            .getTableParamsSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.currentSearch = '';
            });
    }

    listenToSearchChanges(): void {
        this.locationLayoutOverviewDataService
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

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }
}
