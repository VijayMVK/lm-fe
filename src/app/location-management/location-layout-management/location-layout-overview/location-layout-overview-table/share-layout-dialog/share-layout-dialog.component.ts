import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, Inject, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLayoutOverviewService } from '../../location-layout-overview.service';
import { NgModel } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-share-layout-dialog',
    templateUrl: './share-layout-dialog.component.html',
    styleUrls: ['../../../../location-layout.scss']
})
export class ShareLayoutDialogComponent {
    @ViewChild('emailInput') emailInput: NgModel;
    email: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly locationLayoutOverviewService: LocationLayoutOverviewService,
        private readonly dialogRef: MatDialogRef<ShareLayoutDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { ids: number[]; isPackageLevel: boolean },
        private readonly alertService: AlertService
    ) {}

    save(): void {
        const params = {
            ...this.data,
            email: this.email
        };
        this.locationLayoutOverviewService.shareLayouts(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: () => {
                this.onSuccess();
                this.close();
            },
            error: (err: HttpErrorResponse) => {
                this.onError(err);
            }
        });        
    }

    onSuccess(): void {
        const successMessage = `${this.data?.isPackageLevel ? 'Layout' : 'File'} was shared successfully!`;
        this.alertService.success(successMessage, null, null);
    }

    onError(error: HttpErrorResponse): void {
        const errorMessage =
            this.findErrorMessage(error) || `${this.data?.isPackageLevel ? 'Layout' : 'File'} was not shared successfully!`;
        this.alertService.error(errorMessage, null, null);
    }

    private findErrorMessage(obj: any): string | null {
        if (obj?.error?.message) {
            return obj.error.message;
        }
        for (const key in obj) {
            if (obj.hasOwnProperty(key) && typeof obj[key] === 'object') {
                const message = this.findErrorMessage(obj[key]);
                if (message) {
                    return message;
                }
            }
        }
        return null;
    }

    close(): void {
        this.dialogRef.close();
    }
}
