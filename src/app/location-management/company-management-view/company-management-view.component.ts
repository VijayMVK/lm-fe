import {Component, DestroyRef, HostListener, inject, OnInit} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute, Router} from '@angular/router';
import { CompanyFormSection } from '../utils/models/form-section.model';
import { CompanyAddEditFormField } from '../utils/models/form-field.model';
import {CompanyManagementAddEditService} from '../company-management-add-edit/company-management-add-edit.service';
import {
  CompanyManagementHistoryDialogService
} from '../company-management-history-dialog/company-management-history-dialog.service';
import {ICompanyDetails} from '../models/company-details.model';
import {CompanyFormService} from '../utils/company-form.service';
import {CompanyManagementPermissionsService} from '../utils/company-management-permissions.service';
import {LocationManagementTrackByService} from '../utils/location-management-track-by.service';
import {StickyHeaderService} from '../utils/sticky-header.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { COMPANY_CANNOT_EDIT } from '../utils/company-management-general.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-view',
    templateUrl: './company-management-view.component.html',
    styleUrls: ['../location-management.scss']
})
export class CompanyManagementViewComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    isLocationSizeManagerOnly: boolean;
    companyId: number;
    sections: CompanyFormSection[];
    fields: CompanyAddEditFormField[];
    expandedTabs: boolean[] = [];
    companyDetails: ICompanyDetails;
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    dialogWidth = '700px';
    COMPANY_CANNOT_EDIT = COMPANY_CANNOT_EDIT;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor(
        public companyFormService: CompanyFormService,
        private companyManagementAddEditService: CompanyManagementAddEditService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public companyManagementHistoryDialogService: CompanyManagementHistoryDialogService,
        public companyManagementPermissionsService: CompanyManagementPermissionsService,
        private activatedRoute: ActivatedRoute,
        public stickyHeaderService: StickyHeaderService,
        public helperService: HelperService,
        private router: Router,
        public dialog: MatDialog
    ) {}

    ngOnInit() {
        this.checkIfUserIsLocationSizeManagerOnly();
        this.sections = this.companyFormService.getFormSections();
        this.fields = [].concat(...this.sections.map(s => s.fields));
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data?.id) {
                this.companyManagementAddEditService.getCompanyDetails(data.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                    next: (resp: ICompanyDetails) => {
                        this.companyDetails = this.mapResponseToCompanyDetailsView(resp);
                        this.companyId = this.companyDetails.id;
                    },
                    error: () => {
                        this.router.navigate(['/companies/overview']);
                    }
                });                
            }
        });
    }

    mapResponseToCompanyDetailsView(resp: ICompanyDetails): ICompanyDetails {
        return {
            ...resp,
            cluster: {
                ...resp.cluster,
                label: this.helperService.setLabelOnEntity(resp.cluster, ['code', 'name'])
            },
            country: {
                ...resp.country,
                label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name'])
            },
            region: {
                ...resp.region,
                label: this.helperService.setLabelOnEntity(resp.region, ['code', 'name'], 'shortName')
            },
            subregion: {
                ...resp.subregion,
                label: this.helperService.setLabelOnEntity(resp.subregion, ['code', 'name'], 'shortName')
            },
            currency: {
                ...resp.currency,
                label: this.helperService.setLabelOnEntity(resp.currency, ['code', 'description'])
            },
            division: {
                ...resp.division,
                label: this.helperService.setLabelOnEntity(resp.division, ['code', 'name'])
            },
            reportingCurrency: {
                ...resp.reportingCurrency,
                label: this.helperService.setLabelOnEntity(resp.reportingCurrency, ['code', 'description'])
            },
            contactPhoneNumber: resp.contactPhoneNumber ? `${resp.contactNumberPrefix} ${resp.contactPhoneNumber}` : null
        };
    }

    private checkIfUserIsLocationSizeManagerOnly(): void {
        this.isLocationSizeManagerOnly = this.companyManagementPermissionsService.isLocationSizeManagerOnly();
    }
}
