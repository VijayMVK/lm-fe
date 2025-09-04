import {Injectable} from '@angular/core';
import {Observable, Subject} from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class BranchDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly tableData: Subject<{ exportParams: any }> = new Subject();
    private readonly tableRowsRefresh: Subject<void> = new Subject();

    constructor() {}

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getTableData(): Observable<any> {
        return this.tableData.asObservable();
    }

    setTableData(tableData: any): void {
        this.tableData.next(tableData);
    }

    getTableRowsRefresh(): Observable<void> {
        return this.tableRowsRefresh.asObservable();
    }

    setTableRowsRefresh(): void {
        this.tableRowsRefresh.next();
    }
}
