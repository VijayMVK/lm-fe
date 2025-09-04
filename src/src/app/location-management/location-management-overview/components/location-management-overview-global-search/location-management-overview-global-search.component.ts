import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { LocationManagementOverviewDataService } from '../../location-management-overview-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-overview-global-search',
    templateUrl: './location-management-overview-global-search.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationManagementOverviewGlobalSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;
    
    private readonly destroyRef = inject(DestroyRef);

    currentSearch: string;

    constructor(
        private locationManagementOverviewDataService: LocationManagementOverviewDataService,
        private overviewPageSessionStorageService: OverviewPageSessionStorageService
    ) {
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.LOCATIONS_TABLE_PARAMS);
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
                debounceTime(1000)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.locationManagementOverviewDataService.setCurrentSearch(this.currentSearch);
    }

    private listenToKpiSelection(): void {
        this.locationManagementOverviewDataService
            .getTableParamsSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.currentSearch = '';
            });
    }

    listenToSearchChanges(): void {
        this.locationManagementOverviewDataService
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
