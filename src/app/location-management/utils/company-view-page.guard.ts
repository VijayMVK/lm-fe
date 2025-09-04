import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { CompanyManagementAddEditService } from '../company-management-add-edit/company-management-add-edit.service';
import { HelperService } from '../utils/services/helper.service';
import { DATA_VALIDATION } from './company-management-general.constants';

@Injectable({
    providedIn: 'root',
})
export class CompanyViewPageGuard {
    constructor(
        private readonly helperService: HelperService,
        private readonly companyManagementAddEditService: CompanyManagementAddEditService,
    ) {}

    canActivate(next: ActivatedRouteSnapshot): Observable<boolean> {
        const id: number = next?.params?.id;

        return this.companyManagementAddEditService.getCompanyDetails(id).pipe(
            map(() => {
                return true;
            }),
            catchError(error => {
                if (error?.message) {
                    this.helperService.triggerSnackBar(DATA_VALIDATION, 10, 'dismissable');
                }
                return of(false);
            }),
        );
    }
}
