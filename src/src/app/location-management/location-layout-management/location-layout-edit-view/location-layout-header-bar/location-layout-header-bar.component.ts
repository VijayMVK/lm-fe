import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LAYOUT_STATUS, isLayoutArchived } from 'app/location-management/utils/location-layout-general.constants';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { EndDateDialogComponent } from './end-date-dialog/end-date-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { ReturnDialogComponent } from './return-dialog/return-dialog.component';
import { LocationLayoutOverviewService } from '../../location-layout-overview/location-layout-overview.service';
import { IsLayoutDetailsValidPipe } from 'app/location-management/utils/view-pipes/is-layout-details-valid.pipe';
import { ILayoutHistory } from 'app/location-management/models/layout-history.model';
import { DatePipe } from '@angular/common';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-header-bar',
    templateUrl: './location-layout-header-bar.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutHeaderBarComponent implements OnInit {
    @Input() set layout(newValue: ILayoutVersion) {
        this.currentLayout = newValue;
        this.getHistory();
    }
    @Input() locationDetails: ILocationDetails;
    @Input() isPageInEditMode: boolean;
    @Input() layoutDetails: ILayoutVersion;

    @Output() viewModeChanged: EventEmitter<string> = new EventEmitter();
    @Output() layoutDetailsOpened: EventEmitter<void> = new EventEmitter();
    @Output() previewOpened: EventEmitter<void> = new EventEmitter();
    hasFiles: boolean;
    layoutHistoryTooltip: string;
    currentLayout: ILayoutVersion;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly alertService: AlertService,
        private readonly locationLayoutOverviewService: LocationLayoutOverviewService,
        private readonly locationLayoutPermissionsService: LocationLayoutPermissionsService,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly dialog: MatDialog,
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly isLayoutDetailsValidPipe: IsLayoutDetailsValidPipe,
        private readonly datePipe: DatePipe
    ) {}

    ngOnInit() {
        this.listenToDataChanges();
    }

    listenToDataChanges(): void {
        this.locationLayoutEditViewDataService
            .getHasFiles()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.hasFiles = resp;
            });
    }

    detailsSaved(): boolean {
        return !!this.layoutDetails && !!this.layoutDetails.layoutYN;
    }

    getHistory(): void {
        if (!this.currentLayout) {
            return;
        }
        this.locationLayoutEditViewService.getHistory(this.currentLayout.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.setHistoryTooltip(resp.body);
        });
    }

    setHistoryTooltip(layoutHistories: ILayoutHistory[]) {
        this.layoutHistoryTooltip = '';
        layoutHistories.forEach(history => {
            let historyString = '';

            switch (history.changeToStatus) {
                case LAYOUT_STATUS.PENDING_APPROVAL:
                    historyString = 'Requested for approval';
                    break;
                case LAYOUT_STATUS.NOT_APPROVED:
                    historyString = 'Returned for review';
                    break;
            }

            historyString = historyString.concat(
                ` by ${history.modifiedBy} on ${this.datePipe.transform(history.modifiedDate, 'dd/MM/yyyy')}`
            );

            this.layoutHistoryTooltip = this.layoutHistoryTooltip.concat(`<li>${historyString}</li>`);

            if (history.returnReason) {
                this.layoutHistoryTooltip = this.layoutHistoryTooltip.concat(`<span>Sent Feedback: ${history.returnReason}</span>`);
            }
        });
    }

    isPendingApproval(): boolean {
        return this.currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.PENDING_APPROVAL);
    }

    isNotApproved(): boolean {
        return this.currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.NOT_APPROVED);
    }

    isApproveVisible(): boolean {
        return (
            this.hasFiles &&
            this.isPageInEditMode &&
            !isLayoutArchived(this.currentLayout) &&
            (this.isManagerAtMost() && (this.isNotApproved() || this.isPendingApproval())) &&
            this.isLayoutDetailsValidPipe.transform(this.currentLayout.cad, this.currentLayout.versionLayoutStatus)
        );
    }

    isRequestForApprovalVisible(): boolean {
        return (
            this.hasFiles &&
            this.isPageInEditMode &&
            !isLayoutArchived(this.currentLayout) &&
            (this.isContributorAtMost() && this.isNotApproved()) &&
            this.isLayoutDetailsValidPipe.transform(this.currentLayout.cad, this.currentLayout.versionLayoutStatus)
        );
    }

    isReturnVisible(): boolean {
        return (
            this.hasFiles &&
            this.isPageInEditMode &&
            !isLayoutArchived(this.currentLayout) &&
            (this.isManagerAtMost() && this.isPendingApproval()) &&
            this.isLayoutDetailsValidPipe.transform(this.currentLayout.cad, this.currentLayout.versionLayoutStatus)
        );
    }

    isArchiveLayoutVisible(): boolean {
        return (
            this.hasFiles &&
            !this.isGuestAtMost() &&
            this.isPageInEditMode &&
            !isLayoutArchived(this.currentLayout) &&
            this.isLayoutDetailsValidPipe.transform(this.currentLayout.cad, this.currentLayout.versionLayoutStatus)
        );
    }

    updateStatus() {
        const params = {
            newStatus: this.isManagerAtMost() && this.isNotApproved ? LAYOUT_STATUS.APPROVED : LAYOUT_STATUS.PENDING_APPROVAL,
            layoutIds: this.currentLayout.id
        };

        this.locationLayoutOverviewService.updateStatus(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.currentLayout.approvalStatus = resp.body.find(layout => layout.id === this.currentLayout.id).approvalStatus;
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess();
            },
            error: (err) => {
                if (err?.error?.message) {
                    this.onError(err.error.message);
                }
            }
        });        
    }

    isGuestAtMost(): boolean {
        return this.locationLayoutPermissionsService.isGuestAtMost();
    }

    isContributorAtMost(): boolean {
        return this.locationLayoutPermissionsService.isContributorAtMost();
    }

    isManagerAtMost(): boolean {
        return this.locationLayoutPermissionsService.isManagerAtMost();
    }

    openReturnDialog(): void {
        this.dialog.open(ReturnDialogComponent, {
            data: this.currentLayout,
            width: '600px',
            autoFocus: false,
            restoreFocus: false
        });
    }

    onSuccess(): void {
        const successMessage =
            this.currentLayout.approvalStatus === LAYOUT_STATUS.APPROVED
                ? 'Layout has been successfully approved!'
                : 'The approval request was successfully sent!';
        this.alertService.success(successMessage, null, null);
    }

    onError(message?: string): void {
        const errorMessage = message || 'Layout could not be approved.';
        this.alertService.error(errorMessage, null, null);
    }

    openDialog(): void {
        this.dialog.open(EndDateDialogComponent, {
            data: { layout: this.currentLayout, locationDetails: this.locationDetails },
            width: '600px',
            autoFocus: false,
            restoreFocus: false
        });
    }

    isApproveDisabled(): boolean {
        return (
            !this.hasFiles ||
            !this.isPageInEditMode ||
            !this.detailsSaved() ||
            this.isGuestAtMost() ||
            (this.locationLayoutPermissionsService.isContributorAtMost() && this.isPendingApproval())
        );
    }

    isArchiveDisabled(): boolean {
        return !this.hasFiles || this.isGuestAtMost() || !this.isPageInEditMode || !this.detailsSaved();
    }
}
