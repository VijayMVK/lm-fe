import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-overview-global-search',
    templateUrl: './location-size-overview-global-search.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationSizeOverviewGlobalSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);

    currentSearch: string;

    constructor(public locationSizeOverviewDataService: LocationSizeOverviewDataService) {}

    ngOnInit() {
        this.handleSearchInput();
        this.listenToKpiSelection();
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
        this.locationSizeOverviewDataService.setCurrentSearch(this.currentSearch);
    }

    private listenToKpiSelection(): void {
        this.locationSizeOverviewDataService
            .getTableParamsSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (!resp) {
                    return;
                }
                this.currentSearch = '';
            });
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }
}
