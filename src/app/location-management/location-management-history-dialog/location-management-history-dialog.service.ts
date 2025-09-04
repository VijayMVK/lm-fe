import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { LocationFormService } from '../utils/location-form.service';
import { LocationManagementPermissionsService } from '../utils/location-management-permissions.service';
import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementHistoryDialogService {
    constructor(
        private readonly locationFormService: LocationFormService,
        private readonly locationPermissionsService: LocationManagementPermissionsService
    ) {}

    fieldSupportsHistory(field: LocationAddEditFormField): boolean {
        return this.locationFormService.hasHistory(field) && !field.subFields;
    }

    hasHistoryAuthority(): boolean {
        return !this.locationPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_CONTRIBUTOR)
        && !this.locationPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_GUEST);
    }

    openHistoryPopUp(
        historyField: LocationAddEditFormField,
        dialog: MatDialog,
        locationId: number,
        dialogWidth: string,
        unitOfMeasure: string
    ): void {
        const selectedField = this.mapHistoryField(historyField);
        dialog.open(LocationManagementHistoryDialogComponent, {
            data: {
                selectedField,
                locationId,
                unitOfMeasure
            },
            width: dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    historyClass(field: LocationAddEditFormField): string {
        return this.fieldSupportsHistory(field) ? 'history-tooltip' : 'invisible';
    }

    mapHistoryField(historyField: LocationAddEditFormField): LocationAddEditFormField {
        switch (historyField.field) {
            case 'contactNumber':
                return {
                    ...historyField,
                    field: 'contactPhoneNumber'
                };
            case 'globalCode':
                return {
                    ...historyField,
                    field: 'globalShopCode'
                };
            case 'isWarehouseForDamagedGoods':
                return {
                    ...historyField,
                    field: 'warehouseForDamagedGoods'
                };
        }
        return historyField;
    }
}
