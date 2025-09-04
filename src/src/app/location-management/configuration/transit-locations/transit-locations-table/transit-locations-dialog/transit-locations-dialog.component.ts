import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ITransitLocationRow } from 'app/location-management/models/transit-location-table-row.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITerminal } from 'app/location-management/utils/terminal.model';
import { TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS } from './transit-locations-dialog-table.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { Table } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-transit-locations-dialog',
    templateUrl: './transit-locations-dialog.component.html',
    styleUrls: ['../../../configuration-management.scss'],
})
export class TransitLocationsDialogComponent implements AfterViewChecked, AfterViewInit {
    @ViewChild('terminalsTable') terminalsTable!: Table | TreeTable;

    tableColumns = TRANSIT_LOCATIONS_DIALOG_TABLE_COLUMNS;
    tableRows: ITerminal[];
    transitLocation: ITransitLocationRow;
    hasVerticalScrollbar = false;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: { transitLocation: ITransitLocationRow },
        private readonly dialogRef: MatDialogRef<TransitLocationsDialogComponent>,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
    ) {
        queueMicrotask(() => this.loading$.next(true));
        this.transitLocation = this.data.transitLocation;
        this.tableRows = this.data.transitLocation.terminals;
        this.loading$.next(false);
    }

    ngAfterViewChecked() {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.hasVerticalScrollbar = this.helperService.gridHasVerticalScrollbar(this.terminalsTable);
        });
    }

    rowTrackById = (index: number, item: any) => item.id;

    close() {
        this.dialogRef.close();
    }
}
