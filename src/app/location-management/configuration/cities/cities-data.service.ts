import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ICity } from 'app/location-management/models/city.model';
import { Subject, Observable } from 'rxjs';
import { CitiesAddEditDialogComponent } from './cities-add-edit-dialog/cities-add-edit-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class CitiesDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly tableData: Subject<{ exportParams: any }> = new Subject();
    private readonly gridRefresh: Subject<boolean> = new Subject();
    private readonly dialogWidth = '600px';

    constructor(private readonly dialog: MatDialog) {}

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

    getGridRefresh(): Observable<boolean> {
        return this.gridRefresh.asObservable();
    }

    setGridRefresh(refresh: boolean): void {
        this.gridRefresh.next(refresh);
    }

    openAddEditDialog(city?: ICity): void {
        this.dialog.open(CitiesAddEditDialogComponent, {
            data: { city },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        }).afterClosed().subscribe(resp => {
            if (resp) {
                this.setGridRefresh(true);
            }
        });
    }
}
