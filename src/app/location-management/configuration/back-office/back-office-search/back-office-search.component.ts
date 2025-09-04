import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { BackOfficeDataService } from '../back-office-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-back-office-search',
    templateUrl: './back-office-search.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class BackOfficeSearchComponent implements OnInit {
    @ViewChild('searchInput', {static: true}) searchInput: ElementRef;
    
    private readonly destroyRef = inject(DestroyRef);

    currentSearch: string;

    constructor(public backOfficeDataService: BackOfficeDataService) {}

    ngOnInit() {
        this.handleSearchInput();
        this.listenToSearchChanges();
    }

    handleSearchInput(): void {
        fromEvent(this.searchInput.nativeElement, 'keyup')
            .pipe(
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.backOfficeDataService.setCurrentSearch(this.currentSearch);
    }

    listenToSearchChanges(): void {
        this.backOfficeDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
            });
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.emitCurrentSearch();
    }
}
