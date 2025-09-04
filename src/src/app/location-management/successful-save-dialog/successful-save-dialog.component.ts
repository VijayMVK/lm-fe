import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ISuccessFullSaveDialogData } from './successful-save-dialog.data';
import { LocationManagementPermissionsService } from '../utils/location-management-permissions.service';
import { UserOptions } from '../utils/models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Component({
    selector: 'jhi-successful-save-dialog',
    templateUrl: './successful-save-dialog.component.html',
    styleUrls: ['../location-management.scss']
})
export class SuccessfulSaveDialogComponent implements OnInit {
    isFormValid: boolean;
    action: string;
    readonly APPROVE_ACTION: string = 'Approve';
    readonly SUBMIT_FOR_APPROVAL_ACTION: string = 'Submit For Approval';


    constructor(
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        readonly dialogRef: MatDialogRef<SuccessfulSaveDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: ISuccessFullSaveDialogData
    ) {
        this.isFormValid = data.isFormValid;
    }

    ngOnInit() {
        this.setAction();
    }

    private setAction(): void {
        if (this.isFormValid) {
            const mostPermissiveRoleAvailable: UserOptions = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
            if ([USER_ROLE_TYPES.LOCATION_MANAGER, USER_ROLE_TYPES.LOCATION_SUPERVISOR].includes(mostPermissiveRoleAvailable?.value)) {
                this.action = this.APPROVE_ACTION;
            } else {
                this.action = this.SUBMIT_FOR_APPROVAL_ACTION;
            }
        }
    }

    closeDialog(confirmBackNavigation: boolean): void {
        this.dialogRef.close(confirmBackNavigation);
    }
}
