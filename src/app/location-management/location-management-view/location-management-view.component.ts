import { Component, DestroyRef, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { moment } from '../utils/moment-util';

import { DatePipe } from '@angular/common';
import { LOCATION_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_LAYOUT_ROLES, USER_ROLE_TYPES, ORGANIC_GROWTH_ROLES } from '../utils/constants/user-types.constants';
import { LocationFormSection } from '../utils/models/form-section.model';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { LocationManagementFieldsOptionsService } from '../location-management-add-edit/location-management-fields-options.service';
import { LocationManagementHistoryDialogService } from '../location-management-history-dialog/location-management-history-dialog.service';
import { LocationManagementOverviewService } from '../location-management-overview/location-management-overview.service';
import { LocationManagementReasonsDialogComponent } from '../location-management-reasons-dialog/location-management-reasons-dialog.component';
import { LocationSizePanelService } from '../location-size-overview/components/location-size-overview-right-panel/location-size-panel.service';
import { ILocationDetails } from '../models/location-details.model';
import { IWorkingDay } from '../models/working-days.model';
import { UnitsOfMeasureBroadcastService } from '../units-of-measure/units-of-measure-broadcast.service';
import { SQM_VALUE } from '../units-of-measure/units-of-measure.constants';
import { UnitsOfMeasureService } from '../units-of-measure/units-of-measure.service';
import { LocationFormService } from '../utils/location-form.service';
import { LocationManagementApplicabilityService } from '../utils/location-management-applicability.service';
import { WORKING_DAYS_DEFAULT_VALUES } from '../utils/location-management-form-sections/location-management-form-fields.constants';
import { N_A, REQUEST_STATUS } from '../utils/location-management-general.constants';
import { CHANGED_FROM_SIZE_MODULE } from '../utils/location-management-messages.constants';
import { LocationManagementPermissionsService } from '../utils/location-management-permissions.service';
import { LocationManagementTrackByService } from '../utils/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../utils/location-management-visibility.service';
import { LocationSizePermissionsService } from '../utils/location-size-permissions.service';
import { StickyHeaderService } from '../utils/sticky-header.service';
import { UnitConversionPipe } from '../utils/unit-conversion.pipe';
import { LocationManagementViewBrandsDialogComponent } from './location-management-view-brands-dialog/location-management-view-brands-dialog.component';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ClipboardService } from 'ngx-clipboard';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { OrganicGrowthOverviewService } from '../organic-growth/organic-growth-overview.service';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';
import { ILocationHistory } from '../models/location-management-response-models';
import { LocationManagementFormDataService } from '../location-management-add-edit/location-management-form-data.service';
import { IViewBrandsDialogData, viewBrandsField } from '../models/view-brands-dialog-data.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-view',
    templateUrl: './location-management-view.component.html',
    styleUrls: ['../location-management.scss']
})
export class LocationManagementViewComponent implements OnInit, OnDestroy {
    private readonly destroyRef = inject(DestroyRef);

    isLocationSizeManagerOnly: boolean;
    locationId: number;
    sections: LocationFormSection[];
    fields: LocationAddEditFormField[];
    expandedTabs: boolean[] = [];
    locationDetails: ILocationDetails;
    reasonsList: any[] = [];
    selectedField: LocationAddEditFormField;
    dialogWidth = '700px';
    viewBrandsDialogWidth = '800px';
    locationSizeDialogWidth = '800px';
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    N_A = N_A;
    WORKING_DAYS_DEFAULT_VALUES = WORKING_DAYS_DEFAULT_VALUES;
    CHANGED_FROM_SIZE_MODULE = CHANGED_FROM_SIZE_MODULE;
    displayedDifference: string;
    displayedDifferenceClass: string;
    navigationFromSizePanel: boolean;
    period: Date;
    unitOfMeasure: string;
    hasBeenCopied: boolean;
    hasOGAccess: boolean;
    hasLayoutAccess: boolean;
    organicGrowthSubscription: Subscription;
    isGuest: boolean;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor(
        public helperService: HelperService,
        protected activatedRoute: ActivatedRoute,
        protected locationManagementOverviewService: LocationManagementOverviewService,
        public locationFormService: LocationFormService,
        readonly locationManagementFieldsOptionsService: LocationManagementFieldsOptionsService,
        protected locationManagementAddEditService: LocationManagementAddEditService,
        readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        public locationManagementFormDataService: LocationManagementFormDataService,
        readonly clipboardService: ClipboardService,
        public locationManagementHistoryDialogService: LocationManagementHistoryDialogService,
        public locationManagementApplicabilityService: LocationManagementApplicabilityService,
        public locationManagementVisibilityService: LocationManagementVisibilityService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public stickyHeaderService: StickyHeaderService,
        public locationSizePermissionsService: LocationSizePermissionsService,
        public unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService,
        readonly organicGrowthUtilsService: OrganicGrowthUtilsService,
        readonly organicGrowthService: OrganicGrowthOverviewService,
        public locationSizePanelService: LocationSizePanelService,
        public unitsOfMeasureService: UnitsOfMeasureService,
        public unitConversionPipe: UnitConversionPipe,
        readonly router: Router,
        public dialog: MatDialog,
        public datePipe: DatePipe,
        readonly accountService: AccountService,
        readonly stateStorageService: StateStorageService
    ) {
        this.extractCurrentNavigation();
    }

    ngOnInit() {
        this.checkIfGuest();
        this.checkIfUserIsLocationSizeManagerOnly();
        this.listenToUnitOfMeasureChanges();
        this.sections = this.locationFormService.getFormSections();
        this.fields = [].concat(...this.sections.map(s => s.fields));
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.activatedRoute.params.subscribe((data: any) => {
            if (data?.id) {
                const getLocationDetails: Observable<ILocationDetails> = this.locationManagementAddEditService.getLocationDetails(data.id);

                const getHistoryDetails: Observable<ILocationHistory[]> = this.locationManagementAddEditService
                    .getHistory({
                        fieldName: 'locationStatus',
                        locationId: data.id
                    });


                forkJoin([getLocationDetails, getHistoryDetails])
                    .pipe(takeUntilDestroyed(this.destroyRef))
                    .subscribe({
                        next: (resp) => {
                            const [locationResponse, historyResponse] = [...resp];
                            this.locationDetails = this.locationFormService.mapLocationDetailsToForm(locationResponse, true);
                            this.locationFormService.setLatestLocationStatusFromHistory(this.locationDetails, historyResponse);
                            if (!this.locationDetails?.workingDays) {
                                this.locationDetails.workingDays = this.locationDetails?.locationWorkingDays
                            }
                            this.setLocationDetailsLabels();
                            this.locationManagementFormDataService.loadInitialData(this.locationDetails);
                            this.locationId = this.locationDetails.id;
                            this.setOGAccess();
                            this.setLayoutAccess();
                            this.setReasonsList();
                            this.updateDifference();
                            this.getUnitOfMeasure();
                        },
                        error: () => {
                            this.router.navigate(['/locations/overview']);
                        }
                    });
            }
        });
    }

    private checkIfGuest(): void {
        this.isGuest = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_GUEST);
    }

    listenToUnitOfMeasureChanges() {
        this.unitsOfMeasureBroadcastService
            .onUnitOfMeasureChanged()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getUnitOfMeasure();
            });
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(unitOfMeasureResponse => {
            const previousUnitOfMeasure = this.unitOfMeasure || SQM_VALUE;
            this.unitOfMeasure = unitOfMeasureResponse.body;

            const totalCommercialSpaceValue = this.unitConversionPipe.transform(
                this.locationDetails.shopSize.totalCommercialSpace,
                previousUnitOfMeasure,
                this.unitOfMeasure
            );

            const totalContractualSpaceValue = this.unitConversionPipe.transform(
                this.locationDetails.shopSize.totalContractualSpace,
                previousUnitOfMeasure,
                this.unitOfMeasure
            );

            const totalSqmValue = this.unitConversionPipe.transform(
                this.locationDetails.shopSize.totalSqm,
                previousUnitOfMeasure,
                this.unitOfMeasure
            );

            const shopSizeMainField: LocationAddEditFormField = this.fields.find(f => f.field === 'shopSize');
            const totalSqmNumberOfDigits = shopSizeMainField.subFields.find(f => f.field === 'totalSqm').numberOfDigits;
            const totalCommercialSpaceNumberOfDigits = shopSizeMainField.subFields.find(f => f.field === 'totalCommercialSpace').numberOfDigits;
            const totalContractualSpaceNumberOfDigits = shopSizeMainField.subFields.find(f => f.field === 'totalContractualSpace').numberOfDigits;


            this.locationDetails.shopSize = {
                totalCommercialSpace: Number(totalCommercialSpaceValue.toFixed(totalCommercialSpaceNumberOfDigits)),
                totalContractualSpace: Number(totalContractualSpaceValue.toFixed(totalContractualSpaceNumberOfDigits)),
                totalSqm: Number(totalSqmValue.toFixed(totalSqmNumberOfDigits))
            };

            this.updateDifference();
        });
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.navigationFromSizePanel = state.navigationFromLocationSizePanel;
            this.period = state.period;
        }
    }

    checkIfUserIsLocationSizeManagerOnly(): void {
        this.isLocationSizeManagerOnly = this.locationManagementPermissionsService.isLocationSizeManagerOnly();
    }

    getOrganicGrowthDataForNavigation(): void {
        this.organicGrowthSubscription = this.organicGrowthUtilsService.getOrganicGrowthDataForNavigation(this.locationId);
    }

    setOGAccess(): void {
        this.hasOGAccess =
            this.locationDetails?.id &&
            this.accountService.hasAnyAuthority(ORGANIC_GROWTH_ROLES) &&
            this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ADD_EDIT_ROLES);
    }

    setLayoutAccess(): void {
        this.hasLayoutAccess = this.locationDetails?.id && this.accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES);
    }

    setLocationDetailsLabels(): void {
        this.fields.forEach(field => {
            field.isDisplayedInView = this.shouldFieldBeDisplayed(field);
        });
    }

    shouldFieldBeDisplayed(field: LocationAddEditFormField): boolean {
        return (
            this.locationManagementApplicabilityService.isFieldApplicable(field, this.locationDetails) ||
            !!this.locationDetails[field.field]
        );
    }

    copyCodeToClipboard() {
        const globalCodeField = this.fields.find(f => f.field === 'globalCode');
        this.copyToClipboard(globalCodeField);
    }

    copyToClipboard(field: LocationAddEditFormField): void {
        this.hasBeenCopied = true;
        const value = this.locationDetails[field.field];
        this.clipboardService.copy(value);
        setTimeout(() => {
            this.hasBeenCopied = false;
        }, 1500);
    }

    hasMoreThanOneReason(): boolean {
        return this.reasonsList && this.reasonsList.length >= 1;
    }

    showAllReasons(): void {
        if (!this.hasMoreThanOneReason()) {
            return;
        }
        this.dialog.open(LocationManagementReasonsDialogComponent, {
            data: { reasonsList: this.reasonsList },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    isReasonDisplayed(): boolean {
        return this.locationDetails && [REQUEST_STATUS.RETURNED, REQUEST_STATUS.REJECTED].includes(this.locationDetails.requestStatus);
    }

    is24HoursOpen(): boolean {
        if (!this.locationDetails) {
            return false;
        }
        const is24Hours = this.locationDetails.is24Hours;
        return !!is24Hours;
    }

    isEditDisabled(): boolean {
        return this.locationManagementPermissionsService.isEditDisabled(this.locationDetails.requestStatus);
    }

    isHistoryVisible(field: LocationAddEditFormField): boolean {
        if (field.field === 'shopSize') {
            return false;
        }

        return (
            this.locationManagementHistoryDialogService.hasHistoryAuthority() &&
            this.locationFormService.isFormInFinalStatus(this.locationDetails)
        );
    }

    historyClass(field: LocationAddEditFormField): string {
        return this.locationManagementHistoryDialogService.historyClass(field);
    }

    openLocationSizeDataDialog(): void {
        this.locationFormService.openLocationSizeDataDialog(this.dialog, this.locationId, this.locationSizeDialogWidth, this.unitOfMeasure);
    }

    private updateDifference(): void {
        this.displayedDifference = this.locationSizePanelService.computeDifference(
            this.locationDetails.shopSize.totalCommercialSpace,
            this.locationDetails.shopSize.totalSqm
        );

        this.displayedDifferenceClass = this.locationSizePanelService.getDisplayClass(
            this.locationDetails.shopSize.totalCommercialSpace,
            this.locationDetails.shopSize.totalSqm
        );
    }

    private setReasonsList(): void {
        const reversedReasons = this.locationDetails?.reasonMessages?.slice()?.reverse();
        this.reasonsList = reversedReasons?.map(reason => ({
            ...reason,
            label: `${reason.createdBy} on ${moment(reason.createdDate).format('DD/MM/YYYY')}`
        }));
    }    

    openViewBrandsDialog(field: LocationAddEditFormField): void {
        let brandIds: number[];
        switch(field.field){
            case viewBrandsField.multiBrand:
                brandIds = this.locationDetails?.multiBrand;
                break;
            case viewBrandsField.fbMultiBrand:
                brandIds = this.locationDetails?.fbMultiBrand;
                break;
            default:
                brandIds = [];
                break;
        }
        const brandsDialogData: IViewBrandsDialogData = {
            field,
            brandIds
        };

        this.dialog.open(LocationManagementViewBrandsDialogComponent, {
            data: brandsDialogData,
            width: this.viewBrandsDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    navigateBack(): void {
        const navigationFromLayoutPanel = this.stateStorageService.getLayoutState();
        const previousState = this.stateStorageService.getPreviousState();
        if (this.navigationFromSizePanel) {
            this.router.navigate(['/location-size/overview'], {
                state: { location: this.locationDetails, period: this.period }
            });
        } else if (navigationFromLayoutPanel?.url) {
            const url = navigationFromLayoutPanel.url;
            this.stateStorageService.resetLayoutState();
            this.router.navigate([url]);
        } else if (previousState?.name) {
            this.stateStorageService.resetPreviousState();
            this.router.navigate([previousState?.name], {state: { locationId: previousState?.params}});
        } else {
            this.locationFormService.navigateBack();
        }
    }

    closeOrganicGrowthSubscription(): void {
        if (!this.organicGrowthSubscription) {
            return;
        }
        this.organicGrowthSubscription.unsubscribe();
    }

    ngOnDestroy(): void {
        this.closeOrganicGrowthSubscription();
    }
}
