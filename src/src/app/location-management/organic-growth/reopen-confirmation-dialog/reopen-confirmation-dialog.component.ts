import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
    selector: 'jhi-reopen-confirmation-dialog',
    templateUrl: './reopen-confirmation-dialog.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class ReopenConfirmationDialogComponent {
    constructor(private readonly dialogRef: MatDialogRef<ReopenConfirmationDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) { }

    closeDialog(confirmBackNavigation) {
        this.dialogRef.close(confirmBackNavigation);
    }
}