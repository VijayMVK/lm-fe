import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';

import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { LOCATION_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { DatePipe } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-overview-actions',
    templateUrl: './location-layout-overview-actions.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutOverviewActionsComponent implements OnInit {
    @Input() unitOfMeasure: string;

    gridHasRows: boolean;
    exportParams: any = {};
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly locationLayoutOverviewService: LocationLayoutOverviewService,
        private readonly locationLayoutOverviewDataService: LocationLayoutOverviewDataService,
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly datePipe: DatePipe
    ) {}

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.locationLayoutOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const { ...requestParams } = this.exportParams;
        requestParams.uom = this.unitOfMeasure;
        requestParams.period = this.datePipe.transform(new Date(), 'dd/MM/yyyy');

        this.displayParsingInProgressDialog();
        this.locationLayoutOverviewService.export(requestParams)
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
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(LOCATION_CAROUSEL_ITEMS);
    }
}
