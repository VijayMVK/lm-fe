import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LOCATION_ACTIONS } from '../utils/location-management-general.constants';

@Component({
    selector: 'jhi-location-management-actions-dialog',
    templateUrl: './location-management-actions-dialog.component.html',
    styleUrls: []
})
export class LocationManagementActionsDialogComponent implements OnInit {
    actionType: string;
    reason: string;

    constructor(private dialogRef: MatDialogRef<LocationManagementActionsDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

    ngOnInit() {
        this.actionType = this.data.actionType;
    }

    getActionName(actionType: string): string {
        switch (actionType) {
            case LOCATION_ACTIONS.RETURN:
                return 'return';
            case LOCATION_ACTIONS.REJECT:
                return 'rejection';
        }
    }

    confirm(): void {
        this.dialogRef.close(this.reason);
    }

    isSubmitDisabled(): boolean {
        return !this.reason?.trim();
    }

    clear(): void {
        this.dialogRef.close();
    }
}
