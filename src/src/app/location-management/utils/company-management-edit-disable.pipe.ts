import { Pipe, PipeTransform } from '@angular/core';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { ICompanyGeneralInfo } from 'app/location-management/models/company-general-info.model';

@Pipe({
    name: 'disableCompanyEdit'
})
export class DisableCompanyEditPipe implements PipeTransform {

    constructor(private readonly companyManagementPermissionsService: CompanyManagementPermissionsService) { }

    transform(company: ICompanyGeneralInfo): boolean {
        return this.companyManagementPermissionsService.isContributorOnPendingApproval(company);
    }
}
