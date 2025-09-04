import {Component, OnInit} from '@angular/core';
import {CompanyManagementPermissionsService} from '../utils/company-management-permissions.service';

@Component({
    selector: 'jhi-company-management-overview',
    templateUrl: './company-management-overview.component.html',
    styleUrls: ['../location-management.scss']
})
export class CompanyManagementOverviewComponent implements OnInit {
    isLocationSizeManagerOnly: boolean;

    constructor(private companyManagementPermissionsService: CompanyManagementPermissionsService) {}

    ngOnInit() {
        this.checkIfUserIsLocationSizeManagerOnly();
    }

    checkIfUserIsLocationSizeManagerOnly(): void {
        this.isLocationSizeManagerOnly = this.companyManagementPermissionsService.isLocationSizeManagerOnly();
    }
}
