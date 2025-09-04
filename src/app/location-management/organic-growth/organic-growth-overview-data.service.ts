import { Injectable } from '@angular/core';
import { IRequestParameter } from 'app/location-management/models/organic-growth-general-info.model';
import { IOrganicGrowthPeriod } from 'app/location-management/models/organic-growth.model';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class OrganicGrowthOverviewDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly currentPeriod: Subject<IOrganicGrowthPeriod> = new Subject();
    private readonly refreshPeriod: Subject<number> = new Subject();
    private readonly currentFilterType: Subject<number> = new Subject();
    private readonly tableData: Subject<IRequestParameter> = new Subject();
    private readonly tableRowsRefresh: Subject<string> = new Subject();

    constructor() {}

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getCurrentPeriod(): Observable<IOrganicGrowthPeriod> {
        return this.currentPeriod.asObservable();
    }

    setCurrentPeriod(currentPeriod: IOrganicGrowthPeriod): void {
        this.currentPeriod.next(currentPeriod);
    }

    getRefreshedPeriod(): Observable<number> {
        return this.refreshPeriod.asObservable();
    }

    setRefreshedPeriod(periodId: number): void {
        this.refreshPeriod.next(periodId);
    }

    getCurrentFilterType(): Observable<number> {
        return this.currentFilterType.asObservable();
    }

    setCurrentFilterType(currentFilterType: number): void {
        this.currentFilterType.next(currentFilterType);
    }

    getTableData(): Observable<IRequestParameter> {
        return this.tableData.asObservable();
    }

    setTableData(tableData: IRequestParameter): void {
        this.tableData.next(tableData);
    }

    getTableRowsRefresh(): Observable<string> {
        return this.tableRowsRefresh.asObservable();
    }

    setTableRowsRefresh(successMessage?: string): void {
        this.tableRowsRefresh.next(successMessage);
    }
}