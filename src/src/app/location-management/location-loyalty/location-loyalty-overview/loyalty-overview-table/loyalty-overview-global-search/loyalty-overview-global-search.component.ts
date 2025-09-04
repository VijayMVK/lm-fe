import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { LocationLoyaltyDataService } from '../../../location-loyalty-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-loyalty-overview-global-search',
    templateUrl: './loyalty-overview-global-search.component.html',
    styleUrls: ['../../../../location-loyalty.scss']
})
export class LocationLoyaltyOverviewGlobalSearchComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    currentSearchControl: FormControl = new FormControl('');

    constructor(
        private readonly locationLoyaltyDataService: LocationLoyaltyDataService
    ) { }

    ngOnInit() {
        this.handleSearchInput();
        this.listenToSearchChanges();
    }

    handleSearchInput(): void {
        this.currentSearchControl.valueChanges.pipe(debounceTime(1000), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe(value => {
            if (value !== null) {
                this.emitCurrentSearch(value);
            }
        });
    }

    emitCurrentSearch(currentSearch: string): void {
        this.locationLoyaltyDataService.setCurrentSearch(currentSearch);
    }

    listenToSearchChanges(): void {
        this.locationLoyaltyDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearchControl.setValue(resp);
            });
    }

    clearSearch(): void {
        this.emitCurrentSearch('');
        this.currentSearchControl.setValue(null);
    }
}
