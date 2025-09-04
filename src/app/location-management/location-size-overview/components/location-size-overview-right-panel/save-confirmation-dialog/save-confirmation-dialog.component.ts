import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
    selector: 'jhi-save-confirmation-dialog',
    templateUrl: './save-confirmation-dialog.component.html',
    styles: []
})
export class SaveConfirmationDialogComponent {
    constructor(private dialogRef: MatDialogRef<SaveConfirmationDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) { }

    closeDialog(confirmBackNavigation: boolean): void {
        this.dialogRef.close(confirmBackNavigation);
    }
}
