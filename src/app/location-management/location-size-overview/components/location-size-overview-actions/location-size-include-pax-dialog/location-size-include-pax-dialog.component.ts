import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'jhi-location-size-include-pax-dialog',
    templateUrl: './location-size-include-pax-dialog.component.html',
    styles: []
})
export class LocationSizeIncludePaxDialogComponent {
    constructor(private dialogRef: MatDialogRef<LocationSizeIncludePaxDialogComponent>) { }

    close(includePax?: boolean): void {
        this.dialogRef.close(includePax);
    }
}
