import { DatePipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { Component, DestroyRef, EventEmitter, HostListener, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { DiscardChangesDialogComponent } from 'app/location-management/discard-changes-dialog/discard-changes-dialog.component';
import { ILocationSizeGeneralInfo } from 'app/location-management/models/location-size-general-info.model';
import { SQM_VALUE } from 'app/location-management/units-of-measure/units-of-measure.constants';
import { BOH_FIELDS } from 'app/location-management/utils/boh-fields.constants';
import { LOCATION_STATUS, LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';
import {
    TOTAL_OPERATIONAL_SIZE_TOOLTIP,
    UNMAPPED_SPACE_FORMULA_TOOLTIP
} from 'app/location-management/utils/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ILocationSizeReasonData, ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';
import { OTHER_FOH_FIELDS } from 'app/location-management/utils/other-foh-sqm-fields.constants';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { REASON_RGB_VALUE } from 'app/location-management/utils/right-panel-reasons.constants';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { UNMAPPED_SPACE_FIELDS } from 'app/location-management/utils/unmapped-space-fields.constants';
import { LOCATION_LAYOUT_ROLES, USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import { ILocationSizeRightPanelField } from 'app/location-management/utils/models/form-field.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { moment } from '../../../utils/moment-util';
import { Observable, forkJoin } from 'rxjs';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { LocationSizeDataMappingService } from './location-size-data-mapping.service';
import { LocationSizePanelService } from './location-size-panel.service';
import { LocationSizeReasonDialogComponent } from './location-size-reason-dialog/location-size-reason-dialog.component';
import { SaveConfirmationDialogComponent } from './save-confirmation-dialog/save-confirmation-dialog.component';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LocationManagementPermissionsService } from 'app/location-management/utils/location-management-permissions.service';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _isEqual } from 'app/lodash-utils/utils';

@Component({
    selector: 'jhi-location-size-overview-right-panel',
    templateUrl: './location-size-overview-right-panel.component.html',
    styleUrls: ['../../../location-management.scss']
})
export class LocationSizeOverviewRightPanelComponent implements OnInit {
    @Input() period: Date;
    @Input() set unitOfMeasure(unitOfMeasureValue: any) {
        if (this.locationSqmData) {
            if (unitOfMeasureValue !== SQM_VALUE) {
                this.currentUnitOfMeasure = unitOfMeasureValue;
                this.locationSqmData = this.mapLocationSqmDataOnReceive(this.locationSqmData);
            } else {
                this.locationSqmData = this.mapLocationSqmDataOnSave(this.locationSqmData);
                this.currentUnitOfMeasure = unitOfMeasureValue;
            }
            this.updateDifference();
            this.updateTotals();
        } else {
            this.currentUnitOfMeasure = unitOfMeasureValue;
        }
    }
    @Input() set openingMode(openingModeValue: any) {
        this.currentOpeningMode = openingModeValue;
        setTimeout(() => {
            if (this.isPanelInEditMode()) {
                this.listenToFormChanges();
            }
        });
    }
    @Input() set location(locationValue: ILocationSizeGeneralInfo) {
        this.selectedLocation = locationValue;
        this.getRightPanelData();
    }

    @Output() onRightPanelClose = new EventEmitter<void>();

    @ViewChild('rightPanelForm') rightPanelForm: NgForm;

    private readonly destroyRef = inject(DestroyRef);
    
    REASON_RGB_VALUE = REASON_RGB_VALUE;
    TOTAL_OPERATIONAL_SIZE_TOOLTIP = TOTAL_OPERATIONAL_SIZE_TOOLTIP;
    UNMAPPED_SPACE_FORMULA_TOOLTIP = UNMAPPED_SPACE_FORMULA_TOOLTIP;
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;
    locationSqmData: ILocationSqmInfo;
    initialSqmData: ILocationSqmInfo;
    previousPeriodLocationSqmData: ILocationSqmInfo;
    currentOpeningMode: string;
    selectedLocation: ILocationSizeGeneralInfo;
    locationSizeOtherFohFields: ILocationSizeRightPanelField[];
    locationSizeBohFields: ILocationSizeRightPanelField[];
    locationSizeUnmappedSpaceFields: ILocationSizeRightPanelField[];
    unmappedSpaceReasonsOptions: string[];
    dialogWidth = '500px';
    reasonDialogWidth = '900px';
    displayedDifference: string;
    differenceIsZero: boolean;
    displayedDifferenceClass: string;
    currentUnitOfMeasure: string;
    isCheckingInProgress: boolean;
    formErrors: IRowError[] = [];
    isFormValid: boolean;

    @HostListener('window:beforeunload', ['$event'])
    handlePageClose($event) {
        this.deactivateLock();
    }

    constructor(
        private locationSizeOverviewDataService: LocationSizeOverviewDataService,
        private locationManagementPermissionsService: LocationManagementPermissionsService,
        public locationSizeOverviewService: LocationSizeOverviewService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public locationSizeDataMappingService: LocationSizeDataMappingService,
        public locationSizePanelService: LocationSizePanelService,
        private alertService: AlertService,
        public helperService: HelperService,
        public datePipe: DatePipe,
        public unitConversionPipe: UnitConversionPipe,
        public dialog: MatDialog,
        private router: Router,
        public accountService: AccountService,
        private stateStorageService: StateStorageService
    ) { }

    ngOnInit() {
        this.locationSizeOtherFohFields = OTHER_FOH_FIELDS;
        this.locationSizeBohFields = BOH_FIELDS;
        this.locationSizeUnmappedSpaceFields = UNMAPPED_SPACE_FIELDS;
        this.listenToCloseRightPanelEvent();
    }

    listenToCloseRightPanelEvent(): void {
        this.locationSizeOverviewDataService
            .getCloseRightPanel()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.closeEditMode();
            });
    }

    getRightPanelData(): void {
        forkJoin([this.getCurrentPeriodLocationSizeData(), this.getPreviousPeriodLocationSizeData()]).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
            ([currentPeriodResp, previousPeriodResp]: HttpResponse<ILocationSqmInfo>[]) => {
                this.locationSqmData = this.mapLocationSqmDataOnReceive(currentPeriodResp.body);
                this.initialSqmData = this.mapLocationSqmDataOnReceive(currentPeriodResp.body);
                this.previousPeriodLocationSqmData = this.mapLocationSqmDataOnReceive(previousPeriodResp.body);

                this.updateDifference();
                this.updateTotals();
                setTimeout(() => {
                    if (this.isPanelInEditMode()) {
                        this.listenToFormChanges();
                    }
                });
            }
        );
    }

    mapLocationSqmDataOnReceive(resp: ILocationSqmInfo): ILocationSqmInfo {
        return {
            ...resp,
            locationSqmCategories: this.locationSizeDataMappingService.mapLocationCategoriesOnReceive(
                resp.locationSqmCategories,
                this.currentUnitOfMeasure
            ),
            otherFohSqm: this.locationSizeDataMappingService.mapOtherFohSqmOnReceive(
                resp.otherFohSqm ?? {},
                this.currentUnitOfMeasure
            ),
            bohSqm: this.locationSizeDataMappingService.mapBohSqmOnReceive(resp.bohSqm, this.currentUnitOfMeasure),
            unmappedSpace: this.locationSizeDataMappingService.mapUnmappedSpaceOnReceive(resp.unmappedSpace, this.currentUnitOfMeasure),
            unmappedSpaceDisplayed: this.locationSizeDataMappingService.mapUnmappedSpaceOnReceive(
                resp.unmappedSpace,
                this.currentUnitOfMeasure
            ),
            location: this.locationSizeDataMappingService.mapLocationDetailsOnReceive(resp.location, this.currentUnitOfMeasure)
        };
    }

    listenToFormChanges(): void {
        if (!this.rightPanelForm) {
            return;
        }
        this.rightPanelForm.valueChanges.subscribe((resp) => {
            this.isFormValid = this.rightPanelForm?.valid;
            setTimeout(() => {
                this.updateTotals();
            });
        });
    }

    updateTotals(): void {
        this.locationSqmData.totalCategorySpace = Number(
            this.locationSizeDataMappingService.getTotalCategories(this.locationSqmData).toFixed(2)
        );
        this.locationSqmData.totalOtherSqm = Number(this.locationSizeDataMappingService.getOtherFoh(this.locationSqmData).toFixed(2));
        this.locationSqmData.totalBackOfHouseSqm = Number(this.locationSizeDataMappingService.getTotalBoh(this.locationSqmData).toFixed(2));
        this.locationSqmData.unmappedSpace = Number(
            this.locationSizeDataMappingService.getTotalUnmappedSpace(this.locationSqmData).toFixed(2)
        );
        this.locationSqmData.totalFrontOfHouseSqm = Number(
            (this.locationSqmData.totalCategorySpace + this.locationSqmData.totalOtherSqm).toFixed(2)
        );
        this.locationSqmData.totalSqm = Number(this.locationSizeDataMappingService.getTotalSqm(this.locationSqmData).toFixed(2));
        this.updateDifference();
    }

    onFieldFocus(field: ILocationSizeRightPanelField, $event: any): void {
        if (field.onFocus) {
            this.isCheckingInProgress = true;
            this[field.onFocus]($event);
        }
    }

    getUnmappedSpaceReasons(event: any = ''): void {
        const params = { query: event ? event.target.value : event };
        this.locationSizeOverviewService.getUnmappedSpaceReasons(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.unmappedSpaceReasonsOptions = resp.body;
        });
    }

    getCurrentPeriodLocationSizeData(): Observable<HttpResponse<ILocationSqmInfo>> {
        const id = this.selectedLocation.locationId;
        const params = {
            period: this.datePipe.transform(this.locationSizeDataMappingService.getLastDayOfCurrentMonth(this.period), 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.getLocationSize(id, params);
    }

    getPreviousPeriodLocationSizeData(): Observable<HttpResponse<ILocationSqmInfo>> {
        const id = this.selectedLocation.locationId;
        const previousMonthPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(moment(this.period).subtract(1, 'month').toDate());
        const params = {
            period: this.datePipe.transform(previousMonthPeriod, 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.getLocationSize(id, params);
    }

    onFieldBlur(field: ILocationSizeRightPanelField, event: any): void {
        if (field.onBlur) {
            this.isCheckingInProgress = false;
            this[field.onBlur](field, event);
        }
    }

    onAutocompleteBlur(field: ILocationSizeRightPanelField, event: any): void {
        let options;
        if (field.field === 'unmappedSpace') {
            options = this.unmappedSpaceReasonsOptions;
        }
        if (field.hasStringOptions && !options.includes(this.locationSqmData[field.reasonField])) {
            this.locationSqmData[field.reasonField] = null;
        }

        if (typeof this.locationSqmData[field.reasonField] === 'string' && !field.hasStringOptions) {
            this.locationSqmData[field.reasonField] = null;
        }
    }

    save(): void {
        if (this.requestsReason()) {
            this.displayReasonDialog();
        } else {
            this.displayDifferenceDialog();
        }
    }

    displayReasonDialog() {
        this.dialog
            .open(LocationSizeReasonDialogComponent, {
                width: this.reasonDialogWidth,
                data: this.locationSqmData,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .subscribe((resp: ILocationSizeReasonData) => {
                if (resp) {
                    this.locationSqmData.changeReason = resp?.reason;
                    this.locationSqmData.effectiveDate = resp?.effectiveDate ? this.datePipe.transform(resp?.effectiveDate, 'yyyy-MM-dd') : null;
                    this.locationSqmData.location.dataAccuracyStatus = resp?.dataValidation;
                    this.displayDifferenceDialog();
                }
            });
    }

    displayDifferenceDialog(): void {
        if (this.isNewTotalSqmDifferentFromTotalCommercialSpace()) {
            this.triggerSaveConfirmation();
        } else {
            this.saveLocationSizeData();
        }
    }

    isNewTotalSqmDifferentFromTotalCommercialSpace(): boolean {
        return (
            this.locationSizeDataMappingService.getTotalSqm(this.locationSqmData) !==
            this.locationSqmData?.location?.locationOperationalSize?.totalOperationalSpace
        );
    }

    triggerSaveConfirmation(): void {
        this.dialog
            .open(SaveConfirmationDialogComponent, {
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .subscribe(resp => {
                if (resp) {
                    this.saveLocationSizeData();
                }
            });
    }

    private mapErrorMessages(err: any): IRowError[] {
        const errorFields = err?.error?.errors;
        if (errorFields && Object.keys(errorFields)?.length > 0) {
            return this.getFormErrors(errorFields);
        }
        return [];
    }

    private getFormErrors(errors: Record<string, string>): IRowError[] {
        return Object.entries(errors)?.map(([fieldName, errorMessage]) => ({ fieldName, errorMessage }));
    }

    saveLocationSizeData(): void {
        if (!this.isTradingOrNonTradingArea()) {
            delete this.locationSqmData.otherFohSqm;
        }
        this.overridePeriod(this.locationSqmData);
        this.locationSqmData = this.mapLocationSqmDataOnSave(this.locationSqmData);
        this.updateTotals();
        const skipReasonCheck = !this.requestsReason();
        this.locationSizeOverviewService.saveLocationSize(this.locationSqmData, {skipReasonCheck}).subscribe({
            next: (resp: HttpResponse<ILocationSqmInfo>) => {
                this.formErrors = [];
                this.locationSqmData = this.mapLocationSqmDataOnReceive(resp.body);
                this.updateDifference();
                this.refreshTableRows();
                this.refreshKpis();
                this.onSuccess();
                this.closeEditMode();
            },
            error: (err) => {
                if (err?.status === 400 && err?.error) {
                    this.formErrors = this.mapErrorMessages(err);
                    this.onError(this.formErrors[0]?.errorMessage);
                } else {
                    this.onError();
                }
            }
        });
    }

    mapLocationSqmDataOnSave(locationSqmData: ILocationSqmInfo): ILocationSqmInfo {
        return {
            ...locationSqmData,
            locationSqmCategories: this.locationSizeDataMappingService.mapLocationSqmCategoriesOnSave(
                locationSqmData.locationSqmCategories,
                this.currentUnitOfMeasure
            ),
            ...(this.locationSqmData?.otherFohSqm
                ? {
                    otherFohSqm: this.locationSizeDataMappingService.mapOtherFohSqmOnSave(
                        locationSqmData.otherFohSqm,
                        this.currentUnitOfMeasure
                    )
                }
                : null),
            bohSqm: this.locationSizeDataMappingService.mapBohSqmOnSave(locationSqmData.bohSqm, this.currentUnitOfMeasure),
            unmappedSpace: this.locationSizeDataMappingService.mapUnmappedSpaceOnSave(
                locationSqmData.unmappedSpace,
                this.currentUnitOfMeasure
            ),
            location: this.locationSizeDataMappingService.mapLocationDetailsOnSave(locationSqmData.location, this.currentUnitOfMeasure)
        };
    }

    updateDifference(): void {
        this.displayedDifference = this.locationSizePanelService.computeDifference(
            this.locationSqmData?.location?.locationOperationalSize?.totalOperationalSpace,
            this.locationSqmData?.totalSqm
        );

        this.displayedDifferenceClass = this.locationSizePanelService.getDisplayClass(
            this.locationSqmData?.location?.locationOperationalSize?.totalOperationalSpace,
            this.locationSqmData?.totalSqm
        );
    }

    overridePeriod(locationSqmData: ILocationSqmInfo): void {
        if (locationSqmData.effectiveDate) {
           locationSqmData.period = locationSqmData.effectiveDate;
        }
        delete locationSqmData.effectiveDate;
    }

    refreshTableRows(): void {
        const successMessage = `Location with id: ${this.locationSqmData.location.id} was successfully updated!`;
        this.locationSizeOverviewDataService.setTableRowsRefresh(successMessage);
    }

    refreshKpis(): void {
        this.locationSizeOverviewDataService.setKpisRefresh();
    }

    onSuccess(): void {
        const successMessage = `Location with id: ${this.locationSqmData.location.id} was successfully updated!`;
        this.alertService.success(successMessage, null, null);
    }

    onError(specificErrorMessage?: string): void {
        const defaultErrorMessage = 'Location could not be updated!';
        this.alertService.error(specificErrorMessage || defaultErrorMessage, null, null);
    }

    removeSpaces(value: string): string {
        return (value.charAt(0).toLowerCase() + value.slice(1)).replace(/ /g, '');
    }

    setFocus(field, focused: boolean): void {
        field.focused = focused;
    }

    updateValue($event: any, field, panelSection: string): void {
        const value = Number(Number($event.replace(/,/g, '')).toFixed(2));

        switch (panelSection) {
            case 'locationSqmCategories':
                this.locationSqmData.locationSqmCategories.find(category => category.category.code === field.category.code).area = value;
                break;
            case 'otherFohSqm':
                this.locationSqmData.otherFohSqm[field.field] = value;
                break;
            case 'bohSqm':
                this.locationSqmData.bohSqm[field.field] = value;
                break;
            case 'unmappedSpace':
                this.locationSqmData.unmappedSpace = value;
                break;
        }
    }

    addZero($event: any, field, panelSection: string): void {
        if ($event.target.value !== '') {
            return;
        }

        switch (panelSection) {
            case 'locationSqmCategories': {
                const selectedCategory = this.locationSqmData.locationSqmCategories.find(
                    category => category.category.code === field.category.code
                );
                selectedCategory.area = 0;
                selectedCategory.displayedArea = 0;
                break;
            }
            case 'otherFohSqm':
                this.locationSqmData.otherFohSqm[field.field] = 0;
                this.locationSqmData.otherFohSqm[field.displayedField] = 0;
                break;
            case 'bohSqm':
                this.locationSqmData.bohSqm[field.field] = 0;
                this.locationSqmData.bohSqm[field.displayedField] = 0;
                break;
            case 'unmappedSpace':
                this.locationSqmData.unmappedSpace = 0;
                this.locationSqmData.unmappedSpaceDisplayed = 0;
                break;
        }
    }

    removeZero($event: any, field, panelSection: string): void {
        if (Number($event.target.value) !== 0) {
            return;
        }

        switch (panelSection) {
            case 'locationSqmCategories': {
                const selectedCategory = this.locationSqmData.locationSqmCategories.find(
                    category => category.category.code === field.category.code
                );
                selectedCategory.area = null;
                selectedCategory.displayedArea = null;
                break;
            }
            case 'otherFohSqm':
                this.locationSqmData.otherFohSqm[field.field] = null;
                this.locationSqmData.otherFohSqm[field.displayedField] = null;
                break;
            case 'bohSqm':
                this.locationSqmData.bohSqm[field.field] = null;
                this.locationSqmData.bohSqm[field.displayedField] = null;
                break;
            case 'unmappedSpace':
                this.locationSqmData.unmappedSpace = null;
                this.locationSqmData.unmappedSpaceDisplayed = null;
                break;
        }
    }

    setAbsoluteValue($event: any, field, panelSection: string): void {
        switch (panelSection) {
            case 'locationSqmCategories': {
                const selectedCategory = this.locationSqmData.locationSqmCategories.find(
                    category => category.category.code === field.category.code
                );
                if ($event.target.value < 0) {
                    selectedCategory.area *= -1;
                    selectedCategory.displayedArea *= -1;
                }
                selectedCategory.area = Number(Number(selectedCategory.area).toFixed(2));
                selectedCategory.displayedArea = selectedCategory.area;
                break;
            }
            case 'otherFohSqm':
                if ($event.target.value < 0) {
                    this.locationSqmData.otherFohSqm[field.field] *= -1;
                    this.locationSqmData.otherFohSqm[field.displayedField] *= -1;
                }
                this.locationSqmData.otherFohSqm[field.field] = Number(Number(this.locationSqmData.otherFohSqm[field.field]).toFixed(2));
                this.locationSqmData.otherFohSqm[field.displayedField] = this.locationSqmData.otherFohSqm[field.field];
                break;
            case 'bohSqm':
                if ($event.target.value < 0) {
                    this.locationSqmData.bohSqm[field.field] *= -1;
                    this.locationSqmData.bohSqm[field.displayedField] *= -1;
                }
                this.locationSqmData.bohSqm[field.field] = Number(Number(this.locationSqmData.bohSqm[field.field]).toFixed(2));
                this.locationSqmData.bohSqm[field.displayedField] = this.locationSqmData.bohSqm[field.field];
                break;
            case 'unmappedSpace':
                if ($event.target.value < 0) {
                    this.locationSqmData.unmappedSpace *= -1;
                    this.locationSqmData.unmappedSpaceDisplayed *= -1;
                }
                this.locationSqmData.unmappedSpace = Number(Number(this.locationSqmData.unmappedSpace).toFixed(2));
                this.locationSqmData.unmappedSpaceDisplayed = this.locationSqmData.unmappedSpace;
                break;
        }
    }

    isPanelInEditMode(): boolean {
        return this.currentOpeningMode === RIGHT_PANEL_OPENING_MODS.EDIT;
    }

    isTradingOrNonTradingArea(): boolean {
        return (
            !!this.locationSqmData &&
            !!this.locationSqmData.location &&
            [LOCATION_TYPES.TRADING_AREA, LOCATION_TYPES.NON_TRADING_AREA].includes(this.locationSqmData.location.locationType)
        );
    }

    isSaveDisabled(): boolean {
        if (this.isCheckingInProgress) {
            return true;
        }
        return !this.isFormValid || !this.hasChangeInForm();
    }

    hasChangeInForm():boolean {
        return  this.requestsReason() || this.hasChangeUnmappedSpace();
    }

    private requestsReason(): boolean {
        return this.hasChangeInCategories() || this.hasChangeOtherFoh() || this.hasChangeBackOfHouse();
    }

    private hasChangeUnmappedSpace(): boolean {
        const initialUnmappedSpace = UNMAPPED_SPACE_FIELDS.map(f => this.initialSqmData?.[f.field]);
        const actualUnmappedSpace = UNMAPPED_SPACE_FIELDS.map(f => this.locationSqmData?.[f.field]);
        return !_isEqual(initialUnmappedSpace, actualUnmappedSpace);
    }

    private hasChangeBackOfHouse(): boolean {
        const initialBackOfHouse = BOH_FIELDS.map(f => this.initialSqmData?.bohSqm?.[f.field]);
        const actualBackOfHouse = BOH_FIELDS.map(f => this.locationSqmData?.bohSqm?.[f.field]);
        return !_isEqual(initialBackOfHouse, actualBackOfHouse);
    }

    private hasChangeOtherFoh(): boolean {
        const initialOtherFoh = OTHER_FOH_FIELDS.map(f => this.initialSqmData?.otherFohSqm?.[f.field]);
        const actualOtherFoh = OTHER_FOH_FIELDS.map(f => this.locationSqmData?.otherFohSqm?.[f.field]);

        return !_isEqual(initialOtherFoh, actualOtherFoh);
    }

    private hasChangeInCategories(): boolean {
        const initialCategories = this.initialSqmData?.locationSqmCategories?.map(c => c?.area);
        const actualCategories = this.locationSqmData?.locationSqmCategories?.map(c => c?.area);
        return !_isEqual(initialCategories, actualCategories);
    }

    isReasonVisible(currentValue: any, panelSection: string): boolean {
        if (!this.previousPeriodLocationSqmData) {
            return true;
        }

        if (panelSection === 'unmappedSpace' && this.locationSqmData?.unmappedSpace !== null) {
            return this.hasChangeUnmappedSpace();
        }
        return false;
    }

    navigateToLocationView(): void {
        this.stateStorageService.resetLayoutState();
        this.router.navigate([`/locations/view/${this.locationSqmData.location.id}`], {
            state: { navigationFromLocationSizePanel: true, period: moment(this.period).toDate() }
        });
    }

    deactivateLock(): void {
        const params = {
            locationId: this.selectedLocation.locationId,
            period: this.datePipe.transform(this.period, 'dd/MM/yyyy')
        };
        this.locationSizeOverviewService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    }

    close(): void {
        if (this.isPanelInEditMode()) {
            this.dialog
                .open(DiscardChangesDialogComponent, {
                    width: this.dialogWidth,
                    autoFocus: false,
                    restoreFocus: false
                })
                .afterClosed()
                .subscribe(resp => {
                    if (resp) {
                        this.closeEditMode();
                    }
                });
        } else {
            this.onRightPanelClose.emit();
        }
    }

    closeEditMode(): void {
        this.onRightPanelClose.emit();
        this.deactivateLock();
    }

    hasLayoutAccess(): boolean {
        return (
            this.locationSqmData?.location?.id &&
            this.accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES)
        );
    }

    isLocationStatusClosed(): boolean {
        let locationStatus = this.locationSqmData?.location ? this.locationSqmData.location.locationStatus : '';
        locationStatus = locationStatus && typeof locationStatus === 'object' ? this.helperService.getCode(locationStatus) : locationStatus;
        return locationStatus === LOCATION_STATUS.CLOSED;
    }

    isShopSizeDisabled(): boolean {
        const isDisabled = this.isLocationStatusClosed() && !this.isLocationSupervisor();
        return isDisabled;
    }

    isLocationSupervisor(): boolean {
        const userRole = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable().value;
        const isSupervisor = userRole === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
        return isSupervisor;
    }

    getTooltip(): string {
        const tooltip = this.isShopSizeDisabled()
            ? 'The value change for this field is disabled. You can contact a Supervisor for any changes needed.'
            : '';
        return tooltip;
    }
}
