import {Component, DestroyRef, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import {OverviewPageSessionStorageService} from 'app/location-management/utils/overview-page-session-storage.service';
import {LOCATION_SESSION_STORAGE} from 'app/location-management/utils/location-management-session-storage.constants';
import {fromEvent} from 'rxjs';
import {debounceTime} from 'rxjs/operators';

import {CompanyManagementOverviewDataService} from '../company-management-overview-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-overview-general-search',
    templateUrl: './company-management-overview-general-search.component.html',
    styleUrls: ['../../location-management.scss']
})
export class CompanyManagementOverviewGeneralSearchComponent implements OnInit {
    @ViewChild('searchInput', { static: true }) searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);

    currentSearch: string;

    constructor(
        private companyManagementOverviewDataService: CompanyManagementOverviewDataService,
        private overviewPageSessionStorageService: OverviewPageSessionStorageService
    ) {
        this.overviewPageSessionStorageService.setObjectName(LOCATION_SESSION_STORAGE.COMPANY_TABLE_PARAMS);
    }

    ngOnInit() {
        this.handleSearchInput();
        this.listenToKpiSelection();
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

    private listenToKpiSelection(): void {
        this.companyManagementOverviewDataService
            .getCurrentKpiStatusList()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.currentSearch = '';
            });
    }

    emitCurrentSearch(): void {
        this.companyManagementOverviewDataService.setCurrentSearch(this.currentSearch);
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
