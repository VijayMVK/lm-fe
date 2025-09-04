import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
    selector: 'jhi-right-panel-lock-dialog',
    templateUrl: './right-panel-lock-dialog.component.html',
    styleUrls: ['../../../../location-management.scss']
})
export class RightPanelLockDialogComponent implements OnInit {
    message: string;

    constructor(private dialogRef: MatDialogRef<RightPanelLockDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

    ngOnInit() {
        this.message = this.data.message;
    }

    close(): void {
        this.dialogRef.close();
    }
}
