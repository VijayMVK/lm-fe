import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ParsingInProgressDialogComponent } from './parsing-in-progress-dialog.component';
import { PARSING_IN_PROGRESS_DIALOG_WIDTH, PARSING_IN_PROGRESS_DIALOG_HEIGHT } from '../utils/location-carousel.constants';
import { ICarouselItem } from '../utils/location-carousel.model';

@Injectable({
    providedIn: 'root'
})
export class ParsingInProgressService {
    private parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(private dialog: MatDialog) {}

    openParsingInProgressDialog(items: ICarouselItem[]): MatDialogRef<ParsingInProgressDialogComponent, any> {
        const mainContent = document.querySelector('body > *:not(mat-dialog-container)') as HTMLElement;
        mainContent?.setAttribute('inert', 'true');

        this.parsingInProgressDialogRef = this.dialog.open(ParsingInProgressDialogComponent, {
            width: PARSING_IN_PROGRESS_DIALOG_WIDTH,
            height: PARSING_IN_PROGRESS_DIALOG_HEIGHT,
            data: { items },
            panelClass: 'update-dialog-panel',
            autoFocus: false,
            restoreFocus: false,
            disableClose: true
        });

        this.parsingInProgressDialogRef.afterClosed().subscribe(() => {
            mainContent?.removeAttribute('inert');
        });

        return this.parsingInProgressDialogRef;
    }

    closeParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef.close();
    }
}
