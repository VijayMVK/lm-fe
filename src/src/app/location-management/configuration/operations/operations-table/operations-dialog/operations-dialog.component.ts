import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IOperationRow } from 'app/location-management/models/operation-table-row.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { OPERATIONS_COMPANIES_TABLE_COLUMNS, OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS } from './operations-dialog-table.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { Table } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-operations-dialog',
    templateUrl: './operations-dialog.component.html',
    styleUrls: ['../../../configuration-management.scss']
})
export class OperationsDialogComponent implements OnInit, AfterViewChecked, AfterViewInit {
    @ViewChild('dialogTable') dialogTable!: Table | TreeTable;

    tableColumns;
    tableRows: IOperationRow[];
    operation: IOperationRow;
    display: string;
    hasVerticalScrollbar = false;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: { operation: IOperationRow; display: string },
        private readonly dialogRef: MatDialogRef<OperationsDialogComponent>,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef
    ) {
        this.operation = this.data.operation;
        this.display = this.data.display;
    }

    ngOnInit() {
        queueMicrotask(() => this.loading$.next(true));
        this.setTableColumnsAndRows();
        this.loading$.next(false);
    }

    ngAfterViewChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.hasVerticalScrollbar = this.helperService.gridHasVerticalScrollbar(this.dialogTable);
        });
    }

    private setTableColumnsAndRows(): void {
        switch (this.display) {
            case 'companies':
                this.tableColumns = OPERATIONS_COMPANIES_TABLE_COLUMNS;
                this.tableRows = JSON.parse(JSON.stringify(this.operation.companies));
                break;
            case 'transitLocations':
                this.tableColumns = OPERATIONS_TRANSIT_LOCATIONS_TABLE_COLUMNS;
                this.tableRows = JSON.parse(JSON.stringify(this.operation.transitLocations));
                this.tableRows.forEach(row => (row.type = row.type ? row.type.name : ''));
                break;
        }
    }

    rowTrackById = (index: number, item: any) => item.id;

    close(): void {
        this.dialogRef.close();
    }
}
