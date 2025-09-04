import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { TransitLocationsDataService } from '../transit-locations-data.service';
import { TransitLocationsService } from '../transit-locations.service';
import { MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-transit-locations-actions',
    templateUrl: './transit-locations-actions.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class TransitLocationsActionsComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    exportParams: any;
    gridHasRows: boolean;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(
        private readonly transitLocationConfigurationService: TransitLocationsService,
        private readonly transitLocationConfigurationDataService: TransitLocationsDataService,
        private readonly parsingInProgressService: ParsingInProgressService
    ) {}

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.transitLocationConfigurationDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportTransitLocations(): void {
        this.displayParsingInProgressDialog();
        this.transitLocationConfigurationService.exportExcelTransitLocations(this.exportParams).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    exportTransitLocationsTerminals(): void {
        this.displayParsingInProgressDialog();

        this.transitLocationConfigurationService.exportExcelTransitLocationsAndTerminals(this.exportParams).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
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
