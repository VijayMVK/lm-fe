import { Component, DestroyRef, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LocationManagementAddEditService } from 'app/location-management/location-management-add-edit/location-management-add-edit.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../utils/constants/pagination.constants';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { IBrand } from 'app/location-management/utils/models/brand.model';
import { Table } from 'primeng/table';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { IViewBrandsDialogData, viewBrandsField } from 'app/location-management/models/view-brands-dialog-data.model';
import { LocationManagementFieldsOptionsService } from '../../location-management-add-edit/location-management-fields-options.service';
import { BehaviorSubject } from 'rxjs';
import { FB_MULTI_BRAND_TABLE_COLUMNS, MULTI_BRAND_TABLE_COLUMNS } from './location-management-view-brands-table-columns.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-view-brands-dialog',
    templateUrl: './location-management-view-brands-dialog.component.html',
    styleUrls: ['../../location-management.scss']
})
export class LocationManagementViewBrandsDialogComponent implements OnInit {
    @ViewChild('brandsTable', { static: true }) brandsTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    brandsTableColumns: IGridColumn[];
    tableRows: IBrand[];
    brandIds: number[];
    rowsPerPage: number = ITEMS_PER_PAGE;
    totalRecords: number;
    field: LocationAddEditFormField;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        readonly dialogRef: MatDialogRef<LocationManagementViewBrandsDialogComponent>,
        public locationManagementAddEditService: LocationManagementAddEditService,
        public LocationManagementFieldsOptionsService: LocationManagementFieldsOptionsService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        @Inject(MAT_DIALOG_DATA) public data: IViewBrandsDialogData,
        public helperService: HelperService
    ) {
        this.brandIds = this.data.brandIds;
        this.field = this.data.field;
    }

    ngOnInit() {
        this.setColumnsByField();
        this.getDataByFieldName();
    }

    private setColumnsByField(): void {
        switch(this.field.field) {
            case viewBrandsField.multiBrand:
                this.brandsTableColumns = MULTI_BRAND_TABLE_COLUMNS;
                break;
            case viewBrandsField.fbMultiBrand:
                this.brandsTableColumns = FB_MULTI_BRAND_TABLE_COLUMNS;
                break;
            default:
                this.brandsTableColumns = [];
                break;
        }
    }

    private getDataByFieldName(): void {
        switch(this.field.field) {
            case viewBrandsField.multiBrand:
                this.getBrandsByIds();
                break;
            case viewBrandsField.fbMultiBrand:
                this.getFbMultiBrandsByIds();
                break;
        }
    }

    private getFbMultiBrandsByIds(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.LocationManagementFieldsOptionsService.getFbBrandsByIds(this.brandIds)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(
            {
                next: resp => {
                    this.tableRows = this.helperService.addLabelAndSortByCode(resp.body.externalFbMultiBrands, ['code', 'description']);
                    this.loading$.next(false);
                    this.totalRecords = this.tableRows?.length;
                },
                error: () => {this.loading$.next(false);}
        });
    }

    private getBrandsByIds(): void {
        this.locationManagementAddEditService.getBrandsByIds(this.brandIds)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.tableRows = this.helperService.addLabelAndSortByCode(resp.body.brands, ['code', 'description']);
            this.totalRecords = this.tableRows?.length;
        });
    }

    rowTrackById = (index: number, item: any) => item.id;

    close(): void {
        this.dialogRef.close();
    }
}
