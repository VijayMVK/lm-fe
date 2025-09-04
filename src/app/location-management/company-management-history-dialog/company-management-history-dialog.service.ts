import {Injectable} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import { CompanyAddEditFormField } from '../utils/models/form-field.model';
import {CompanyFormService} from '../utils/company-form.service';
import {CompanyManagementHistoryDialogComponent} from './company-management-history-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementHistoryDialogService {
    constructor(private companyFormService: CompanyFormService
    ) {}

    fieldSupportsHistory(field: CompanyAddEditFormField): boolean {
        return this.companyFormService.isEditableInFinalStatus(field);
    }

    openHistoryPopUp(historyField: CompanyAddEditFormField, dialog: MatDialog, companyId: number, dialogWidth: string): void {
        dialog.open(CompanyManagementHistoryDialogComponent, {
            data: {
                selectedField: historyField,
                companyId
            },
            width: dialogWidth
        });
    }
}
