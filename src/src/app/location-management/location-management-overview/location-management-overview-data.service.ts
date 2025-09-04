import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementOverviewDataService {
    private currentSearch: Subject<string> = new Subject();
    private tableParamsSubject: Subject<any> = new Subject();
    private tableData: Subject<{ exportParams: any; gridHasRows: boolean }> = new Subject();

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
}
