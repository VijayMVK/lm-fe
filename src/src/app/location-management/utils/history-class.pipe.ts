import { Pipe, PipeTransform } from '@angular/core';
import { CompanyManagementHistoryDialogService } from '../company-management-history-dialog/company-management-history-dialog.service';
import { CompanyAddEditFormField } from './models/form-field.model';

@Pipe({
    name: 'historyClass',
})
export class HistoryClassPipe implements PipeTransform {

    constructor(
        private readonly companyManagementHistoryDialogService: CompanyManagementHistoryDialogService
    ) { }

    transform(field: CompanyAddEditFormField): string {
        return !field.hideHistory && this.companyManagementHistoryDialogService.fieldSupportsHistory(field)
            ? 'history-tooltip'
            : 'invisible';
    }
}
