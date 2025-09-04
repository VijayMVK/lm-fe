import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { PaxOverviewDataService } from '../pax-overview-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-pax-overview-global-search',
    templateUrl: './pax-overview-global-search.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxOverviewGlobalSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);

    currentSearch: string;

    constructor(private readonly paxOverviewDataService: PaxOverviewDataService) {}

    ngOnInit() {
        this.handleSearchInput();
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
        this.paxOverviewDataService.setCurrentSearch(this.currentSearch);
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }
}
