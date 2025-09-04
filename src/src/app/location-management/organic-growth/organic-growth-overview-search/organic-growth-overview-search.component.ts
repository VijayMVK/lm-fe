import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-organic-growth-overview-search',
    templateUrl: './organic-growth-overview-search.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class OrganicGrowthOverviewSearchComponent implements OnInit {
    searchControl: FormControl;

    private readonly destroyRef = inject(DestroyRef);

    constructor(private readonly organicGrowthOverviewDataService: OrganicGrowthOverviewDataService) {}

    ngOnInit() {
        this.instantiateFormControl();
        this.handleSearchInput();
    }

    private handleSearchInput(): void {
        this.searchControl.valueChanges
            .pipe(
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => {
                this.emitCurrentSearch();
            });
    }

    emitCurrentSearch(): void {
        const currentSearch = this.searchControl.value;
        this.organicGrowthOverviewDataService.setCurrentSearch(currentSearch);
    }

    private instantiateFormControl(): void {
        this.searchControl = new FormControl();
    }

    clearSearch(): void {
        this.searchControl.reset();
    }
}