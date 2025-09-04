import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeOverviewDataService {
    private tableParamsSubject: Subject<any> = new Subject();
    private exportDataSubject: Subject<{ exportParams: any; gridHasRows: boolean }> = new Subject();
    private currentSearch: Subject<string> = new Subject();
    private selectedPeriod: Subject<Date> = new Subject();
    private tableRowsRefresh: Subject<string> = new Subject();
    private kpisRefresh: Subject<void> = new Subject();
    private closeRightPanel: Subject<void> = new Subject();

    constructor() {}

    getTableParamsSubject(): Observable<any> {
        return this.tableParamsSubject.asObservable();
    }

    setTableParamsSubject(tableParams: any): void {
        this.tableParamsSubject.next(tableParams);
    }

    getExportDataSubject(): Observable<any> {
        return this.exportDataSubject.asObservable();
    }

    setExportDataSubject(tableData: any): void {
        this.exportDataSubject.next(tableData);
    }

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getSelectedPeriod(): Observable<Date> {
        return this.selectedPeriod.asObservable();
    }

    setSelectedPeriod(selectedPeriod: Date): void {
        this.selectedPeriod.next(selectedPeriod);
    }

    getTableRowsRefresh(): Observable<string> {
        return this.tableRowsRefresh.asObservable();
    }

    setTableRowsRefresh(successMessage?: string): void {
        this.tableRowsRefresh.next(successMessage);
    }

    getKpisRefresh(): Observable<void> {
        return this.kpisRefresh.asObservable();
    }

    setKpisRefresh(): void {
        this.kpisRefresh.next();
    }

    getCloseRightPanel(): Observable<void> {
        return this.closeRightPanel.asObservable();
    }

    setCloseRightPanel(): void {
        this.closeRightPanel.next();
    }
}
