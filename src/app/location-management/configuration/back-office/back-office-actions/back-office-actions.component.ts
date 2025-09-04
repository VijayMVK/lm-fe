import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {
  ParsingInProgressDialogComponent
} from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import {ParsingInProgressService} from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import {CONFIGURATION_CAROUSEL_ITEMS} from 'app/location-management/utils/location-carousel.constants';
import {BackOfficeDataService} from '../back-office-data.service';
import {BackOfficeService} from '../back-office.service';
import {MatDialogRef} from '@angular/material/dialog';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-back-office-actions',
    templateUrl: './back-office-actions.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class BackOfficeActionsComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    exportParams: any;
    gridHasRows: boolean;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly backOfficeService: BackOfficeService,
        private readonly backOfficeDataService: BackOfficeDataService
    ) {}

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.backOfficeDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const { locationIds, ...requestParams } = this.exportParams;

        this.displayParsingInProgressDialog();
        this.backOfficeService
            .exportExcel(requestParams, locationIds)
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
