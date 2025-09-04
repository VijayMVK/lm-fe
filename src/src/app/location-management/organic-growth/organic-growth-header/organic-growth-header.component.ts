import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { IHeaderAction, IOrganicGrowthPeriod, IOrganicGrowthStatusParameter, IOrganicGrowthWarningsParameter } from 'app/location-management/models/organic-growth.model';
import { CLOSE_ACTION, ORGANIC_GROWTH_PERIOD_STATUS, REOPEN_ACTION } from 'app/location-management/utils/organic-growth-general.constants';
import { CLOSED_STATUS_TOOLTIP } from 'app/location-management/utils/organic-growth-messages.constants';
import { ReopenConfirmationDialogComponent } from '../reopen-confirmation-dialog/reopen-confirmation-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { MessageService } from 'primeng/api';
import { OrganicGrowthUtilsService } from '../organic-growth-utils.service';
import { BulkCloseWarningDialogComponent } from '../bulk-close-warning-dialog/bulk-close-warning-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-organic-growth-header',
    templateUrl: './organic-growth-header.component.html',
    styleUrls: ['../../organic-growth.scss'],
    providers: [MessageService]
})
export class OrganicGrowthHeaderComponent implements OnInit {
    periods: IOrganicGrowthPeriod[] = [];
    currentPeriod: IOrganicGrowthPeriod;
    CLOSED_STATUS_TOOLTIP: string;
    ORGANIC_GROWTH_PERIOD_STATUS = ORGANIC_GROWTH_PERIOD_STATUS;
    CLOSE_ACTION = CLOSE_ACTION;
    REOPEN_ACTION = REOPEN_ACTION;
    statusByEntries: string;
    selectedIds: number[];
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        public dialog: MatDialog,
        private readonly alertService: AlertService,
        private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
        private readonly organicGrowthOverviewDataService: OrganicGrowthOverviewDataService,
        private readonly organicGrowthUtilsService: OrganicGrowthUtilsService,
        private readonly messageService: MessageService
    ) {}

    ngOnInit() {
        this.listenToPeriodChanges();
        this.listenToTableDataChanges();
    }

    listenToPeriodChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentPeriod = resp;
                this.getStatusForEntries();
            });
    }

    listenToTableDataChanges(): void {
        this.organicGrowthOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.selectedIds = resp?.ids;
            });
    }

    performBulkUpdate(action: IHeaderAction): void {
        if (action === CLOSE_ACTION) {
            this.triggerWarningDialog(action);
            return;
        }
        this.updateStatusByConfirmationDialogIfNecessary(action);
    }

    updateStatusByConfirmationDialogIfNecessary(action: IHeaderAction): void {
        if (this.organicGrowthUtilsService.isAfterHardCutOffDate(this.currentPeriod)) {
            this.triggerConfirmationDialog(action);
        } else {
            this.updateStatus(action);
         }
    }

    triggerWarningDialog(action:IHeaderAction): void {
        this.dialog
            .open(BulkCloseWarningDialogComponent, {
                width: '500px',
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (resp) {
                    this.updateStatusByConfirmationDialogIfNecessary(action);
                }
            });
    }

    triggerConfirmationDialog(action:IHeaderAction): void {
        this.dialog
            .open(ReopenConfirmationDialogComponent, {
                width: '500px',
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (resp) {
                    this.updateStatus(action);
                }
            });
    }

    updateStatus(action: IHeaderAction) {
        const param: IOrganicGrowthStatusParameter = {
            periodId: this.currentPeriod.id,
            status: action.status
        };

        this.organicGrowthOverviewService
            .updateStatus(param, this.selectedIds)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next:() => {
                    this.organicGrowthOverviewDataService.setTableRowsRefresh();
                    if (action === CLOSE_ACTION) {
                        this.getWarnings();
                    }
                    this.getStatusForEntries();
                    this.onSuccess();
                },
                error: (error) => {
                    this.onError(error);
                }
            }
            );
    }

    getWarnings(): void {
        const params: IOrganicGrowthWarningsParameter = {
            periodId: this.currentPeriod.id
        };

        this.organicGrowthOverviewService.getWarnings(params, this.selectedIds).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!resp.body) {
                return;
            }
            const warnings: string[] = resp.body.split('\\n');
            this.messageService.addAll(warnings.map(w => ({severity: 'warn', summary: 'Warning', detail: w.trim(), life: 10000})));
        });
    }

    getStatusForEntries(): void {
        const params = {
            periodId: this.currentPeriod.id
        };
        this.organicGrowthOverviewService.getStatusForEntries(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.statusByEntries = resp.body;
            this.CLOSED_STATUS_TOOLTIP = this.statusByEntries === ORGANIC_GROWTH_PERIOD_STATUS.CLOSED ? CLOSED_STATUS_TOOLTIP : '';
        });
    }

    onSuccess() {
        this.alertService.success(`The status has been successfully updated!`, null, null);
    }

    onError(error: HttpErrorResponse) {
        const defaultMessage = `The status could not be updated!`;
        this.alertService.error(error?.error?.message ?? defaultMessage, null, null);
    }
}