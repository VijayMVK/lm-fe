import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'jhi-bulk-close-warning-dialog',
    templateUrl: './bulk-close-warning-dialog.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class BulkCloseWarningDialogComponent {
    constructor(private readonly dialogRef: MatDialogRef<BulkCloseWarningDialogComponent>) { }

    closeDialog(confirmBackNavigation) {
        this.dialogRef.close(confirmBackNavigation);
    }
}