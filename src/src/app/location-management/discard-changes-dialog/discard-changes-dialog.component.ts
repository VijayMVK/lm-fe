import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
    selector: 'jhi-discard-changes-dialog',
    templateUrl: './discard-changes-dialog.component.html',
    styles: []
})
export class DiscardChangesDialogComponent {
    constructor(private dialogRef: MatDialogRef<DiscardChangesDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

    closeDialog(confirmBackNavigation) {
        this.dialogRef.close(confirmBackNavigation);
    }
}
