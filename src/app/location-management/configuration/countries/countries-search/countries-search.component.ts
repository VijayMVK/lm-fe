import { Component, DestroyRef, ElementRef, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { CountriesDataService } from '../countries-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-countries-search',
    templateUrl: './countries-search.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class CountriesSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;


    currentSearch: string;

    constructor(
        public overviewPageSessionStorageService: OverviewPageSessionStorageService,
        public countriesDataService: CountriesDataService,
        public destroyRef?: DestroyRef
    ) {
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS);
    }

    ngOnInit() {
        this.handleSearchInput();
        this.listenToSearchChanges();
        this.checkSessionStorage();
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.countriesDataService.setCurrentSearch(this.currentSearch);
    }

    listenToSearchChanges(): void {
        this.countriesDataService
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
