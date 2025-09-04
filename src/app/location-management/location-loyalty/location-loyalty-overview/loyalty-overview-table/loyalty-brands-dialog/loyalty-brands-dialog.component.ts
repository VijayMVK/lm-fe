import { Component, DestroyRef, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ITEMS_PER_PAGE } from '../../../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { Table } from 'primeng/table';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { BehaviorSubject } from 'rxjs';
import { BRANDS_TABLE_COLUMNS } from './loyalty-brands-table-columns.constants';
import { ILoyaltyTableRow } from 'app/location-management/models/loyalty-overview-grid-row.model';
import { LoyaltyOverviewService } from '../../loyalty-overview.service';
import { IBrands } from 'app/location-management/models/loyalty-grid-response.model';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-loyalty-brands-dialog',
    templateUrl: './loyalty-brands-dialog.component.html',
    styleUrls: ['../../../../location-loyalty.scss']
})
export class LoyaltyBrandsDialogComponent implements OnInit {
    @ViewChild('brandsTable', { static: true }) brandsTable: Table;

    private readonly destroyRef = inject(DestroyRef);

    brandsTableColumns: IGridColumn[] = BRANDS_TABLE_COLUMNS;
    tableRows: IBrands[];
    loyaltyData: ILoyaltyTableRow;
    rowsPerPage: number = ITEMS_PER_PAGE;
    totalRecords: number;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        public helperService: HelperService,
        public loyaltyOverviewService: LoyaltyOverviewService,
        readonly dialogRef: MatDialogRef<LoyaltyBrandsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) private readonly data: ILoyaltyTableRow,
        public locationManagementTrackByService: LocationManagementTrackByService
    ) {
        this.loyaltyData = this.data;
    }

    ngOnInit() {
        this.getBrands();
    }

    getBrands(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.loyaltyOverviewService.getBrands(this.loyaltyData.locationId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.tableRows = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
                    this.loading$.next(false);
                    this.totalRecords = this.tableRows?.length;
                },
                error: () => {this.loading$.next(false);}
            });
    }

    rowTrackById = (index: number, item: any) => item.id;

    close(): void {
        this.dialogRef.close();
    }
}
