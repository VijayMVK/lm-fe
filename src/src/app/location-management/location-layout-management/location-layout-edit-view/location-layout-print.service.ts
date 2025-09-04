import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { LocationLayoutEditViewService } from './location-layout-edit-view.service';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { PDFDocument, PDFPage } from 'pdf-lib';
import printJS from 'print-js';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { catchError } from 'rxjs/operators';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationLayoutPrintService {

    constructor(
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly helperService: HelperService) {}

    printFiles(selectedFileIds: ILayoutFile[]): void {
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        const filesToDownload: Observable<any>[] = selectedFileIds.map(file =>
            this.locationLayoutEditViewService.downloadFile(file.id).pipe(catchError(error => of(error)))
        );

        forkJoin(filesToDownload)
            .pipe()
            .subscribe(async responseArray => {

            responseArray = responseArray.filter(response => response.status === 200);
            if (!responseArray?.length) {
                this.triggerInvalidSelectionSnackBar();
                this.parsingInProgressService.closeParsingInProgressDialog();
                return;
            }
            try {
                const allFilesPdf: PDFDocument = await PDFDocument.create();
                for (const fileResponse of responseArray) {
                    const fileBuffer = await fileResponse.body.arrayBuffer();
                    const fileAsPdf: PDFDocument = await PDFDocument.load(fileBuffer);
                    const copiedPages: PDFPage[] = await allFilesPdf.copyPages(fileAsPdf, fileAsPdf.getPageIndices());
                    copiedPages?.forEach(page => {
                        allFilesPdf.addPage(page);
                    });
                }
                const savedPdf: Uint8Array = await allFilesPdf.save();
                this.openPrintWindowForSavedPdf(savedPdf);
            } catch (error) {
                this.triggerInvalidSelectionSnackBar();
                this.parsingInProgressService.closeParsingInProgressDialog();
                throw error;
            }
        });
    }

    openPrintWindowForSavedPdf(pdf: Uint8Array): void {
        const blob = new Blob([pdf], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        printJS({
            printable: url,
            type: 'pdf',
            onLoadingEnd: () => this.parsingInProgressService.closeParsingInProgressDialog()
        });
    }

    triggerInvalidSelectionSnackBar(): void {
        this.helperService.triggerSnackBar('Selection is invalid and cannot be processed.', 5, 'dismissable');
    }
}
