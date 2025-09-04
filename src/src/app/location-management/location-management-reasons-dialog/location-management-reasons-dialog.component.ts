import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
    selector: 'jhi-location-management-reasons-dialog',
    templateUrl: './location-management-reasons-dialog.component.html',
    styleUrls: ['../location-management.scss']
})
export class LocationManagementReasonsDialogComponent implements OnInit {
    reasonsList: any[];

    constructor(private readonly dialogRef: MatDialogRef<any>, @Inject(MAT_DIALOG_DATA) public data: any) {}

    ngOnInit() {
        this.reasonsList = this.data.reasonsList;
    }

    close() {
        this.dialogRef.close();
    }
}
