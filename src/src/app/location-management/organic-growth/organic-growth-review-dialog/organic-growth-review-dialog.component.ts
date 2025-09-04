import { Component, DestroyRef, inject, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IOrganicGrowthGeneralInfo } from 'app/location-management/models/organic-growth-general-info.model';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { IOrganicGrowthReviewData, IOrganicGrowthSalesVariation } from 'app/location-management/models/organic-growth.model';
import { PeriodPipe } from 'app/location-management/utils/organic-growth-period.pipe';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'jhi-organic-growth-review',
    templateUrl: './organic-growth-review-dialog.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class OrganicGrowthReviewDialogComponent implements OnInit {
    reviewData: IOrganicGrowthReviewData[] = [];
    loading$ = new BehaviorSubject<boolean>(false);

    private readonly destroyRef = inject(DestroyRef);
    
    constructor(
        private readonly periodPipe: PeriodPipe,
        private readonly dialogRef: MatDialogRef<OrganicGrowthReviewDialogComponent>,
        private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
        @Inject(MAT_DIALOG_DATA) public data: IOrganicGrowthGeneralInfo
    ) { }

    ngOnInit() {
        if (this.data?.id) {
            this.getReviewDetails();
        }
    }

    private getReviewDetails(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.organicGrowthOverviewService
            .getSalesVariationDetails(this.data.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: salesVariation => {
                        this.setReviewData(salesVariation);
                        this.loading$.next(false);
                    },
                    error: () => {this.loading$.next(false);}
                }
            );
    }

    setReviewData(salesVariation: IOrganicGrowthSalesVariation): void {
        if (salesVariation?.period) {
            this.reviewData = [
                {
                    // Transform current period 202406 as June, 2024
                    month: this.periodPipe.transform(salesVariation.period),
                    sale: salesVariation.cmSales,
                    variation: 'N/A',
                    currency: salesVariation.cmCurrency
                },
                {
                    // Transform last month period 202405 (202406 - 1 = 202405) as May, 2024
                    month: this.periodPipe.transform(salesVariation.period - 1),
                    sale: salesVariation.pmSales,
                    variation: salesVariation.pmVariation,
                    currency: salesVariation.pmCurrency
                },
                {
                    // Transform last year same month period 202306 (202406 - 100 = 202306) as June, 2023
                    month: this.periodPipe.transform(salesVariation.period - 100),
                    sale: salesVariation.lySales,
                    variation: salesVariation.lyVariation,
                    currency: salesVariation.lyCurrency
                }
            ];
        }
    }

    close(): void {
        this.dialogRef.close();
    }
}
