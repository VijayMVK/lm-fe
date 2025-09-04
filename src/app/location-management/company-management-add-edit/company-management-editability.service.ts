import { Injectable } from '@angular/core';
import { ICompanyDetails } from '../models/company-details.model';
import { BehaviorSubject } from 'rxjs';
import { CompanyManagementPermissionsService } from '../utils/company-management-permissions.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementEditabilityService {
    private readonly requestDataSubject: BehaviorSubject<ICompanyDetails> = new BehaviorSubject<ICompanyDetails>(null);
    requestData$ = this.requestDataSubject.asObservable();
    constructor(private companyManagementPermissionsService: CompanyManagementPermissionsService) { }

    isGroupEditable(requestData: ICompanyDetails): boolean {
        const isCompanySupervisor = this.companyManagementPermissionsService.getMostPermissiveRoleAvailable().value === USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR;
        return !requestData.id || isCompanySupervisor || (!isCompanySupervisor && !requestData.alreadyInSubmitStatus);
    }

    setRequestData(data: ICompanyDetails): void {
        this.requestDataSubject.next(data);
    }

    getRequestData(): ICompanyDetails {
        return this.requestDataSubject.value;
    }
}
