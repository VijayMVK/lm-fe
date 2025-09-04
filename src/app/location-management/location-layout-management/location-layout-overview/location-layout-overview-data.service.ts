import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LocationLayoutOverviewDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly tableParamsSubject: Subject<any> = new Subject();
    private readonly tableData: Subject<{ exportParams: any; gridHasRows: boolean }> = new Subject();
    private readonly tableRowsRefresh: Subject<string> = new Subject();

    constructor() {}

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getTableParamsSubject(): Observable<any> {
        return this.tableParamsSubject.asObservable();
    }

    setTableParamsSubject(tableParams: any): void {
        this.tableParamsSubject.next(tableParams);
    }

    getTableData(): Observable<any> {
        return this.tableData.asObservable();
    }

    setTableData(tableData: any): void {
        this.tableData.next(tableData);
    }

    getTableRowsRefresh(): Observable<string> {
        return this.tableRowsRefresh.asObservable();
    }

    setTableRowsRefresh(successMessage?: string): void {
        this.tableRowsRefresh.next(successMessage);
    }
}
