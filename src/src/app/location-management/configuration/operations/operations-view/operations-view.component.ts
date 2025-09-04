import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IManagementOperation } from 'app/location-management/models/operation-management.model';
import { OperationFormField } from 'app/location-management/utils/models/form-field.model';
import { OPERATIONS_FORM_FIELDS } from '../operations-add-edit/operations-form-field.constants';
import { OperationsService } from '../operations.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-operations-view',
    templateUrl: './operations-view.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class OperationsViewComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    fields: OperationFormField[];
    operationDescription: string;
    operationId: number;
    requestData: IManagementOperation;

    constructor(
        public operationsService: OperationsService,
        public activatedRoute: ActivatedRoute,
        public helperService: HelperService,
        public router: Router
    ) {}

    ngOnInit() {
        this.fields = _cloneDeep(OPERATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.operationId = data.id;
                this.getOperationDetails();
            }
        });
    }

    getOperationDetails(): void {
        this.operationsService
            .getOperationDetails(this.operationId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.mapOperationToForm(resp);
                this.operationDescription = `View Operation: ${this.requestData.name}`;
            });
    }

    private mapOperationToForm(resp: IManagementOperation) {
        this.requestData = {
            ...resp,
            country: resp.country ? { ...resp.country, label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name']) } : null,
            transitLocations: this.helperService.addLabelAndSortByCode(resp.transitLocations, ['code', 'name'])
        };
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/operations']);
    }
}
