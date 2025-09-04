import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { CitiesDataService } from '../cities-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-cities-search',
    templateUrl: './cities-search.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class CitiesSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);    

    currentSearch: string;

    constructor(public citiesDataService: CitiesDataService) {}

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
        this.citiesDataService.setCurrentSearch(this.currentSearch);
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }
}
