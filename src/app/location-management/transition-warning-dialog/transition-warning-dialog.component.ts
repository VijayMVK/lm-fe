import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'jhi-transition-warning-dialog',
    templateUrl: './transition-warning-dialog.component.html'
})
export class TransitionWarningDialogComponent{
    constructor(private dialogRef: MatDialogRef<TransitionWarningDialogComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}
