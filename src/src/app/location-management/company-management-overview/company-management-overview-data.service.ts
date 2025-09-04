import {Injectable} from '@angular/core';
import {Observable, Subject} from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementOverviewDataService {
    private currentSearch: Subject<string> = new Subject();
    private currentKpiStatusList: Subject<string[]> = new Subject();
    private tableData: Subject<{ exportParams: any; gridHasRows: boolean }> = new Subject();

    constructor() {}

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getCurrentKpiStatusList(): Observable<string[]> {
        return this.currentKpiStatusList.asObservable();
    }

    setCurrentKpiStatusList(currentKpiStatusList: string[]): void {
        this.currentKpiStatusList.next(currentKpiStatusList);
    }

    getTableData(): Observable<any> {
        return this.tableData.asObservable();
    }

    setTableData(tableData: any): void {
        this.tableData.next(tableData);
    }
}
