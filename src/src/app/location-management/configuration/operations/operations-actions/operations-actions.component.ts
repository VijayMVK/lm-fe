import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { OperationsDataService } from '../operations-data.service';
import { OperationsService } from '../operations.service';
import { MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-operations-actions',
    templateUrl: './operations-actions.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class OperationsActionsComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    exportParams: any;
    gridHasRows: boolean;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly operationsService: OperationsService,
        private readonly operationsDataService: OperationsDataService
    ) {}

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.operationsDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcelOperations(): void {
        this.displayParsingInProgressDialog();
        this.operationsService
            .exportExcelOperations(this.exportParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressDialogRef.close();
            });
    }

    exportExcelOperationsTransitLocations(): void {
        this.displayParsingInProgressDialog();
        this.operationsService
            .exportExcelOperationsTransitLocations(this.exportParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressDialogRef.close();
            });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
    }
}
