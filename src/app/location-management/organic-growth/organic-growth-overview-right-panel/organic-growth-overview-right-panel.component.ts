import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClipboardService } from 'ngx-clipboard';
import {
    IOrganicGrowthGeneralInfo,
    IPanel,
    IReason,
    IRequestID,
    IRequestOrganicGrowth
} from 'app/location-management/models/organic-growth-general-info.model';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { MAX_CHARACTER, NAVIGATION_INFO, ORGANIC_GROWTH_SCOPES } from 'app/location-management/utils/organic-growth-general.constants';
import { Router } from '@angular/router';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { OrganicGrowthHistoryDialogService } from '../organic-growth-history-dialog/organic-growth-history-dialog.service';
import { MatDialog } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-organic-growth-overview-right-panel',
    templateUrl: './organic-growth-overview-right-panel.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class OrganicGrowthOverviewRightPanelComponent implements OnInit {
    @Input() set panelData(value: IPanel) {
        this.isPanelInEditMode = value.mode === RIGHT_PANEL_OPENING_MODS.EDIT;
        this.id = value.id;
        this.getOrganicGrowthById();
    }
    @Output() onRightPanelClose = new EventEmitter<boolean>();

    id: number;
    ogForm: FormGroup;
    dialogWidth = '700px';
    isPanelInEditMode: boolean;
    hasBeenCopied: boolean;
    organicGrowthData: IOrganicGrowthGeneralInfo;
    ORGANIC_GROWTH_SCOPES = ORGANIC_GROWTH_SCOPES;
    NAVIGATION_INFO = NAVIGATION_INFO;
    reasons: IReason[] = [];
    scopes: string[] = [ORGANIC_GROWTH_SCOPES.IN_SCOPE, ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE];
    adjustmentReason: string;

    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly formBuilder: FormBuilder,
        private readonly router: Router,
        private readonly alertService: AlertService,
        private readonly clipboardService: ClipboardService,
        private readonly organicGrowthOverviewDataService: OrganicGrowthOverviewDataService,
        public dialog: MatDialog,
        public organicGrowthHistoryDialogService: OrganicGrowthHistoryDialogService,
        private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
        private readonly helperService: HelperService
    ) {}

    ngOnInit() {
        this.instantiateFormControl();
        this.getAdjustmentReasons();
        this.listenToScopeChanges();
    }

    instantiateFormControl(): void {
        this.ogForm = this.formBuilder.group({
            ogScope: ['', Validators.required],
            adjustmentReason: [''],
            comments: ['', Validators.maxLength(MAX_CHARACTER)]
        });
    }

    private listenToScopeChanges(): void {
        this.ogFormControl.ogScope.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((scope: string) => {
            this.ogFormControl.adjustmentReason.setValidators(scope === ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE ? Validators.required: null);
            this.ogFormControl.adjustmentReason.updateValueAndValidity();
        });
    }

    get ogFormControl() {
        return this.ogForm.controls;
    }

    navigateToLocationView(): void {
        this.router.navigate([`/locations/view/${this.organicGrowthData.location.locationId}`]);
    }

    assignValues(): void {
        this.ogForm.setValue({
            ogScope: this.organicGrowthData.isInScope ? ORGANIC_GROWTH_SCOPES.IN_SCOPE : ORGANIC_GROWTH_SCOPES.NOT_IN_SCOPE,
            adjustmentReason: this.organicGrowthData.reason ?? null,
            comments: this.organicGrowthData.ogComments ?? ''
        });
    }

    clearAdjustmentReason(): void {
        this.ogFormControl.adjustmentReason.reset();
    }

    private getOrganicGrowthById(): void {
        const param: IRequestID = {
            id: this.id
        };
        this.organicGrowthOverviewService
            .getOrganicGrowthById(param)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.organicGrowthData = resp;
                this.assignValues();
                this.setAdjustmentReason();
            });
    }

    private setAdjustmentReason(): void {
        if(!this.isPanelInEditMode) {
            this.adjustmentReason = [
                this.organicGrowthData?.reason?.adjustmentReasonCode,
                this.organicGrowthData?.reason?.adjustmentReasonDescription
            ].filter(part => !!part).join(' - ');
        }
    }

    private getAdjustmentReasons(): void {
        this.organicGrowthOverviewService
            .getReasons()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.reasons = this.helperService.addLabelToElements(resp, ['adjustmentReasonCode','adjustmentReasonDescription']);
            });
    }

    save(): void {
        const body: IRequestOrganicGrowth = {
            id: this.id,
            isInScope: this.ogFormControl.ogScope.value === ORGANIC_GROWTH_SCOPES.IN_SCOPE,
            comments: this.ogFormControl.comments.value,
            reasonId: this.ogFormControl.adjustmentReason?.value?.id
        };
        this.organicGrowthOverviewService
            .saveOrganicGrowth(body)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.onSuccess();
                    this.close();
                },
                error: () => this.onError()
            });
    }

    close(): void {
        this.onRightPanelClose.emit(true);
    }

    onSuccess(): void {
        const successMessage = `The organic growth data has been successfully saved!`;
        this.organicGrowthOverviewDataService.setTableRowsRefresh(successMessage);
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        this.alertService.error(`The organic growth data could not be saved!`, null, null);
    }

    compareObjects(o1: any, o2: any): boolean {
        if (o1?.id && o2?.id) {
            return o1.id === o2.id;
        } else {
            return o1 === o2;
        }
    }

    copyToClipboard(globalCode: string): void {
        this.hasBeenCopied = true;
        this.clipboardService.copy(globalCode);
        setTimeout(() => {
            this.hasBeenCopied = false;
        }, 1500);
    }
}