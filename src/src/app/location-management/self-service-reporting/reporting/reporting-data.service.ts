import { Injectable } from '@angular/core';
import { IReportingRow } from 'app/location-management/models/reporting-table-row.model';
import { Subject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ReportingDataService {
    private currentSearch: Subject<string> = new Subject();
    private tableData: Subject<{ exportParams: any }> = new Subject();
    private downloadData: Subject<IReportingRow> = new Subject();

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

    getDownloadData(): Observable<IReportingRow> {
        return this.downloadData.asObservable();
    }

    setDownloadData(tableData: IReportingRow): void {
        this.downloadData.next(tableData);
    }
}
