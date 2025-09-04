import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { BackOfficeFormField } from 'app/location-management/utils/models/form-field.model';
import {BACK_OFFICE_FORM_FIELDS} from '../back-office-add-edit/back-office-form-fields.constants';
import {BackOfficeService} from '../back-office.service';
import { IManagementBackOffice } from '../../../models/back-office.model';
import {IBackOffice} from 'app/location-management/models/back-office.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-back-office-view',
    templateUrl: './back-office-view.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class BackOfficeViewComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    fields: BackOfficeFormField[];
    requestData: IManagementBackOffice;
    backOfficeDescription: string;
    backOfficeId: number;

    constructor(
        public backOfficeService: BackOfficeService,
        public helperService: HelperService,
        public activatedRoute: ActivatedRoute,
        public router: Router
    ) {}

    ngOnInit() {
        this.fields = _cloneDeep(BACK_OFFICE_FORM_FIELDS);
        this.activatedRoute.params.subscribe((data: any) => {
            if (data.id) {
                this.backOfficeId = data.id;
                this.getBackOfficeDetails();
            }
        });
    }

    getBackOfficeDetails(): void {
        this.backOfficeService
            .getBackOfficeDetails(this.backOfficeId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = this.setLabelOnAllFields(resp.body);
                this.backOfficeDescription = `View BackOffice: ${this.requestData.name}`;
            });
    }

    private setLabelOnAllFields(requestData: IBackOffice): IBackOffice {
        return {
            ...requestData,
            country: { ...requestData.country, label: this.helperService.setLabelOnEntity(requestData.country, ['codeIso', 'name']) },
            company: { ...requestData.company, label: this.helperService.setLabelOnEntity(requestData.company, ['code', 'name']) },
            branch: { ...requestData.branch, label: this.helperService.setLabelOnEntity(requestData.branch, ['code', 'name']) },
            backOffice: { ...requestData.backOffice, label: this.helperService.setLabelOnEntity(requestData, ['code', 'name']) }
        };
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/back-office']);
    }
}
