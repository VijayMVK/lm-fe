import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren
} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators
} from '@angular/forms';
import {moment, Moment} from '../utils/moment-util';
import {forkJoin, merge, Observable} from 'rxjs';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {MatDatepicker} from '@angular/material/datepicker';
import {MatDialog} from '@angular/material/dialog';
import {MatSelect} from '@angular/material/select';
import {MatTableDataSource} from '@angular/material/table';

import {LocationFormSection} from '../utils/models/form-section.model';
import {IRowError} from 'app/location-management/utils/models/row-error.model';
import {USER_ROLE_TYPES} from '../utils/constants/user-types.constants';
import {ICompany} from 'app/location-management/utils/models/company.model';
import {LocationAddEditFormField} from 'app/location-management/utils/models/form-field.model';
import {IRegion} from 'app/location-management/utils/models/region.model'
import {LocationManagementAddEditService} from './location-management-add-edit.service';
import {HelperService} from 'app/location-management/utils/services/helper.service';
import {ILocationDetails} from '../models/location-details.model';
import {
  LocationManagementActionsDialogComponent
} from '../location-management-actions-dialog/location-management-actions-dialog.component';
import {
  DUFRY_GROUP,
  GLOBAL_NAME_CONCATENATION_MAX_SIZE,
  GLOBAL_NAME_PREFIX_DEFAULT_VALUE,
  GLOBAL_NAME_SUFFIX_DEFAULT_VALUE,
  KEYS_ALLOWED_OVER_MAX_LIMIT,
  LOCATION_ACTIONS,
  REQUEST_STATUS
} from '../utils/location-management-general.constants';
import {
  LocationManagementReasonsDialogComponent
} from '../location-management-reasons-dialog/location-management-reasons-dialog.component';
import {LocationManagementPermissionsService} from '../utils/location-management-permissions.service';
import {
  BUSINESS_TYPE,
  GENERAL_SALES_TYPES,
  LOCATION_STATUS,
  LOCATION_TYPES
} from '../utils/location-management-form.constants';
import {ILocationDataSubject} from '../models/data-subject.model';
import {ICountry, IManagementCountry} from '../utils/models/country.model';
import {LocationFormService} from '../utils/location-form.service';
import {
  GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP,
  GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP,
  TBC,
  WORKING_DAYS_COLS,
  WORKING_DAYS_DEFAULT_VALUES
} from '../utils/location-management-form-sections/location-management-form-fields.constants';
import {
  LocationManagementHistoryDialogService
} from '../location-management-history-dialog/location-management-history-dialog.service';
import {LocationManagementApplicabilityService} from '../utils/location-management-applicability.service';
import {StickyHeaderService} from '../utils/sticky-header.service';
import {LocationManagementVisibilityService} from '../utils/location-management-visibility.service';
import {LocationManagementMandatoryService} from '../utils/location-management-mandatory.service';
import {
    CFIN_CODE_NOT_ASSIGNED,
  CHANGED_FROM_SIZE_MODULE,
  COMPANY_NOT_PRESENT,
  COUNTRY_HAS_NO_BRANCHES,
  FIELDS_CORRECTLY_FILLED_IN,
  VALIDATION_ERRORS_MESSAGE
} from '../utils/location-management-messages.constants';
import {NgSelectComponent} from '@ng-select/ng-select';
import {LocationManagementOptionsEditabilityService} from '../utils/location-management-options-editability.service';
import {IOptionGroup} from '../models/option-group.model';
import {PreventUnwantedKeysDirective} from '../utils/directives/prevent-unwanted-keys.directive';
import {resetTime} from '../utils/datepicker-formats.constants';
import {ClipboardService} from 'ngx-clipboard';
import {LocationManagementTrackByService} from '../utils/location-management-track-by.service';
import {
  LocationSizePanelService
} from '../location-size-overview/components/location-size-overview-right-panel/location-size-panel.service';
import {SuccessfulSaveDialogComponent} from '../successful-save-dialog/successful-save-dialog.component';
import {LOCATION_PROFILES} from '../utils/location-form-profiles.constants';
import {ILocationProfile} from '../models/location-profile.model';
import {LocationManagementActionsService} from '../utils/location-management-actions.service';
import {LocationManagementFieldsOptionsService} from './location-management-fields-options.service';
import {UnitsOfMeasureService} from '../units-of-measure/units-of-measure.service';
import {UnitsOfMeasureBroadcastService} from '../units-of-measure/units-of-measure-broadcast.service';
import {UnitConversionPipe} from '../utils/unit-conversion.pipe';
import {MAX_SQFT_VALUE, MAX_SQM_VALUE, SQM_VALUE} from '../units-of-measure/units-of-measure.constants';
import {AlertService} from 'app/location-management/utils/services/alert.service';
import {CountryISO} from '../utils/constants/country-iso.enum';
import {IBackOffice} from '../models/back-office.model';
import {IBranch} from '../models/branch.model';
import {NgxMatIntlTelInputComponent} from 'ngx-mat-intl-tel-input';
import {HttpResponse} from '@angular/common/http';
import {IGlobalShopCodeParams} from '../models/global-shop-code-params.model';
import {IAirport} from '../utils/airport.model';
import {ILocationTransfer} from '../models/location-transfer-model';
import {ILookup} from '../utils/models/lookup.model';
import {LocationManagementFormDataService} from './location-management-form-data.service';
import {LocationManagementTooltipService} from './location-management-tooltip.service';
import {
  LocationManagementTotalOperationDialogComponent
} from './location-management-total-operation-dialog/location-management-total-operation-dialog.component';
import {ITotalOperationDialog} from '../models/shop-size.model';
import {
  ICityParams,
  ICustomEvent,
  ILocationHistory,
  IOperationParams,
  ISaveMethodParams,
  ISaveObservables,
  ISearchEvent,
  ITransitLocationParams
} from '../models/location-management-response-models';
import {TransitionWarningDialogComponent} from '../transition-warning-dialog/transition-warning-dialog.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _cloneDeep } from '../../lodash-utils/utils';

@Component({
    selector: 'jhi-location-management-add-edit',
    templateUrl: './location-management-add-edit.component.html',
    styleUrls: ['../location-management.scss']
})
export class LocationManagementAddEditComponent implements OnInit, OnDestroy {
    @ViewChildren('dropdown') dropdownList: QueryList<MatSelect>;
    @ViewChildren('picker') pickerList: QueryList<MatDatepicker<Date>>;
    @ViewChildren('ngSelect') ngSelectList: QueryList<NgSelectComponent>;
    @ViewChild('phoneNumberInput') phoneNumberInput: NgxMatIntlTelInputComponent;

    private readonly destroyRef = inject(DestroyRef);

    COUNTRY_HAS_NO_BRANCHES = COUNTRY_HAS_NO_BRANCHES;
    COMPANY_NOT_PRESENT = COMPANY_NOT_PRESENT;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    CHANGED_FROM_SIZE_MODULE = CHANGED_FROM_SIZE_MODULE;

    locationId: number;
    requestStatus = REQUEST_STATUS.NEW;
    sections: LocationFormSection[];
    fields: LocationAddEditFormField[];
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    expandedTabs: boolean[] = [];
    requestData: ILocationDetails = {};
    formErrors: IRowError[] = [];
    reasonsList: any[] = [];
    historyDialogWidth = '700px';
    reasonsDialogWidth = '1000px';
    warningDialogWidth = '700px';
    saveDialogWidth = '600px';
    locationSizeDialogWidth = '800px';
    inputDialogWidth = '800px';
    LOCATION_ACTIONS = LOCATION_ACTIONS;
    WORKING_DAYS_COLS = WORKING_DAYS_COLS;
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    defaultPhoneCountry = '';
    workingDaysColumns: any;
    workingDaysDataSource: MatTableDataSource<any> = new MatTableDataSource();
    workingDaysDisplayedColumns: string[];
    leavePageAutomatically: boolean;
    hasBeenCopied: boolean;
    numberOfTotalBrands: number;
    numberOfTotalFbBrands: number;
    headerLabel: string;
    displayCopyIcon: boolean;
    profile: ILocationProfile;
    isSaveVisible: boolean;
    isSubmitForApprovalVisible: boolean;
    isApproveVisible: boolean;
    isOtherActionsVisible: boolean;
    shouldLeaveEditPage: boolean;
    unitOfMeasure: string;
    globalShopCodeRequiredFields: string[];
    globalNamePrefix: string;
    globalNameSuffix: string;
    globalNameHint: string;
    isLengthExceeded: boolean;
    isLocationSupervisor: boolean;
    disableTotalOperationalSpace: boolean;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.locationFormService.closeSelectableFields(this.dropdownList, $event);
        this.locationFormService.closeSelectableFields(this.pickerList, $event);
        this.locationFormService.closeSelectableFields(this.ngSelectList, $event);
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private locationManagementAddEditService: LocationManagementAddEditService,
        private locationManagementFieldsOptionsService: LocationManagementFieldsOptionsService,
        public locationFormService: LocationFormService,
        public locationManagementTooltipService: LocationManagementTooltipService,
        public locationManagementFormDataService: LocationManagementFormDataService,
        public locationManagementOptionsEditabilityService: LocationManagementOptionsEditabilityService,
        public locationManagementPermissionsService: LocationManagementPermissionsService,
        public locationManagementVisibilityService: LocationManagementVisibilityService,
        public locationManagementMandatoryService: LocationManagementMandatoryService,
        public locationManagementHistoryDialogService: LocationManagementHistoryDialogService,
        public locationManagementActionsService: LocationManagementActionsService,
        public locationManagementApplicabilityService: LocationManagementApplicabilityService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public locationSizePanelService: LocationSizePanelService,
        public unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService,
        public unitsOfMeasureService: UnitsOfMeasureService,
        public stickyHeaderService: StickyHeaderService,
        public unitConversionPipe: UnitConversionPipe,
        private alertService: AlertService,
        public helperService: HelperService,
        private formBuilder: UntypedFormBuilder,
        public dialog: MatDialog,
        private clipboardService: ClipboardService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.isLocationSupervisor = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        this.locationManagementFormDataService.dataSubject$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.listenToDataChanges(resp);
        });
        queueMicrotask(() => {
            this.forbidUnitOfMeasureChange(true);
        });
        this.activatedRoute.params.subscribe((data: any) => {
            if (data.id) {
                this.locationId = data.id;
            }
            this.getLocationDetails();
        });

    }

    getLocationDetails(): void {
        if (this.isLocationExistent()) {
            const getLocationDetails: Observable<ILocationDetails> = this.locationManagementAddEditService.getLocationDetails(this.locationId);
            const getHistoryDetails: Observable<ILocationHistory[]> = this.locationManagementAddEditService
            .getHistory({
                fieldName: 'locationStatus',
                locationId: this.locationId
            });

            forkJoin([getLocationDetails, getHistoryDetails])
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    const [locationDetailsResponse, historyResponse] = [...resp];
                    this.updateAfterGetExistentLocation(locationDetailsResponse, historyResponse);
            });
        } else {
            this.updateAfterNewLocation();
        }
    }

    updateAfterNewLocation(): void {
        this.updateTitle();
        this.requestData.workingDays = WORKING_DAYS_DEFAULT_VALUES;
        this.requestData.locationOperationalSize = { totalOperationalSpace: 0, effectiveDate: '' };
        this.workingDaysDataSource = new MatTableDataSource<any>(this.requestData.workingDays);
        this.getSectionsAndFields();
        this.setFieldsEditability();
        this.setSubcontractorDefaultValue();
        this.setIs24HoursDefaultValue();
        this.setSapSiteGroupingRequiredDefaultValue();
        this.setFranchiseDefaultValue();
        this.mapCountryToContactPhoneNumber();
        this.setActionsVisibility();
        this.getUnitOfMeasure();
    }

    private updateAfterGetExistentLocation(locationDetailsResponse: ILocationTransfer, historyResponse: ILocationHistory[]): void {
        this.requestData = this.locationFormService.mapLocationDetailsToForm(locationDetailsResponse);
        this.getExternalMultiBrandsById();
        this.getExternalFbMultiBrandsById();
        this.workingDaysDataSource = new MatTableDataSource<any>(this.requestData.workingDays);
        this.requestStatus = this.requestData.requestStatus;
        this.locationFormService.setLatestLocationStatusFromHistory(this.requestData, historyResponse);
        this.setLastLocationStatus();
        this.setReasonsList();
        this.formErrors = this.locationFormService.getFormErrors(locationDetailsResponse.fieldsWithErrors);
        this.getSectionsAndFields();
        this.updateTitle();
        this.setFieldValuesToBeUppercase();
        this.mapCountryToContactPhoneNumber();
        this.setFieldsEditability();
        this.triggerSnackbar();
        this.setActionsVisibility();
        this.removePrefixAndSuffixFromGlobalName();
        this.getUnitOfMeasure();
        this.updateFieldWarnings();
    }

    removePrefixAndSuffixFromGlobalName(): void {
        // Prefix/suffix removal logic is available in the method below.
        // Call removePrefixSuffixLogic() if this functionality is needed again.
        // this.removePrefixSuffixLogic();
    }

    private removePrefixSuffixLogic(): void {
        const globalNameFormControl = this.addEditForm.get('globalName');
        let globalName: string = globalNameFormControl.value;
        if (this.globalNamePrefix !== GLOBAL_NAME_PREFIX_DEFAULT_VALUE) {
            globalName = this.removePrefix(globalName);
        }
        if (this.globalNameSuffix !== GLOBAL_NAME_SUFFIX_DEFAULT_VALUE) {
            globalName = this.removeSuffix(globalName);
        }
        globalNameFormControl.setValue(globalName);
    }

    private removeSuffix(noPrefixNoSuffixName: string): string {
        const suffixIndex = noPrefixNoSuffixName.lastIndexOf(this.globalNameSuffix);
        noPrefixNoSuffixName = noPrefixNoSuffixName.slice(0, suffixIndex);
        return noPrefixNoSuffixName.trim();
    }

    private removePrefix(globalName: string): string {
        return globalName.replace(this.globalNamePrefix, '').trim();
    }

    forbidUnitOfMeasureChange(shouldForbid: boolean): void {
        this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(shouldForbid);
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(unitOfMeasureResponse => {
            const previousUnitOfMeasure = this.unitOfMeasure || SQM_VALUE;
            this.unitOfMeasure = unitOfMeasureResponse.body;

            const shopSizeField = this.fields.find(f => f.field === 'shopSize');

            const totalCommercialSpaceField = shopSizeField.subFields.find(f => f.field === 'totalCommercialSpace');
            const totalContractualSpaceField = shopSizeField.subFields.find(f => f.field === 'totalContractualSpace');
            const totalSqmField = shopSizeField.subFields.find(f => f.field === 'totalSqm');

            this.convertValueForShopSizeField(previousUnitOfMeasure, totalCommercialSpaceField);
            this.convertValueForShopSizeField(previousUnitOfMeasure, totalContractualSpaceField);
            this.convertValueForShopSizeField(previousUnitOfMeasure, totalSqmField);

            this.setMaxValidatorsForShopSizeFields();
        });
    }

    private convertValueForShopSizeField(previousUnitOfMeasure: string, field: LocationAddEditFormField) {
        const shopSizeFormGroup = this.addEditForm.controls['shopSize'] as FormGroup;

        const value = shopSizeFormGroup.get(field.formControlName).value;

        const convertedValue = this.unitConversionPipe.transform(value, previousUnitOfMeasure, this.unitOfMeasure);
        if (convertedValue) {
            if (field.inputType === 'dialogInput') {
                this.requestData.locationOperationalSize.totalOperationalSpace = Number(Number(convertedValue).toFixed(2));
            }
            this.requestData.shopSize[field.field] = Number(Number(convertedValue).toFixed(2));
            shopSizeFormGroup.get(field.field).setValue(Number(convertedValue).toFixed(2));
        }
    }

    private setMaxValidatorsForShopSizeFields(): void {
        const shopSizeFormGroup = this.addEditForm.controls['shopSize'] as FormGroup;
        const maximumValue = this.unitOfMeasure === SQM_VALUE ? MAX_SQM_VALUE : MAX_SQFT_VALUE;
        shopSizeFormGroup.get('totalCommercialSpace').setValidators(Validators.max(maximumValue));
        shopSizeFormGroup.get('totalContractualSpace').setValidators(Validators.max(maximumValue));
        shopSizeFormGroup.get('totalCommercialSpace').updateValueAndValidity();
        shopSizeFormGroup.get('totalContractualSpace').updateValueAndValidity();
    }

    private setActionsVisibility(): void {
        this.isSaveVisible = this.locationManagementActionsService.isSaveVisible(this.requestData);
        this.isSubmitForApprovalVisible = this.locationManagementActionsService.isSubmitForApprovalVisible(this.requestData);
        this.isApproveVisible = this.locationManagementActionsService.isApproveVisible(this.requestData);
        this.isOtherActionsVisible = this.locationManagementActionsService.isOtherActionsVisible(this.requestData);
    }

    copyCodeToClipboard() {
        const globalCodeField = this.fields.find(f => f.field === 'globalCode');
        this.copyToClipboard(globalCodeField);
    }

    private setFieldsEditability(): void {
        this.setBranchEditability();
        this.setBackOfficeEditability();
        this.setDistributionCenterEditability();
        this.setHudsonConceptEditability();
        this.setAirportEditability();
        this.setBusinessTypeLevel2Editability();
        this.setTerminalEditability();
        this.setSecurityZoneEditability();
        this.setLocationStatusEditability();
        this.setOpeningDateEditability();
        this.setClosingDateEditability();
        this.setReopeningDateEditability();
        this.setTemporaryClosingDateEditability();
        this.setStatusChangeReasonEditability();
        this.setTimePickersEditability();
        this.setTotalOperationalSpaceEditability();
        this.setIs24HoursEditability();
        this.setBusinessTypeEditability();
        this.setServiceFormatEditability();
        this.setKitchenConceptEditability();
        this.setLocationBrandEditability();
        this.setAvoltaBrandEditability();
        this.setHybridFieldsEditability();
        this.setAvoltaFbBrandEditability();
        this.setAvoltaHybridBrandEditability();
        this.setRetailMonoBrandEditability();
        this.setFbMonoBrandEditability();
        this.setExternalMultiBrandEditability();
        this.setExternalFbMultiBrandEditability();
        this.setContractEndDateEditability();
        this.setFranchiseEditability();
        this.setLocalStoreCodeFBEditability();
        this.setSapSiteGroupingRequiredEditability();
        this.setTaxationTypeEditability();
        this.setWsrl1Editability();
        this.setWsrl2Editability();
        this.setCFINEditability();
    }

    setBranchEditability(): void {
        const branchCtrl = this.addEditForm.controls['branch'];

        if (this.locationManagementApplicabilityService.isBranchApplicable(this.requestData, this.addEditForm)) {
            branchCtrl.enable({ emitEvent: false });
        } else {
            branchCtrl.disable({ emitEvent: false });
        }
    }

    setBackOfficeEditability(): void {
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];

        if (this.locationManagementApplicabilityService.isBackOfficeApplicable(this.requestData, this.addEditForm)) {
            backOfficeCtrl.enable({ emitEvent: false });
        } else {
            backOfficeCtrl.disable({ emitEvent: false });
        }
    }

    setTaxationTypeEditability(): void {
        const taxationTypeCtrl = this.addEditForm.controls['taxationType'];
        const taxationTypeField = this.fields.find(f => f.field === 'taxationType');

        if (this.isMarkedAsDisabledInProfile(taxationTypeField)) {
            taxationTypeCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isTaxationTypeApplicable(this.requestData)) {
            taxationTypeCtrl.enable();
        } else {
            this.setSapSiteGroupingRequiredDefaultValue();
            taxationTypeCtrl.reset();
            taxationTypeCtrl.disable();
        }
    }

    setWsrl1Editability(): void {
        const wsrl1Ctrl = this.addEditForm.get('wsrl1');
        const wsrl1Field = this.fields.find(f => f.field === 'wsrl1');

        if (this.isMarkedAsDisabledInProfile(wsrl1Field)) {
            wsrl1Ctrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isWsrl1Applicable(this.requestData)) {
            wsrl1Ctrl.enable();
        } else {
            wsrl1Ctrl.disable();
        }
    }

    setWsrl2Editability(): void {
        const wsrl2Ctrl = this.addEditForm.get('wsrl2');
        const wsrl2Field = this.fields.find(f => f.field === 'wsrl2');

        if (this.isMarkedAsDisabledInProfile(wsrl2Field)) {
            wsrl2Ctrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isWsrl2Applicable(this.requestData)) {
            wsrl2Ctrl.enable();
        } else {
            wsrl2Ctrl.disable();
        }
    }

    setSapSiteGroupingRequiredEditability(): void {
        const sapSiteGroupingRequiredCtrl = this.addEditForm.controls['sapSiteGroupingRequired'];
        const sapSiteGroupingRequiredField = this.fields.find(f => f.field === 'sapSiteGroupingRequired');

        if (this.isMarkedAsDisabledInProfile(sapSiteGroupingRequiredField)) {
            sapSiteGroupingRequiredCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isSapSiteGroupingRequiredApplicable(this.requestData)) {
            sapSiteGroupingRequiredCtrl.enable();
        } else {
            this.setSapSiteGroupingRequiredDefaultValue();
            sapSiteGroupingRequiredCtrl.disable();
        }
    }

    setBusinessTypeEditability(): void {
        const businessType = this.addEditForm.controls['businessType'];
        if (this.locationManagementApplicabilityService.isBusinessTypeApplicable(this.requestData, this.isLocationExistent())) {
            businessType.enable({ emitEvent: false });
        } else {
            businessType.disable({ emitEvent: false });
        }
    }

    setCFINEditability(field?: LocationAddEditFormField): void {
        const hfmShopCodeField = this.fields.find(f => f.field === 'hfmShopCode');
        if (this.parentFieldIsEmpty(hfmShopCodeField)) {
            return;
        }
        const hfmShopCodeCtrl = this.addEditForm.controls['hfmShopCode'];
        const cfinUnknownCtrl = this.addEditForm.controls['cfinUnknown'];
        if (cfinUnknownCtrl.value || (!field && hfmShopCodeCtrl.value === TBC)) {
            cfinUnknownCtrl.setValue(true);
            hfmShopCodeCtrl.setValue(TBC);
            hfmShopCodeCtrl.disable({ emitEvent: false });
        } else {
            hfmShopCodeCtrl.setValue(field ? '' : this.requestData.hfmShopCode);
            hfmShopCodeCtrl.enable({ emitEvent: false });
        }
        if (field) {
            const warningField = this.fields?.find(field => field?.field === 'hfmShopCode');
            warningField.warning = '';
        }
    }

    getFieldLabelWithMandatoryStar(field: LocationAddEditFormField): string {
        const label = field.label;
        return `${label}<span class="red">*</span>`;
    }

    getSectionsAndFields(): void {
        this.findProfileByRoleAndStatus();
        this.sections = _cloneDeep(this.locationFormService.getFormSections());
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.fields = [].concat(...this.sections.map(s => s.fields));
        this.addEditForm = this.locationFormService.initFormControls(this.fields, this.requestData, this.formBuilder, this.profile);
        this.disableFieldsByProfile();
        this.locationManagementFormDataService.loadInitialData(this.requestData);
        this.mapWorkingDaysTableColumns();
        this.listenToLocationStatusChanges();
        this.setFieldValuesToBeUppercase();
        this.disableAllChildFields();
        this.onFormChange();
        this.listenToFieldsChanges();
        this.updateNamePrefix();
        this.updateNameSuffix();
        this.updateWSRL3MainField();
        if (!this.addEditForm.controls['localStoreName'].value && !this.requestData.requestStatus) {
            this.copyFormValue('globalName', 'localStoreName');
        }
    }

    listenToFieldsChanges(): void {
        this.listenToCountryChanges();
        this.listenToRegionChanges();
        this.listenToBranchChanges();
        this.listenToBackOfficeChanges();
        this.listenToLocationMisCodeChanges();
        this.listenToNameChanges();
        this.listenToGroupChanges();
        this.listenToBusinessTypeChanges();
        this.listenToHybridFlagChanges();
        this.listenToAirportChanges();
        this.listenToChannelChanges();
        this.listenToLocalShopCodeChanges();
        this.listenToSapSiteCodeChanges();
        this.listenToErpTypeChanges();
        this.listenToTerminalPassengerTypeChanges();
        this.listenToSalesTypeChanges();
        this.listenToLocationBrandChanges();
        this.listenToWSRL3Changes();
        this.listenToOperationChanges();
    }

    private listenToWSRL3Changes(): void {
        const wsrl3FormGroup: FormGroup = this.addEditForm.get('wsrl3') as FormGroup;
        const wsrl3_1: FormControl = wsrl3FormGroup.get('wsrl3_1') as FormControl;
        const wsrl3_2: FormControl = wsrl3FormGroup.get('wsrl3_2') as FormControl;
        const wsrl3_3: FormControl = wsrl3FormGroup.get('wsrl3_3') as FormControl;

        merge(wsrl3_1.valueChanges, wsrl3_2.valueChanges, wsrl3_3.valueChanges).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateWSRL3MainField();
        });
    }

    updateWSRL3MainField(): void {
        const wsrl3FormGroup: FormGroup = this.addEditForm.get('wsrl3') as FormGroup;
        const wsrl3Main: FormControl = wsrl3FormGroup.get('wsrl3Main') as FormControl;
        const wsrl3_1: FormControl = wsrl3FormGroup.get('wsrl3_1') as FormControl;
        const wsrl3_2: FormControl = wsrl3FormGroup.get('wsrl3_2') as FormControl;
        const wsrl3_3: FormControl = wsrl3FormGroup.get('wsrl3_3') as FormControl;

        const wsrl3Value = [wsrl3_1.value, wsrl3_2.value, wsrl3_3.value].join(';');
        wsrl3Main.setValue(wsrl3Value);

    }

    private listenToLocationBrandChanges(): void {
        this.addEditForm.get('locationBrand').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.clearLocationBrandFields();
        });
    }

    private listenToTerminalPassengerTypeChanges(): void {
        this.addEditForm.get('terminalPassengerType').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (this.locationManagementApplicabilityService.isSecurityZoneEditable(this.requestData)) {
                this.enableOrDisableChildFields('terminalPassengerType');
                this.conditionallyGetSecurityZonesAndPreselect();
            }
        });
    }

    private listenToSalesTypeChanges(): void {
        this.addEditForm.get('salesType').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.enableOrDisableChildFields('salesType');
            this.conditionallyGetTaxationTypesAndPreselect();
            this.conditionallyGetShopGradeAndPreselect();
            this.conditionallyGetLocationBrandAndPreselect();
        });
    }

    private listenToErpTypeChanges(): void {
        this.addEditForm.get('erpType').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateNameSuffix();
            this.updateTitle();
            this.updateValueAndValidityForMandatoryByBusinessTypeFields();
            this.enableOrDisableChildFields('erpType');
        });
    }

    private listenToSapSiteCodeChanges(): void {
        this.addEditForm.get('sapSiteCode').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateNameSuffix();
            this.updateTitle();
        });
    }

    private listenToLocalShopCodeChanges(): void {
        this.addEditForm.get('localShopCode').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateNameSuffix();
            this.updateTitle();
        });
    }

    private listenToAirportChanges(): void {
        this.addEditForm.get('airport').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!!resp && !!resp.id) {
                const terminalField = this.fields.find(f => f.field === 'terminal');
                this.clearField(terminalField);
                this.conditionallyGetTerminalsAndPreselect();
                this.conditionallyGetSchengenOptionsAndPreselect();
            }
            this.updateNamePrefix();
            this.updateTitle();
            this.enableOrDisableChildFields('airport');
        });
    }

    private listenToChannelChanges(): void {
        this.addEditForm.get('channel').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!resp || !this.requestData.channel) {
                this.resetField('financialShopType');
            }
            if (resp?.code !== LOCATION_TYPES.WAREHOUSE) {
                this.resetWarehouseForDamagedGoods();
            }
        });
    }

    private listenToBusinessTypeChanges(): void {
        this.addEditForm.controls['businessType'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateValueAndValidityForMandatoryByBusinessTypeFields();
            this.conditionallySetDistributionCenter(resp);
            this.conditionallyGetTaxationTypesAndPreselect();
            this.conditionallyGetBusinessTypeLevel2();
        });
    }

    private listenToHybridFlagChanges(): void {
        this.addEditForm.controls['hybridFlag'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.setHybridFieldsEditability(true);
            this.conditionallyGetHybridTypesAndPreselect();
            if (this.locationManagementApplicabilityService.isLocationBrandApplicable(this.requestData)) {
                this.resetField('locationBrand');
                this.conditionallyGetLocationBrandAndPreselect();
            }
            if (this.locationManagementApplicabilityService.isTaxationTypeApplicable(this.requestData)) {
                this.resetField('taxationType');
                this.conditionallyGetTaxationTypesAndPreselect();
            }
        });
    }

    conditionallySetDistributionCenter(businessTypeValue: string): void {
        if ([BUSINESS_TYPE.FB, BUSINESS_TYPE.HYBRID].includes(businessTypeValue) && this.isRadioButtonFieldEmpty('isDistributionCenter')) {
            this.setIsDistributionCenterDefaultValue();
        }
    }

    private listenToRegionChanges(): void {
        this.addEditForm.controls['region'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateValueAndValidityForMandatoryByBusinessTypeFields();
            this.conditionallyGetSecurityZonesAndPreselect();
            this.conditionallyGetSchengenOptionsAndPreselect();
            this.conditionallyGetTaxationTypesAndPreselect();
            this.conditionallyGetShopGradeAndPreselect();
            this.conditionallyGetSalesTypesAndPreselect();
            this.conditionallyGetLocationBrandAndPreselect();
        });
    }

    conditionallyGetSchengenOptionsAndPreselect(): void {
        const regionCtrl: FormControl = this.addEditForm.get('region') as FormControl;
        const regionValue: IRegion = regionCtrl?.value;

        const schengenFormControl: FormControl = this.addEditForm.get('schengen') as FormControl;
        const schengenValue: ILookup = schengenFormControl?.value;


        if (!!regionValue && !schengenValue && this.locationManagementVisibilityService.isSchengenVisible(this.requestData, this.locationFormService.isFormInFinalStatus(this.requestData), this.addEditForm)) {
            this.locationManagementFormDataService.loadSchengenOptions(this.addEditForm, '', true);
        }
    }

    conditionallyGetTaxationTypesAndPreselect(): void {
        const taxationTypeCtrl: FormControl = this.addEditForm.get('taxationType') as FormControl;
        const taxationTypeValue: IRegion = taxationTypeCtrl?.value;
        const taxationTypeField: LocationAddEditFormField = this.fields.find(f => f.field === 'taxationType');

        const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
        const businessTypeValue: string = businessTypeCtrl?.value;
        const preselect: boolean = businessTypeValue === BUSINESS_TYPE.FB;

        if (!this.parentFieldIsEmpty(taxationTypeField) && !taxationTypeValue ) {
            this.locationManagementFormDataService.loadTaxationTypes(this.addEditForm, '', preselect);
        }
    }

    conditionallyGetHybridTypesAndPreselect(): void {
        const hybridFlagCtrl: FormControl = this.addEditForm.get('hybridFlag') as FormControl;
        if (this.locationManagementApplicabilityService.isHybridTypeApplicable(this.requestData, this.addEditForm)) {
            this.locationManagementFormDataService.loadHybridTypes(hybridFlagCtrl?.value, '');
        }
    }

    conditionallyGetBusinessTypeLevel2(): void {
        const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
        const businessTypeLvl2Ctrl: FormControl = this.addEditForm.get('businessTypeLvl2') as FormControl;
        const businessTypeLvl2Value: string = businessTypeLvl2Ctrl?.value;
        const businessTypeLvl2Field: LocationAddEditFormField = this.fields.find(f => f.field === 'businessTypeLvl2');
        if (!this.parentFieldIsEmpty(businessTypeLvl2Field) && !businessTypeLvl2Value) {
            this.locationManagementFormDataService.loadBusinessTypesLevel2(businessTypeCtrl?.value, '');
        }
    }

    conditionallyGetSecurityZonesAndPreselect(): void {
        const regionCtrl: FormControl = this.addEditForm.get('region') as FormControl;
        const regionValue: IRegion = regionCtrl?.value;
        const securityZoneField: LocationAddEditFormField = this.fields.find(f => f.field === 'securityZone');
        const securityZoneFormControl: FormControl = this.addEditForm.get('securityZone') as FormControl;
        const securityZoneValue: ILookup = securityZoneFormControl?.value;
        const loadSecurityZones = !this.parentFieldIsEmpty(securityZoneField) && !securityZoneValue;
        const preselect = !!regionValue && regionValue.code !== 'RE3' && this.locationManagementVisibilityService.isSecurityZoneVisible(this.requestData);
        if (loadSecurityZones) {
            this.locationManagementFormDataService.loadSecurityZones(this.addEditForm, '', preselect);
        }
    }

    conditionallyGetSalesTypesAndPreselect(): void {
        const locationTypeCtrl: FormControl = this.addEditForm.get('locationType') as FormControl;

        const salesTypeField: LocationAddEditFormField = this.fields.find(f => f.field === 'salesType');
        const salesTypeCtrl: FormControl = this.addEditForm.get('salesType') as FormControl;

        if (!this.parentFieldIsEmpty(salesTypeField) && !salesTypeCtrl?.value && locationTypeCtrl?.value === LOCATION_TYPES.ADMIN_NO_CONCEPT) {
            this.locationManagementFormDataService.loadSalesTypes(this.addEditForm, '', true);
        }
    }

    conditionallyGetOperationsAndPreselect(): void {
        const operationCtrl: FormControl = this.addEditForm.get('operation') as FormControl;
        const operationField: LocationAddEditFormField = this.fields.find(f => f.field === 'operation');
        const operationParams: IOperationParams = {
            countryId: this.requestData?.country?.id,
            query: ''
        };
        if (!this.parentFieldIsEmpty(operationField) && !operationCtrl?.value) {
            this.locationManagementFormDataService.loadOperations(operationParams);
        }
    }

    conditionallyGetTerminalsAndPreselect(): void {
        const terminalCtrl: FormControl = this.addEditForm.get('terminal') as FormControl;
        const terminalField: LocationAddEditFormField = this.fields.find(f => f.field === 'terminal');
        if (!this.parentFieldIsEmpty(terminalField) && !terminalCtrl?.value) {
            this.locationManagementFormDataService.loadTerminalsByAirport(this.requestData);
        }
    }

    conditionallyGetTransitLocationAndPreselect(): void {
        const operationCtrl: FormControl = this.addEditForm.get('operation') as FormControl;
        const transitLocationCtrl: FormControl = this.addEditForm.get('airport') as FormControl;
        const transitLocationField: LocationAddEditFormField = this.fields.find(f => f.field === 'airport');
        const transitLocationParams: ITransitLocationParams = {
            countryId: this.requestData?.country?.id,
            operationId: operationCtrl?.value?.id,
            query: ''
        };
        if (!this.parentFieldIsEmpty(transitLocationField) && !transitLocationCtrl?.value) {
            this.locationManagementFormDataService.loadAirportsByCountryAndOperation(transitLocationParams);
        }
    }

    private listenToOperationChanges(): void {
        this.addEditForm.controls['operation'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.conditionallyGetTransitLocationAndPreselect();
        });
    }

    conditionallyGetCitiesAndPreselect(): void {
        const cityCtrl: FormControl = this.addEditForm.get('city') as FormControl;
        const cityField: LocationAddEditFormField = this.fields.find(f => f.field === 'city');
        if (!this.parentFieldIsEmpty(cityField) && !cityCtrl?.value) {
            const cityParams: ICityParams = {
                countryId: this.requestData?.country?.id,
                ...(this.requestData.id ? { locationId: this.requestData.id } : {})
            };
            this.locationManagementFormDataService.loadCitiesByCountry(cityParams);
        }
    }

    conditionallyGetLocationBrandAndPreselect(): void {
        const locationBrandField: LocationAddEditFormField = this.fields.find(f => f.field === 'locationBrand');
        const locationBrandCtrl: FormControl = this.addEditForm.get('locationBrand') as FormControl;

        if (!this.parentFieldIsEmpty(locationBrandField) && !locationBrandCtrl?.value) {
            this.locationManagementFormDataService.loadLocationBrands(this.requestData, '');
        }
    }

    updateValueAndValidityForMandatoryByBusinessTypeFields(): void {
        const mandatoryByBusinessTypeFields = this.fields.filter(f => f.mandatoryByBusinessType);

        setTimeout(() => {
            this.locationFormService.mandatoryByBusinessTypeControls.forEach(ctrl => {
                ctrl.setNewLocationDetails(this.requestData);
            });
            mandatoryByBusinessTypeFields.forEach(f => {
                this.addEditForm.get(f.formControlName).updateValueAndValidity();
            });
        });

    }

    private listenToBackOfficeChanges(): void {
        this.addEditForm.controls['backOffice'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateGlobalShopCode();
        });
    }

    private listenToGroupChanges(): void {
        this.addEditForm.controls['group'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if(resp != null) {
                this.setGlobalShopCodeRequiredFields(resp);
            }

            const formControlNames: string[] = ['branch','backOffice'];
            const formControls = formControlNames.map(ctrlName => this.addEditForm.get(ctrlName));
            formControls.forEach(ctrl => ctrl.updateValueAndValidity());
        });
    }

    setGlobalShopCodeRequiredFields(resp: string) {
        if(resp === DUFRY_GROUP) {
            this.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP;
        } else {
            this.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP;
        }
    }

    private listenToLocationMisCodeChanges(): void {
        this.addEditForm.controls['locationMisCode'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const countryFormControl = this.addEditForm.get('country');
            const countryValue: IManagementCountry = countryFormControl.value;
            this.addEditForm.get('countryMisCode').setValue(resp ? countryValue?.codeAlternative : null);

            const branchFormControl = this.addEditForm.get('branch');
            const branchValue: IBranch = branchFormControl.value;
            this.addEditForm.get('branchMisCode').setValue(resp ? branchValue?.code : null);

            const backOfficeControl = this.addEditForm.get('backOffice');
            const backOfficeValue: IBackOffice = backOfficeControl.value;
            this.addEditForm.get('backofficeMisCode').setValue(resp ? backOfficeValue?.codeSmall : null);
        });
    }

    private listenToCountryChanges(): void {
        this.addEditForm.controls['country'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: IManagementCountry) => {
            if (!!resp && !!resp.id && !(this.requestData.country && this.requestData.country.id === resp.id)) {
                this.requestData.country = resp;
                this.locationManagementFormDataService.loadFieldsByCountry(this.requestData);
                this.enableOrDisableChildFields('country');
                this.mapCountryToContactPhoneNumber();
                this.conditionallyGetOperationsAndPreselect();
                this.conditionallyGetCitiesAndPreselect();
            }
            this.setBranchEditability();
        });
    }

    private listenToBranchChanges(): void {
        this.addEditForm.controls['branch'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: IBranch) => {
            if (!!resp && !!resp.id) {
                this.requestData.branch = resp;
                this.locationManagementFormDataService.loadFieldsByBranch(this.requestData);
            }
            this.setBackOfficeEditability();
        });
    }

    listenToNameChanges(): void {
        this.addEditForm.get('globalName').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.updateNameHint();
            this.updateTitle();
            if (!this.isLocationExistent()) {
                this.copyFormValue('globalName', 'localStoreName');
            }
        });
    }

    isRadioButtonFieldEmpty(formControlName: string): boolean {
        const formControl: UntypedFormControl = this.addEditForm.get(formControlName) as FormControl;
        if (!formControl) {
            return true;
        }

        return ![true, false].includes(formControl.value);
    }

    private updateNameHint(): void {
        const nameValue = this.addEditForm.get('globalName')?.value;
        const nameSize: number = (nameValue?.length ?? 0);
        // The following commented-out code is retained for potential future use.
        // It calculates the concatenated size of global name, prefix, and suffix.
        // Uncomment and adjust when prefix/suffix logic is needed again.
        // const prefixSize: number = this.globalNamePrefix !== GLOBAL_NAME_PREFIX_DEFAULT_VALUE ? this.globalNamePrefix?.length : 0;
        // const suffixSize: number = this.globalNameSuffix !== GLOBAL_NAME_SUFFIX_DEFAULT_VALUE ? this.globalNameSuffix?.length : 0;
        // let currentConcatenationSize: number = nameSize + prefixSize + suffixSize;
        // currentConcatenationSize = this.addSpaceIfPrefixOrSuffixExist(nameSize, prefixSize, currentConcatenationSize, suffixSize);
        this.isLengthExceeded = nameSize > GLOBAL_NAME_CONCATENATION_MAX_SIZE;
        this.globalNameHint = `${nameSize}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`;

    }

    private addSpaceIfPrefixOrSuffixExist(nameSize: number, prefixSize: number, currentConcatenationSize: number, suffixSize: number): number {
        if (!nameSize) {
            return currentConcatenationSize;
        }
        if (prefixSize > 0) {
            currentConcatenationSize++;
        }
        if (suffixSize > 0) {
            currentConcatenationSize++;
        }
        return currentConcatenationSize;
    }

    mapWorkingDaysTableColumns(): void {
        const workingDaysField = this.fields.find(f => f.field === 'workingDays');
        this.workingDaysColumns = this[workingDaysField.tableCols];
        this.workingDaysDisplayedColumns = this.workingDaysColumns.map(col => col.field);
    }

    listenToLocationStatusChanges(): void {
        const locationStatusCtrl = this.addEditForm.controls['locationStatus'];
        locationStatusCtrl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            const formControlNames: string[] = ['openingDate', 'closingDate', 'reopeningDate', 'temporaryClosingDate'];
            const formControls = formControlNames.map(ctrlName => this.addEditForm.controls[ctrlName]);
            formControls.forEach(ctrl => ctrl.updateValueAndValidity());
        });
    }

    setFieldValuesToBeUppercase(): void {
        const fieldsWithUppercaseValue = this.fields.filter(f => !!f.valueMustBeUppercase);
        fieldsWithUppercaseValue.forEach(f => {
            this.setValueToBeUppercase(f);
        });
    }

    addControl(field: LocationAddEditFormField): void {
        const ctrlArray = field.formControl as UntypedFormArray;
        ctrlArray.push(this.formBuilder.control('', ctrlArray.at(0).validator));
    }

    removeControl(field: LocationAddEditFormField, index: number): void {
        const ctrlArray = field.formControl as UntypedFormArray;
        ctrlArray.removeAt(index);
    }

    hasMultipleFormControls(field: LocationAddEditFormField): boolean {
        const ctrlArray = field.formControl as UntypedFormArray;
        return !!ctrlArray.controls && ctrlArray.controls.length > 1;
    }

    hasEmptyControl(field: LocationAddEditFormField): boolean {
        const ctrlArray = field.formControl as UntypedFormArray;
        return ctrlArray.controls.some(ctrl => !this.controlHasValue(ctrl));
    }

    controlHasValue(control: AbstractControl): boolean {
        return !!control.value;
    }

    onFormChange(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };

            if (!this.requestData.shopSize.totalCommercialSpace) {
                this.requestData.shopSize.totalCommercialSpace = 0.0;
            }

            if (this.phoneNumberInput?.selectedCountry?.dialCode) {
                this.requestData.contactNumberPrefix = '+' + this.phoneNumberInput.selectedCountry.dialCode;
            }
            this.locationManagementFormDataService.setRequestData(this.requestData);
        });
    }

    hasMoreThanOneReason(): boolean {
        return this.reasonsList && this.reasonsList.length >= 1;
    }

    setReasonsList(): void {
        const reversedReasons = this.requestData?.reasonMessages?.slice()?.reverse();
        reversedReasons.forEach(reason => {
            this.reasonsList.push({
                ...reason,
                label: `${reason.createdBy} on ${moment(reason.createdDate).format('DD/MM/YYYY')}`
            });
        });
    }

    showAllReasons(): void {
        if (!this.hasMoreThanOneReason()) {
            return;
        }
        this.dialog.open(LocationManagementReasonsDialogComponent, {
            data: { reasonsList: this.reasonsList },
            width: this.reasonsDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    openLocationSizeDataDialog(): void {
        if (!this.isLocationExistent()) {
            return;
        }
        this.locationFormService.openLocationSizeDataDialog(this.dialog, this.locationId, this.locationSizeDialogWidth, this.unitOfMeasure);
    }

    openTotalOperationDialog(field: LocationAddEditFormField): void {
        const dialogParam: ITotalOperationDialog = {
            field,
            requestData: this.requestData,
            addEditForm: this.addEditForm,
            formErrors: this.formErrors,
            unitOfMeasure: this.unitOfMeasure,
            isLocationExistent: this.isLocationExistent(),
        };
        const dialogRef = this.dialog.open(LocationManagementTotalOperationDialogComponent, {
            data: dialogParam,
            width: this.inputDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
        dialogRef.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((response: ILocationDetails) => {
            if (response) {
                this.requestData = { ...this.requestData, ...response };
                this.requestData.shopSize.totalCommercialSpace = response.locationOperationalSize.totalOperationalSpace;
                const totalOperationalSpace = this.requestData?.locationOperationalSize?.totalOperationalSpace;
                const shopSizeFormGroup: FormGroup = this.addEditForm.get('shopSize') as FormGroup;
                const totalCommercialSpaceCtrl: FormControl = shopSizeFormGroup.get('totalCommercialSpace') as FormControl;
                totalCommercialSpaceCtrl.setValue(totalOperationalSpace ? Number(totalOperationalSpace).toFixed(field.numberOfDigits) : '0.0');
            }
        });
    }

    getSelectedCountry(): any {
      let defaultCountry = {
          name: 'Switzerland (Schweiz)',
          iso2: 'ch',
          dialCode: '41',
          priority: 0,
          flagClass: 'CH',
      };

      if (!this.phoneNumberInput) {
          return;
      }
          const selectedCountry = this.phoneNumberInput.allCountries.find(country => {
              return country.iso2 === this.requestData.countryISO;
          });
          this.phoneNumberInput.selectedCountry = selectedCountry ?? defaultCountry;

  }

    mapCountryToContactPhoneNumber(): void {
        const twoDigitCodesCountries: string[] = Object.keys(CountryISO).map(key => CountryISO[key].toLowerCase());
        const countryCtrl = this.addEditForm.controls['country'];
        const countryValue: ICountry = countryCtrl.value;

        if (!countryValue) {
            this.requestData.countryISO = this.defaultPhoneCountry;
            return;
        }

        if (twoDigitCodesCountries.includes(countryValue.code.toLowerCase())) {
            this.requestData.countryISO = countryValue.code.toLowerCase();
        } else {
            this.requestData.countryISO = this.defaultPhoneCountry;
        }
    }

    saveLocation(actionType: string): void {
        setTimeout(() => {
            const newDraft = 'saveNewLocationAsDraft';
            const existingDraft = 'saveExistingLocationAsDraft';
            const newPending = 'saveNewLocationAsPendingApproval';
            const existingPending = 'saveExistingLocationAsPendingApproval';
            const newSubmitted = 'saveNewLocationAsSubmitted';
            const existingSubmitted = 'saveExistingLocationAsSubmitted';
            let action: string;

            switch (actionType) {
                case LOCATION_ACTIONS.SAVE_AS_DRAFT:
                    action = this.isLocationExistent() ? existingDraft : newDraft;
                    break;
                case LOCATION_ACTIONS.SAVE_PENDING_APPROVAL:
                    action = this.isLocationExistent() ? existingPending : newPending;
                    break;
                case LOCATION_ACTIONS.SAVE_SUBMITTED:
                    action = this.isLocationExistent() ? existingSubmitted : newSubmitted;
                    break;
            }

            const methodParams: ISaveMethodParams = this.getMethodParams();

            const saveObservables: ISaveObservables = this.getSaveObservables(action, methodParams);

            forkJoin({
                saveObservable: saveObservables.saveObservable,
                ...(saveObservables.getHistoryObservable?  {historyObservable: saveObservables.getHistoryObservable}: {})
            })
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe({
                    next: (resp) => {
                        const [saveLocationDetailsResponse, getHistoryDetailsResponse] = [resp.saveObservable?.body, resp.historyObservable];
                        this.updateAfterSave(actionType, saveLocationDetailsResponse, getHistoryDetailsResponse);
                    },
                    error: (err) => {
                        this.formErrors = this.locationFormService.mapErrorMessages(err);
                        this.onError(err.error.code === 400 ? err.error.message : null);
                    }
                });
        });
    }

    private getSaveObservables(action: string, methodParams: ISaveMethodParams): ISaveObservables {
        const params = Object.values(methodParams);
        const saveLocationDetails: Observable<HttpResponse<ILocationDetails>> = this.locationManagementAddEditService[action](...params);

        const getHistoryDetails: Observable<ILocationHistory[]> = this.locationManagementAddEditService
            .getHistory({
                fieldName: 'locationStatus',
                locationId: this.locationId
            });

        return {
            saveObservable: saveLocationDetails,
            ...(this.isLocationExistent() ? {getHistoryObservable: getHistoryDetails}: null)
        };
    }

    private getMethodParams(): ISaveMethodParams {
        return {
            ...(this.isLocationExistent() ? {locationId: this.locationId}: null),
            locationDetails: this.mapFormToLocationDetails(this.addEditForm.getRawValue())
        }
    }

    openSuccessfulSaveDialog(): void {
        this.dialog
            .open(SuccessfulSaveDialogComponent, {
                width: this.saveDialogWidth,
                data: {
                    isFormValid: this.isFormValid()
                },
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .subscribe(resp => {
                if (!resp) {
                    this.navigateBack();
                }
            });
    }

    openTransitionWarningDialog(): void {
        this.dialog.open(TransitionWarningDialogComponent, {
            width: this.warningDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    checkTransitionWarning(): void {
        const locationStatus = this.helperService.getCode(this.requestData.locationStatus);
        const lastLocationStatus = this.helperService.getCode(this.requestData.lastLocationStatus);
        const showTransitionWarning = LOCATION_STATUS.OPEN === locationStatus && LOCATION_STATUS.TEMPORARY_CLOSED === lastLocationStatus;
        if (showTransitionWarning) {
            this.openTransitionWarningDialog();
        }
    }

    private updateAfterSave(actionType: string, locationDetailsResponse: ILocationTransfer, historyResponse: ILocationHistory[]): void {
        if (actionType === LOCATION_ACTIONS.SAVE_AS_DRAFT) {
            this.formErrors = this.locationFormService.getFormErrors(locationDetailsResponse.fieldsWithErrors);
            this.openSuccessfulSaveDialog();
        }
        this.onSuccess();
        if (!locationDetailsResponse.closingDate) {
            this.requestData.closingDate = null;
        }
        this.requestData = this.locationFormService.mapLocationDetailsToForm(locationDetailsResponse);
        this.locationFormService.setLatestLocationStatusFromHistory(this.requestData, historyResponse);
        const tempFields = this.getDefaultFields();
        this.setDefaultVariableInputForFields(tempFields, this.requestData);
        this.mapCountryToContactPhoneNumber();
        this.updateMisCodes();
        this.locationManagementFormDataService.loadAfterSave(this.requestData);
        this.locationId = this.requestData.id;
        this.requestStatus = this.requestData.requestStatus;
        this.updateTitle();
        this.setLastLocationStatus();
        this.updateFieldWarnings();

        this.shouldLeaveEditPage = this.locationManagementActionsService.shouldLeavePageAfterSave(this.requestData);
        if (this.shouldLeaveEditPage) {
            this.leavePageAutomatically = true;
            this.router.navigate(['/locations/overview']);
            return;
        }
        this.disableFieldsByProfile();
        this.setFieldsEditability();
        this.updateActiveStatusValue();
        this.formErrors = this.locationFormService.getFormErrors(this.requestData.fieldsWithErrors);
        this.setActionsVisibility();
        this.getUnitOfMeasure();
        this.updateValueAndValidityForMandatoryByBusinessTypeFields();
    }

    private setLastLocationStatus() {
        this.requestData.lastLocationStatus =
            typeof this.requestData.locationStatus === 'object'
                ? this.helperService.getCode(this.requestData.locationStatus)
                : this.requestData.locationStatus;
    }

    private updateMisCodes(): void {
        const misCodes = this.requestData.misCodes;
        this.addEditForm.get('locationMisCode').setValue(misCodes ? misCodes.locationMisCode : null);
        this.addEditForm.get('countryMisCode').setValue(misCodes ? misCodes.countryMisCode : null);
        this.addEditForm.get('branchMisCode').setValue(misCodes ? misCodes.branchMisCode : null);
        this.addEditForm.get('backofficeMisCode').setValue(misCodes ? misCodes.backofficeMisCode : null);
    }

    updateFieldWarnings(): void {
        const warningsMap = new Map(Object.entries(this.requestData?.fieldsWithWarnings || {}));
        this.fields?.forEach(field => {
            field.warning = null;
            if (warningsMap.has(field.field)) {
                field.warning = warningsMap.get(field.field);
            } else if (field.field === 'hfmShopCode') {
                field.warning = this.getWarningMessage();
            }
        });
    }

    private getWarningMessage(): string {
        const cfinUnknownCtrl = this.addEditForm.controls['cfinUnknown'];
        return cfinUnknownCtrl.value && this.requestData.alreadyInSubmitStatus ? CFIN_CODE_NOT_ASSIGNED : '';
    }

    updateTitle(): void {
        const globalCode = this.addEditForm.get('globalCode')?.value;
        const globalName = this.addEditForm.get('globalName')?.value;

        this.headerLabel = this.locationFormService.getTitle(
            this.isLocationExistent(),
            // this.getGlobalNameWithPrefixAndSuffix(),  (Old param retained for reference).
            globalName,
            globalCode
        );
        this.displayCopyIcon = this.headerLabel.includes(this.requestData.globalCode);
    }

    getExternalMultiBrandsById(): void {
        const multiBrandIds = this.requestData.multiBrand;
        if (!multiBrandIds?.length) {
            return;
        }
        this.locationManagementFormDataService.getExternalMultiBrandsById(multiBrandIds);
    }

    getExternalFbMultiBrandsById(): void {
        const fbMultiBrandIds = this.requestData.fbMultiBrand;
        if (!fbMultiBrandIds?.length) {
            return;
        }
        this.locationManagementFormDataService.getExternalFbMultiBrandsById(fbMultiBrandIds);
    }

    onSuccess(): void {
        const successMessage = `Location ${this.requestData.globalName} was successfully ${
            this.isLocationExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(optionalMessage?: string): void {
        const errorMessage = this.isLocationExistent()
            ? `Location ${this.requestData.globalName} was not updated!`
            : 'Location was not created!';
        this.alertService.error(optionalMessage || errorMessage, null, null);
    }

    getDefaultFields(): LocationAddEditFormField[] {
        const sections = _cloneDeep(this.locationFormService.getFormSections());
        const fields = [].concat(...sections.map(s => s.fields));
        return fields;
    }

    setDefaultVariableInputForFields(tempFields: LocationAddEditFormField[], response: ILocationDetails): void {
        this.fields
            .filter(f => !!f.variableInputType)
            .forEach(field => {
                field.inputType = tempFields.find((f: LocationAddEditFormField) => f.field === field.field)?.inputType;
                this.addEditForm.controls[field.formControlName].setValue(response[field.formControlName]);
            });
    }

    getInitialInputTypeByField(field: LocationAddEditFormField): string {
        if (field?.field === 'localShopCode') {
            return 'dropdown';
        }
        return null;
    }

    changeVariableInputField(fieldName: string, newVariableInputType: string) {
        const field = this.fields.find(f => f.field === fieldName);
        field.inputType = newVariableInputType;
    }

    openingDateFilter = (value: Moment): boolean => {
        if (!value) {
          return;
        }
            const date = value.toDate();
            resetTime(date);

            let closingDate = this.addEditForm.controls['closingDate'].value;

            if (closingDate) {
                closingDate = moment(closingDate).toDate();
                resetTime(closingDate);
                return date < closingDate;
            }

            return true;

    };

    closingDateFilter = (value: Moment): boolean => {
        if (!value) {
          return
        }
            const date = value.toDate();
            resetTime(date);

            let openingDate = this.addEditForm.controls['openingDate'].value;

            if (openingDate) {
                openingDate = moment(openingDate).toDate();
                resetTime(openingDate);
                return date > openingDate;
            }

            return true;
    };

    openActionsDialog(actionType: string): void {
        const method = `${actionType.toLowerCase()}Location`;
        this.dialog
            .open(LocationManagementActionsDialogComponent, {
                data: { actionType },
                width: this.reasonsDialogWidth
            })
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(reasonMessage => {
                if (reasonMessage) {
                    this.locationManagementAddEditService[method](this.locationId, { reasonMessage }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
                        this.leavePageAutomatically = true;
                        this.router.navigate(['/locations/overview']);
                    });
                }
            });
    }

    isLocationExistent(): boolean {
        return !!this.locationId;
    }

    isFormValid(): boolean {
        const formErrors = this.formErrors.filter(f => f.fieldName !== 'contactNumberPrefix');
        return this.addEditForm.valid && (!formErrors?.length);
    }

    isMandatoryStarDisplayed(field: LocationAddEditFormField): boolean {
        if (this.profile?.requiredFields.includes(field.field)) {
            return true;
        } else {
            return this.locationManagementMandatoryService.isFieldMandatory(field, this.requestData);
        }
    }

    isFieldTable(field: LocationAddEditFormField): boolean {
        return !!field.table;
    }

    isFieldDisabled(field: LocationAddEditFormField): boolean {
        const businessTypeLvl2Ctrl = this.addEditForm.controls['businessTypeLvl2'];
        const terminalPassengerTypeCtrl = this.addEditForm.controls['terminalPassengerType'];
        const hybridTypeCtrl = this.addEditForm.controls['hybridType'];
        const totalContractualSpaceCtrl = this.addEditForm.controls['shopSize']['controls']['totalContractualSpace'];
        const totalCommercialSpaceCtrl = this.addEditForm.controls['shopSize']['controls']['totalCommercialSpace'];

        if (field.inputType === 'label') {
            return false;
        }

        if (this.isMarkedAsDisabledInProfile(field)) {
            return true;
        }

        if (field.alwaysDisabled) {
            return true;
        }

        if (!!this.fieldHasParent(field) && this.parentFieldIsEmpty(field)) {
            return true;
        }

        switch (field.field) {
            case 'company':
                return this.hasOnlyOneCompanyAvailable();
            case 'businessTypeLvl2':
                return !this.locationManagementApplicabilityService.isBusinessTypeLevel2Applicable(this.requestData) || businessTypeLvl2Ctrl.disabled;
            case 'branch':
                return !this.locationManagementApplicabilityService.isBranchApplicable(this.requestData, this.addEditForm) || this.hasOnlyOneBranchAvailable();
            case 'hybridFlag':
                return !this.locationManagementApplicabilityService.isHybridFlagApplicable(this.requestData);
            case 'hybridType':
                return !this.locationManagementApplicabilityService.isHybridTypeApplicable(this.requestData, this.addEditForm) || hybridTypeCtrl.disabled;
            case 'backOffice':
                return !this.locationManagementApplicabilityService.isBackOfficeApplicable(this.requestData, this.addEditForm) || this.selectedBranchHasNoBackOffices() || this.hasOnlyOneBackOfficeAvailable();
            case 'terminalPassengerType':
                return this.hasOnlyOneTerminalPassengerTypeAvailable() && terminalPassengerTypeCtrl.disabled;
            case 'totalContractualSpace':
                return this.isShopSizeDisabled() && totalContractualSpaceCtrl.disabled;
            case 'totalCommercialSpace':
                this.disableTotalOperationalSpace = this.isShopSizeDisabled() && totalCommercialSpaceCtrl.disabled;
                return this.disableTotalOperationalSpace;
        }

        if (!this.locationManagementApplicabilityService.isFieldApplicable(field, this.requestData, this.isLocationExistent(), this.addEditForm)) {
            return true;
        }

        return false;
    }

    isMarkedAsDisabledInProfile(field: LocationAddEditFormField) {
        return this.profile?.disabledFields?.includes(field?.field);
    }

    hasOnlyOneCompanyAvailable(): boolean {
        return this.locationManagementFormDataService.companies.length === 1 && this.locationManagementFormDataService.companies[0].options.length === 1;
    }

    hasOnlyOneBranchAvailable(): boolean {
        return this.locationManagementFormDataService?.branches?.length === 1;
    }

    hasOnlyOneBackOfficeAvailable(): boolean {
        return this.locationManagementFormDataService?.backOffices?.length === 1;
    }

    hasOnlyOneTerminalPassengerTypeAvailable(): boolean {
        return this.locationManagementFormDataService?.terminalPassengerTypes?.length === 1;
    }

    isFieldOfInputType(fieldName: string, inputType: string): boolean {
        const field = this.fields.find(f => f.field === fieldName);
        return field.inputType === inputType;
    }

    isSubmitForApprovalDisabled(): boolean {
        return !this.isFormValid();
    }

    isApproveDisabled(): boolean {
        return !this.isFormValid();
    }

    isReasonDisplayed(): boolean {
        return [REQUEST_STATUS.RETURNED].includes(this.requestStatus);
    }

    onAutocompleteSearch(field: LocationAddEditFormField, event: any): void {

        if (field.onSearch) {
            this[field.onSearch](field, event);
        }
    }

    onAutocompleteBlur(field: LocationAddEditFormField, event, fieldValue: any, index?: any): void {

      if (fieldValue && field.hasStringOptions && !this.locationManagementFormDataService[field.options].includes(fieldValue)) {
            this.clearField(field);
        }

        if (typeof fieldValue === 'string' && !field.hasStringOptions) {
            this.clearField(field);
        }
    }

    onFieldFocus(field: LocationAddEditFormField): void {
        if (this.isFieldDisabled(field)) {
            return;
        }

        if (field.onFocus) {
            this[field.onFocus]();
        }
    }

    onLocationTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadLocationTypes(event.target.value);
    }

    onLocationStatusSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadLocationStatuses(event.target.value);
    }

    onSalesTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadSalesTypes(this.addEditForm, event.target.value, false);
    }

    onChannelSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadChannels(this.requestData, event.target.value);
    }

    onLocationBrandSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadLocationBrands(this.requestData, event.target.value);
    }

    onShopTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadShopTypes(this.requestData, event.target.value);
    }

    onHybridTypeSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        const hybridFlagCtrl: FormControl = this.addEditForm.get('hybridFlag') as FormControl;
        this.locationManagementFormDataService.loadHybridTypes(hybridFlagCtrl?.value, event.target.value);
    }

    onTaxationTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadTaxationTypes(this.addEditForm, event.target.value, false);
    }

    onShopGradeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadShopGrades(this.requestData, event.target.value);
    }

    onTerminalPassengerTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadTerminalPassengerTypes(this.requestData, event.target.value);
    }

    onSecurityZoneSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadSecurityZones(this.addEditForm, event?.target?.value, false);
    }

    onSchengenSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadSchengenOptions(this.addEditForm, event?.target?.value, false);
    }

    onSupplyChainRegionSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadSupplyChainRegions(event.target.value);
    }

    onBusinessTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadBusinessTypes(event.target.value);
    }

    onBusinessTypeLevel2Search(field: LocationAddEditFormField, event: ICustomEvent): void {
        const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
        this.locationManagementFormDataService.loadBusinessTypesLevel2(businessTypeCtrl.value, event?.target?.value);
    }

    onServiceFormatSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadServiceFormats(this.addEditForm, event?.target?.value);
    }

    onKitchenConceptSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadKitchenConcepts(this.addEditForm, event?.target?.value);
    }

    onPosTechnologySearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadPosTechnologies(event.target.value);
    }

    onPosTechTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadPosTechTypes(event.target.value);
    }

    onHudsonConceptSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadHudsonConcepts(event.target.value);
    }

    onFinancialShopTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadFinancialShopTypes(this.requestData, event.target.value);
    }

    onAvoltaBrandsSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadAvoltaBrands(event.target.value);
    }

    onErpTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadErpTypes(event.target.value);
    }

    onFbMonoBrandSearch(field: LocationAddEditFormField, event: any): void {
        const query = event.target.value;
        this.locationManagementFormDataService.loadFbMonoBrands(this.addEditForm, query);
    }

    onExternalRetailMonoBrandSearch(field: LocationAddEditFormField, event: any): void {
        const query = event.target.value;
        this.locationManagementFormDataService.loadBrands(query);
    }

    onMultibrandSearch(field: LocationAddEditFormField, event: string | ISearchEvent): void {
        const query = typeof event === 'string' ? event : (event?.term || '');
        this.locationManagementFormDataService.loadBrands(query);
    }

    onFbMultibrandSearch(field: LocationAddEditFormField, event: string | ISearchEvent): void {
        const query = typeof event === 'string' ? event : (event?.term || '');
        this.locationManagementFormDataService.loadFbMultiBrands(this.addEditForm, query);
    }

    onAvoltaFbBrandsSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadAvoltaFbBrands(this.addEditForm, event.target.value);
    }

    onAvoltaHybridBrandsSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadAvoltaHybridBrands(this.addEditForm, event.target.value);
    }

    onFEFilteringSearch(field: LocationAddEditFormField, event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const query = event.target.value;
        if (field.isGrouped) {
            this.locationManagementFormDataService.autocompleteOptions = this.locationManagementFormDataService[field.options]
                .map((group: IOptionGroup) => {
                    const mappedGroup: IOptionGroup = {
                        groupLetter: group.groupLetter,
                        options: group.options.filter(option => {
                            const value = field.labelToDisplay ? option[field.labelToDisplay] : option;
                            return value.toLowerCase().includes(query.toLowerCase());
                        })
                    };
                    return mappedGroup;
                })
                .filter((group: IOptionGroup) => !!group.options && !!group.options.length);
        } else {
            this.locationManagementFormDataService.autocompleteOptions = this.locationManagementFormDataService[field.options].filter(option =>
                option.label.toLowerCase().includes(query.toLowerCase())
            );
        }
    }

    onFieldPaste(field: LocationAddEditFormField, eventValue: any, index?: number): void {
        setTimeout(() => {
            this.onFieldChange(field, eventValue, index);
        });
    }

    shouldDisplayClose(field: LocationAddEditFormField): boolean {
        return this.fieldHasValue(field) && !this.isFieldDisabled(field);
    }

    onFieldChange(field: LocationAddEditFormField, eventValue: any, index?: number): void {
        this.setValueToBeUppercase(field);
        this.removeFormError(field);
        this.setFieldsEditability();

        if (!field.onChange) {
            return;
        }
        if (field.inputType === 'dropdown' && eventValue.value === undefined) {
            return;
        }
        this[field.onChange](eventValue.target ? eventValue.target.value : eventValue.value, index, field);
    }

    preventTypingOverMaxSize($event: KeyboardEvent, field: LocationAddEditFormField): void {
        if (!$event || !field?.maxSizeTypeLimit) {
            return;
        }
        if(field.field === 'globalName' && this.getGlobalNameWithPrefixAndSuffix().length >= field.maxSizeTypeLimit && !KEYS_ALLOWED_OVER_MAX_LIMIT.includes($event.key)) {
            $event.preventDefault();
        }
    }

    setValueToBeUppercase(field: LocationAddEditFormField): void {
        if (!field.valueMustBeUppercase) {
            return;
        }
        const oldValue: string = this.addEditForm.controls[field.formControlName]?.value;
        if (oldValue) {
            this.addEditForm.controls[field.formControlName]?.setValue(oldValue.toUpperCase());
        }
    }

    onCompanyChange(companyValue?: ICompany): void {
        this.resetField('cluster');
        this.resetField('division');
        this.removeMultipleLinesForFieldsWithParent('company');
        this.enableOrDisableChildFields('company');
        this.resetChildFields('company');
        this.setGroup(companyValue);
        this.setBusinessTypeEditability();
        this.locationManagementFormDataService.loadFieldsByCompany(companyValue);
    }

    onPhoneNumberUpdate(phoneNumber: string) {
        const contactPhoneControl = this.addEditForm.controls['contactNumber'];
        if (phoneNumber && !contactPhoneControl.value) {
            contactPhoneControl.setValue(phoneNumber);
        }
        if (phoneNumber.length > 15) {
            contactPhoneControl.setValue(phoneNumber.slice(0, 15) , { emitEvent: false });
        }
    }

    private removeMultipleLinesForFieldsWithParent(parentFieldName: string): void {
        const multipleLinesFields = this.fields.filter(f => f.inputType === 'multiple-lines' && f.parentField === parentFieldName);
        multipleLinesFields.forEach(f => {
            this.removeTextEntriesForField(f);
        });
    }

    private removeTextEntriesForField(field: LocationAddEditFormField): void {
        if (this.addEditForm.controls[field.field]['controls'].length <= 1) {
            return;
        }
        this.addEditForm.controls[field.field]['controls'].shift();
        this.addEditForm.controls[field.field]['controls'].forEach((ctrl, index) => this.removeControl(field, index));
    }

    setGroup(companyValue: ICompany): void {
        this.resetField('group');
        const groupCtrl = this.addEditForm.controls['group'];
        const locationGroup = this.requestData?.group;
        const companyGroup = companyValue.group;

        groupCtrl.setValue(this.decideGroup(companyGroup, locationGroup));
    }

    private decideGroup(companyGroup: string, locationGroup: string): string {
        return (companyGroup === locationGroup || !locationGroup) ? companyGroup: locationGroup;
    }

    isCompanyOutsideSelectedCountry(): boolean {
        const companyWhereCountryIsPresent = this.locationManagementFormDataService.countryWhereCompanyIsPresent;
        const countryCtrl = this.addEditForm.controls['country'];

        if (!countryCtrl?.value?.id || !companyWhereCountryIsPresent) {
            return false;
        }

        return countryCtrl.value.id !== companyWhereCountryIsPresent.id;
    }

    selectedBranchHasNoBackOffices(): boolean {
        const branchCtrl = this.addEditForm.controls['branch'];
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const backOffices = this.locationManagementFormDataService.backOffices;

        return !!branchCtrl && !!branchCtrl.value && !backOfficeCtrl.value && (!backOffices?.length);
    }

    countryHasNoBranches(): boolean {
        const countryCtrl = this.addEditForm.controls['country'];

        return (
            !!countryCtrl &&
            !!countryCtrl.value &&
            (!this.locationManagementFormDataService?.branches?.length)
        );
    }

    onLocationTypeChange(): void {
        this.resetChildFields('locationType');
        this.enableOrDisableChildFields('locationType');
        this.locationManagementFormDataService.loadFieldsByLocationType(this.requestData);
        if (!this.locationManagementApplicabilityService.isDistributionCenterApplicable(this.requestData)) {
            this.setIsDistributionCenterDefaultValue();
        } else {
            const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
            const businessTypeValue: string = businessTypeCtrl?.value;
            this.conditionallySetDistributionCenter(businessTypeValue);
        }
        if (this.locationManagementVisibilityService.isWarehouseTypeVisible(this.requestData)) {
            this.setWarehouseTypeDefaultValue();
        }
        this.resetWarehouseForDamagedGoods();
        this.conditionallyGetSalesTypesAndPreselect();
        this.conditionallyGetShopGradeAndPreselect();
        this.conditionallyGetLocationBrandAndPreselect();
    }

    conditionallyGetShopGradeAndPreselect(): void {
        const locationType = this.addEditForm.get('locationType')?.value;
        const salesType = this.addEditForm.get('salesType')?.value;
        const shopGrade = this.addEditForm.get('shopGrade')?.value;
        const shopGradeField = this.fields.find(f => f.field === 'shopGrade');

        const isLocationAdminWithAdminSales = locationType === LOCATION_TYPES.ADMIN_NO_CONCEPT && salesType === GENERAL_SALES_TYPES.ADMIN;
        const isWarehouseLocation = locationType === LOCATION_TYPES.WAREHOUSE;
        const isSalesTypeNotApplicable = salesType === GENERAL_SALES_TYPES.NOT_APPLICABLE;
        const shouldPreselect = isLocationAdminWithAdminSales || isWarehouseLocation || isSalesTypeNotApplicable;
        const loadShopGrades = !this.parentFieldIsEmpty(shopGradeField) && !shopGrade;

        if (loadShopGrades) {
            this.locationManagementFormDataService.loadShopGrades(this.requestData, '', shouldPreselect);
        }
    }

    resetWarehouseForDamagedGoods() {
        const isWarehouseForDamagedGoodsCtrl = this.addEditForm.controls['isWarehouseForDamagedGoods'];
        this.formErrors = this.formErrors.filter(f => f.fieldName !== 'warehouseForDamagedGoods');
        isWarehouseForDamagedGoodsCtrl.reset();
    }

    onShopTypeChange(): void {
        this.enableOrDisableChildFields('shopType');
        this.setWalkthroughValue();
    }

    setWalkthroughValue(): void {
        const walkthroughCtrl = this.addEditForm.controls['isWalkthrough'];
        if (this.locationManagementVisibilityService.isWalkthroughVisible(this.requestData)) {
            walkthroughCtrl.setValue(true);
        } else {
            walkthroughCtrl.reset();
        }
    }

    setSubcontractorDefaultValue(): void {
        const subcontractorCtrl = this.addEditForm.get('subcontractor');
        const subcontractorField = this.fields.find(f => f.field === 'subcontractor');
        subcontractorCtrl.setValue(subcontractorField?.defaultValue);
    }

    setIs24HoursDefaultValue(): void {
        const is24HoursCtrl = this.addEditForm.controls['is24Hours'];
        const is24HoursField = this.fields.find(f => f.field === 'is24Hours');
        is24HoursCtrl.setValue(is24HoursField?.defaultValue);
    }

    setSapSiteGroupingRequiredDefaultValue(): void {
        const sapSiteGroupingRequiredCtrl = this.addEditForm.controls['sapSiteGroupingRequired'];
        const sapSiteGroupingRequiredField = this.fields.find(f => f.field === 'sapSiteGroupingRequired');
        sapSiteGroupingRequiredCtrl.setValue(sapSiteGroupingRequiredField?.defaultValue);

    }

    setIsDistributionCenterDefaultValue(): void {
        const isDistributionCenterCtrl = this.addEditForm.controls['isDistributionCenter'];
        const isDistributionCenterField = this.fields.find(f => f.field === 'isDistributionCenter');
        isDistributionCenterCtrl.setValue(isDistributionCenterField?.defaultValue);
    }

    setWarehouseTypeDefaultValue(): void {
        const warehouseTypeCtrl = this.addEditForm.controls['warehouseType'];
        const warehouseTypeField = this.fields.find(f => f.field === 'warehouseType');
        warehouseTypeCtrl.setValue(warehouseTypeField?.defaultValue);
    }

    setFranchiseDefaultValue(): void {
        const isFranchiseCtrl = this.addEditForm.get('isFranchise');
        const isFranchiseField = this.fields.find(f => f.field === 'isFranchise');
        isFranchiseCtrl.setValue(isFranchiseField?.defaultValue);
    }

    private copyFormValue(source: string, destination: string): void {
        const sourceCtrl = this.addEditForm.controls[source];
        const destinationCtrl = this.addEditForm.controls[destination];

        if (!sourceCtrl || !destinationCtrl) {
            return;
        }
        destinationCtrl.setValue(sourceCtrl.value ?? null);
        if (sourceCtrl.value) {
            destinationCtrl.markAsTouched();
            destinationCtrl.updateValueAndValidity();
        }
    }

    onOperationSearch(field: LocationAddEditFormField, event: any): void {
        const params = {
            query: event.target.value,
            countryId: this.requestData.country.id
        };
        this.locationManagementFormDataService.loadOperations(params);
    }

    onAirportSearch(field: LocationAddEditFormField, event: any): void {
        const params: ITransitLocationParams = {
            countryId: this.requestData.country.id,
            operationId: this.requestData.operation.id,
            query: event.target.value
        };

        this.locationManagementFormDataService.loadAirportsByCountryAndOperation(params);
    }

    onStatusChangeReasonSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadStatusChangeReasons(this.requestData, event.target.value);
    }

    private updateNamePrefix(): void {
       const airportValue: IAirport = this.addEditForm.get('airport')?.value;
       if (airportValue?.iata) {
        this.globalNamePrefix = airportValue.iata;
       } else {
        this.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
       }
       this.updateNameHint();
    }

    private updateNameSuffix(): void {
        const regionValue: IRegion = this.addEditForm.get('region')?.value;
        const localShopCodeValue: string = this.addEditForm.get('localShopCode')?.value;
        const erpTypeValue: string = this.addEditForm.get('erpType')?.value;
        const sapSiteCodeValue: string = this.addEditForm.get('sapSiteCode')?.value;

        if (!regionValue) {
            this.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
            this.updateNameHint();
            return;
        }
        if (regionValue?.code === 'RE3') {
            this.globalNameSuffix = localShopCodeValue ?? GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
            this.updateNameHint();
            return;
        }
        if (erpTypeValue === 'SAP Corporate') {
            this.globalNameSuffix = sapSiteCodeValue ?? GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
            this.updateNameHint();
            return;
        }

        this.globalNameSuffix = localShopCodeValue ?? GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        this.updateNameHint();
    }

    onLocationStatusChange(): void {
        this.clearFieldIfHidden('temporaryClosingDate');
        this.clearFieldIfHidden('reopeningDate');
        this.clearFieldIfHidden('locationStatusReason');
        this.setTotalOperationalSpaceEditability();
        this.setIs24HoursEditability();
        this.checkTransitionWarning();
    }

    isLocationStatusClosed(): boolean {
        let locationStatus = this.addEditForm.controls['locationStatus'].value;
        locationStatus = locationStatus && typeof locationStatus === 'object' ? this.helperService.getCode(locationStatus) : locationStatus;
        return locationStatus === LOCATION_STATUS.CLOSED;
    }

    setTotalOperationalSpaceEditability(): void {
        const shopSizeFormGroup: FormGroup = this.addEditForm.get('shopSize') as FormGroup;
        const totalContractualSpaceCtrl: FormControl = shopSizeFormGroup.get('totalContractualSpace') as FormControl;
        const totalCommercialSpaceCtrl: FormControl = shopSizeFormGroup.get('totalCommercialSpace') as FormControl;

        if (this.isShopSizeDisabled()) {
            totalCommercialSpaceCtrl.disable();
            totalContractualSpaceCtrl.disable();
        } else {
            totalCommercialSpaceCtrl.enable();
            totalContractualSpaceCtrl.enable();
        }
    }

    setIs24HoursEditability(): void {
        const is24HoursCtrl = this.addEditForm.controls['is24Hours'];
        if (this.isLocationStatusClosed()) {
            this.setIs24HoursDefaultValue();
            is24HoursCtrl.disable();
        } else {
            is24HoursCtrl.enable();
        }
    }

    isShopSizeDisabled(): boolean {
        const isDisabled = this.isLocationStatusClosed() && !this.isLocationSupervisor;
        return isDisabled;
    }

    updateActiveStatusValue(): void {
        const reportingActiveStatusCtrl = this.addEditForm.controls['reportingActiveStatus'];
        if (reportingActiveStatusCtrl.disabled && this.requestData.reportingActiveStatus && !reportingActiveStatusCtrl.value) {
            reportingActiveStatusCtrl.setValue(this.requestData.reportingActiveStatus);
        }
    }


    clearFieldIfHidden(fieldName: string): void {
        const field = this.fields.find(f => f.field === fieldName);
        if (
            !this.locationManagementVisibilityService.isFieldVisible(
                field,
                this.requestData,
                this.locationFormService.isFormInFinalStatus(this.requestData),
                this.addEditForm
            )
        ) {            const fieldCtrl = this.addEditForm.controls[field.formControlName];
            fieldCtrl.reset();
        }
    }

    setDistributionCenterEditability(): void {
        const isDistributionCenterCtrl = this.addEditForm.controls['isDistributionCenter'];
        const isDisitributionCenterField = this.fields.find(f => f.field === 'isDistributionCenter');

        if (this.isMarkedAsDisabledInProfile(isDisitributionCenterField)) {
            isDistributionCenterCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isDistributionCenterApplicable(this.requestData)) {
            isDistributionCenterCtrl.enable();
        } else {
            this.setIsDistributionCenterDefaultValue();
            isDistributionCenterCtrl.disable();
        }
    }

    clearLocationBrandFields(): void {
        const locationBrandRelatedFields = ['avoltaBrand', 'avoltaFbBrand', 'avoltaHybridBrand', 'retailMonoBrand', 'multiBrand', 'fbMultiBrand'];
        locationBrandRelatedFields.forEach(f => {
            this.clearFieldIfHidden(f);
        });
    }

    updateGlobalShopCode(): void {
        if (!this.globalShopCodeRequiredFields?.length) {
            return;
        }

        const allRequiredFieldsComplete: boolean = this.globalShopCodeRequiredFields.every(field => !!this.addEditForm.get(field)?.value?.id);

        if (allRequiredFieldsComplete) {
            const params: IGlobalShopCodeParams = this.getGlobalShopCodeParams();
            this.locationManagementFormDataService.loadNewGlobalShopCode(params);
        } else {
            this.resetField('globalCode');
            this.resetField('globalCodeSmall');
            this.resetField('locationMisCode');
            this.resetField('countryMisCode');
            this.resetField('branchMisCode');
            this.resetField('backofficeMisCode');
            this.updateTitle();
        }
    }

    private getGlobalShopCodeParams(): IGlobalShopCodeParams {
        const companyCtrl = this.addEditForm.controls['company'];
        const branchCtrl = this.addEditForm.controls['branch'];
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const countryCtrl = this.addEditForm.controls['country'];

        let params: IGlobalShopCodeParams = {
            companyId: companyCtrl.value.id,
            countryId: countryCtrl.value.id
        };

        if (branchCtrl?.value?.id) {
            params.branchId = branchCtrl.value.id;
        }
        if (backOfficeCtrl?.value?.id) {
            params.backOfficeId = backOfficeCtrl.value.id;
        }
        if (this.isLocationExistent()) {
            params.locationId = this.locationId;
        }

        return params;
    }

    private setHudsonConceptEditability(): void {
        const hudsonConceptCtrl = this.addEditForm.controls['hudsonConcept'];
        const hudsonConceptField = this.fields.find(f => f.field === 'hudsonConcept');

        if (this.isMarkedAsDisabledInProfile(hudsonConceptField)) {
            hudsonConceptCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isHudsonConceptApplicable(this.requestData)) {
            hudsonConceptCtrl.enable();
        } else {
            hudsonConceptCtrl.disable();
        }
    }

    setServiceFormatEditability(): void {
        const serviceFormatCtrl = this.addEditForm.controls['serviceFormat'];
        const serviceFormatField = this.fields.find(f => f.field === 'serviceFormat');

        if (this.isMarkedAsDisabledInProfile(serviceFormatField)) {
            serviceFormatCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isServiceFormatApplicable(this.requestData)) {
            serviceFormatCtrl.enable();
        } else {
            serviceFormatCtrl.disable();
        }
    }

    setKitchenConceptEditability(): void {
        const kitchenConceptCtrl = this.addEditForm.controls['kitchenConcept'];
        const kitchenConceptField = this.fields.find(f => f.field === 'kitchenConcept');

        if (this.isMarkedAsDisabledInProfile(kitchenConceptField)) {
            kitchenConceptCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isKitchenConceptApplicable(this.requestData)) {
            kitchenConceptCtrl.enable();
        } else {
            kitchenConceptCtrl.disable();
        }
    }

    setLocationBrandEditability(): void {
        const locationBrandCtrl = this.addEditForm.controls['locationBrand'];
        const locationBrandField = this.fields.find(f => f.field === 'locationBrand');

        if (this.isMarkedAsDisabledInProfile(locationBrandField)) {
            locationBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isLocationBrandApplicable(this.requestData)) {
            locationBrandCtrl.enable();
        } else {
            locationBrandCtrl.reset();
            locationBrandCtrl.disable();
        }
    }

    setAvoltaBrandEditability(): void {
        const avoltaBrandCtrl = this.addEditForm.controls['avoltaBrand'];
        const avoltaBrandField = this.fields.find(f => f.field === 'avoltaBrand');

        if (this.isMarkedAsDisabledInProfile(avoltaBrandField)) {
            avoltaBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isAvoltaBrandApplicable(this.requestData)) {
            avoltaBrandCtrl.enable();
        } else {
            avoltaBrandCtrl.disable();
        }
    }

    private setHybridFieldsEditability(isReset?: boolean): void {
        const hybridFlagCtrl = this.addEditForm.controls['hybridFlag'];
        const hybridTypeCtrl = this.addEditForm.controls['hybridType'];
        if (!this.locationManagementApplicabilityService.isHybridFlagApplicable(this.requestData)) {
            hybridFlagCtrl.disable({ emitEvent: false });
            hybridTypeCtrl.disable({ emitEvent: false });
            return;
        } else {
            hybridFlagCtrl.enable({ emitEvent: false });
            this.conditionallyGetHybridTypesAndPreselect();
        }
        if (this.locationManagementApplicabilityService.isHybridTypeApplicable(this.requestData, this.addEditForm)) {
            if (isReset) {
                hybridTypeCtrl.reset();
            }
            hybridTypeCtrl.enable({ emitEvent: false });
        } else {
            hybridTypeCtrl.reset();
            hybridTypeCtrl.disable({ emitEvent: false });
        }
    }

    setAvoltaFbBrandEditability(): void {
        const avoltaFbBrandCtrl = this.addEditForm.controls['avoltaFbBrand'];
        const avoltaFbBrandField = this.fields.find(f => f.field === 'avoltaFbBrand');

        if (this.isMarkedAsDisabledInProfile(avoltaFbBrandField)) {
            avoltaFbBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isAvoltaFbBrandApplicable(this.requestData)) {
            avoltaFbBrandCtrl.enable();
        } else {
            avoltaFbBrandCtrl.disable();
        }
    }

    setAvoltaHybridBrandEditability(): void {
        const avoltaHybridBrandCtrl = this.addEditForm.controls['avoltaHybridBrand'];
        const avoltaHybridBrandField = this.fields.find(f => f.field === 'avoltaHybridBrand');

        if (this.isMarkedAsDisabledInProfile(avoltaHybridBrandField)) {
            avoltaHybridBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isAvoltaHybridBrandApplicable(this.requestData)) {
            avoltaHybridBrandCtrl.enable();
        } else {
            avoltaHybridBrandCtrl.disable();
        }
    }

    setRetailMonoBrandEditability(): void {
        const retailMonoBrandCtrl = this.addEditForm.controls['retailMonoBrand'];
        const retailMonoBrandField = this.fields.find(f => f.field === 'retailMonoBrand');

        if (this.isMarkedAsDisabledInProfile(retailMonoBrandField)) {
            retailMonoBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isRetailMonoBrandApplicable(this.requestData)) {
            retailMonoBrandCtrl.enable();
        } else {
            retailMonoBrandCtrl.disable();
        }
    }

    setFbMonoBrandEditability(): void {
        const fbMonoBrandCtrl = this.addEditForm.controls['fbMonoBrand'];
        const fbMonoBrandField = this.fields.find(f => f.field === 'fbMonoBrand');

        if (this.isMarkedAsDisabledInProfile(fbMonoBrandField)) {
            fbMonoBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isFbMonoBrandApplicable(this.requestData)) {
            fbMonoBrandCtrl.enable();
        } else {
            fbMonoBrandCtrl.disable();
        }
    }

    setContractEndDateEditability(): void {
        const contractEndDateCtrl = this.addEditForm.controls['contractEndDate'];
        const contractEndDateField = this.fields.find(f => f.field === 'contractEndDate');

        if (this.isMarkedAsDisabledInProfile(contractEndDateField)) {
            contractEndDateCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isContractEndDateApplicable(this.requestData)) {
            contractEndDateCtrl.enable();
        } else {
            contractEndDateCtrl.disable();
        }

    }

    private setFranchiseEditability(): void {
        const isFranchiseCtrl = this.addEditForm.controls['isFranchise'];
        const isFranchiseField = this.fields.find(f => f.field === 'isFranchise');

        if (this.isMarkedAsDisabledInProfile(isFranchiseField)) {
            isFranchiseCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isFranchiseApplicable(this.requestData)) {
            isFranchiseCtrl.enable();
        } else {
            isFranchiseCtrl.disable();
            this.setFranchiseDefaultValue();
        }
    }

    private setLocalStoreCodeFBEditability(): void {
        const localStoreCodeFBCtrl = this.addEditForm.controls['localStoreCodeFB'];
        const localStoreCodeFBField = this.fields.find(f => f.field === 'localStoreCodeFB');

        if (this.isMarkedAsDisabledInProfile(localStoreCodeFBField)) {
            localStoreCodeFBCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isLocalStoreCodeFBApplicable(this.requestData)) {
            localStoreCodeFBCtrl.enable();
        } else {
            localStoreCodeFBCtrl.disable();
        }
    }

    private setAirportEditability(): void {
        const airportCtrl = this.addEditForm.controls['airport'];
        const airportField = this.fields.find(f => f.field === 'airport');

        if (this.isMarkedAsDisabledInProfile(airportField)) {
            airportCtrl.disable({emitEvent: false});
            return;
        }

        if (!this.parentFieldIsEmpty(airportField)) {
            airportCtrl.enable({emitEvent: false});
        } else {
            airportCtrl.reset();
            airportCtrl.disable({emitEvent: false});
        }
    }

    private setBusinessTypeLevel2Editability(): void {
        const businessTypeLvl2Ctrl = this.addEditForm.controls['businessTypeLvl2'];
        const businessTypeLvl2Field = this.fields.find(f => f.field === 'businessTypeLvl2');
        if (!this.locationManagementApplicabilityService.isBusinessTypeLevel2Applicable(this.requestData)) {
            businessTypeLvl2Ctrl.disable({ emitEvent: false });
            return;
        }
        if (!this.parentFieldIsEmpty(businessTypeLvl2Field)) {
            businessTypeLvl2Ctrl.enable({ emitEvent: false });
        } else {
            businessTypeLvl2Ctrl.reset();
            businessTypeLvl2Ctrl.disable({ emitEvent: false });
        }
    }

    private setTerminalEditability(): void {
        const terminalCtrl = this.addEditForm.controls['terminal'];
        const terminalField = this.fields.find(f => f.field === 'terminal');

        if (this.isMarkedAsDisabledInProfile(terminalField)) {
            terminalCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isTerminalApplicable(this.requestData)) {
            terminalCtrl.enable();
        } else {
            terminalCtrl.reset();
            terminalCtrl.disable();
        }
    }

    setSecurityZoneEditability(): void {
        const securityZoneCtrl = this.addEditForm.controls['securityZone'];
        const securityZoneField = this.fields.find(f => f.field === 'securityZone');

        if (this.isMarkedAsDisabledInProfile(securityZoneField)) {
            securityZoneCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isSecurityZoneApplicable(this.requestData, this.addEditForm)) {
            if(securityZoneCtrl.disabled) {
                this.conditionallyGetSecurityZonesAndPreselect();
            }
            securityZoneCtrl.enable({emitEvent: false});
        } else {
            if (this.locationManagementApplicabilityService.isSecurityZoneEditable(this.requestData)) {
                securityZoneCtrl.reset();
            }
            securityZoneCtrl.disable({emitEvent: false});
        }
    }

    private setLocationStatusEditability(): void {
        const locationStatusCtrl = this.addEditForm.controls['locationStatus'];
        const locationStatusField = this.fields.find(f => f.field === 'locationStatus');

        if (this.isMarkedAsDisabledInProfile(locationStatusField)) {
            locationStatusCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isLocationStatusApplicable(this.requestData)) {
            locationStatusCtrl.enable();
        } else {
            locationStatusCtrl.disable();
        }
    }

    private setExternalMultiBrandEditability(): void {
        const externalMultiBrandCtrl = this.addEditForm.controls['multiBrand'];
        const multiBrandField = this.fields.find(f => f.field === 'multiBrand');

        if (this.isMarkedAsDisabledInProfile(multiBrandField)) {
            externalMultiBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isMultiBrandApplicable(this.requestData)) {
            externalMultiBrandCtrl.enable();
        } else {
            externalMultiBrandCtrl.disable();
        }
    }

    private setExternalFbMultiBrandEditability(): void {
        const fbMultiBrandCtrl = this.addEditForm.controls['fbMultiBrand'];
        const fbMultiBrandField = this.fields.find(f => f.field === 'fbMultiBrand');

        if (this.isMarkedAsDisabledInProfile(fbMultiBrandField)) {
            fbMultiBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isFbMultiBrandApplicable(this.requestData)) {
            fbMultiBrandCtrl.enable();
        } else {
            fbMultiBrandCtrl.disable();
        }
    }

    setTimePickersEditability(): void {
        const workingDaysCtrl = this.addEditForm.controls['workingDays'];
        workingDaysCtrl['controls'].forEach((ctrl: UntypedFormGroup, index: number) => {
            const rowNo = index;
            this.setTimePickersEditabilityForRow(rowNo);
        });
    }

    setTimePickersEditabilityForRow(index: number): void {
        const workingDaysCtrl = this.addEditForm.controls['workingDays'];
        const is24HoursField = this.addEditForm.controls['is24Hours'].value;
        const rowCtrl = workingDaysCtrl['controls'][index];
        const openingHourCtrl = rowCtrl.controls['openingHour'];
        const closingHourCtrl = rowCtrl.controls['closingHour'];
        const isEnabledCtrl = rowCtrl.controls['open'];
        const nextDayCtrl = rowCtrl.controls['nextDay'];

        if (is24HoursField || this.isLocationStatusClosed()) {
            isEnabledCtrl.setValue(false);
            isEnabledCtrl.disable();
        } else {
            isEnabledCtrl.enable();
        }
        if (isEnabledCtrl.value) {
            openingHourCtrl.enable();
            closingHourCtrl.enable();
            openingHourCtrl.setValue(this.formatTime(openingHourCtrl.value));
            closingHourCtrl.setValue(this.formatTime(closingHourCtrl.value));
        } else {
            openingHourCtrl.disable();
            closingHourCtrl.disable();
            nextDayCtrl.setValue(false);
        }
    }

    onCheckBoxChange(index: number): void {
        this.checkOpeningHourToBeLowerThanCloseHour();
        this.setTimePickersEditabilityForRow(index);
    }

    private convertTo24(time: string): string {
        const parsed = moment(time, ['h:mm A', 'HH:mm'], true);
        return parsed.isValid() ? parsed.format('HH:mm') : time;
    }

    private formatTime(value: string): string {
        if (!value) return '';
        const parts = value.split(':');
        return parts?.length >= 2 ? `${parts[0]}:${parts[1]}` : value;
    }

    private checkOpeningHourToBeLowerThanCloseHour(): void {
        const selectedWorkingDays = this.addEditForm.get('workingDays')['controls']?.filter(control => control?.get('open')?.value === true);
        selectedWorkingDays.map((formGroup: FormGroup) => {
            let openingHour = formGroup.controls['openingHour'].value;
            let closingHour = formGroup.controls['closingHour'].value;
            openingHour = this.convertTo24(openingHour);
            closingHour = this.convertTo24(closingHour);
            const opening = new Date();
            const closing = new Date();
            const [opHour, opMinutes] = openingHour.split(':');
            const [clHour, clMinutes] = closingHour.split(':');
            opening.setHours(opHour, opMinutes, 0);
            closing.setHours(clHour, clMinutes, 0);
            const isNextDay = opening < closing;
            formGroup.controls['nextDay'].setValue(!isNextDay);
        });
    }

    private setOpeningDateEditability(): void {
        const openingDateCtrl = this.addEditForm.controls['openingDate'];
        const openingDateField = this.fields.find(f => f.field === 'openingDate');

        if (this.isMarkedAsDisabledInProfile(openingDateField)) {
            openingDateCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isOpeningDateApplicable(this.requestData)) {
            openingDateCtrl.enable();
        } else {
            openingDateCtrl.disable();
        }
    }

    private setTemporaryClosingDateEditability(): void {
        const temporaryClosingDateCtrl = this.addEditForm.controls['temporaryClosingDate'];
        const temporaryClosingDateField = this.fields.find(f => f.field === 'temporaryClosingDate');

        if (this.isMarkedAsDisabledInProfile(temporaryClosingDateField)) {
            temporaryClosingDateCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isTemporaryClosingDateApplicable(this.requestData)) {
            temporaryClosingDateCtrl.enable();
        } else {
            temporaryClosingDateCtrl.reset();
            temporaryClosingDateCtrl.disable();
        }
    }

    private setReopeningDateEditability(): void {
        const reopeningDateCtrl = this.addEditForm.controls['reopeningDate'];
        const reopeningDateField = this.fields.find(f => f.field === 'reopeningDate');

        if (this.isMarkedAsDisabledInProfile(reopeningDateField)) {
            reopeningDateCtrl.disable();
            return;
        }

        if (this.locationManagementVisibilityService.isReopeningDateVisible(this.requestData)) {
            reopeningDateCtrl.enable();
        } else {
            reopeningDateCtrl.reset();
            reopeningDateCtrl.disable();
        }
    }

    private setClosingDateEditability(): void {
        const closingDateCtrl = this.addEditForm.controls['closingDate'];
        const closingDateField = this.fields.find(f => f.field === 'closingDate');

        if (this.isMarkedAsDisabledInProfile(closingDateField)) {
            closingDateCtrl.disable();
            return;
        }
        if (this.locationManagementApplicabilityService.isClosingDateApplicable(this.requestData)) {
            closingDateCtrl.enable();
        } else {
            if (!this.requestData.closingDate) {
                closingDateCtrl.reset();
            }
            closingDateCtrl.disable();
        }
    }

    private setStatusChangeReasonEditability(): void {
        const locationStatusReasonCtrl = this.addEditForm.controls['locationStatusReason'];
        const locationStatusReasonField = this.fields.find(f => f.field === 'locationStatusReason');

        if (this.isMarkedAsDisabledInProfile(locationStatusReasonField)) {
            locationStatusReasonCtrl.disable();
            return;
        }

        if (
            this.locationManagementVisibilityService.isStatusChangeReasonVisible(
                this.requestData,
                this.locationFormService.isFormInFinalStatus(this.requestData)
            )
        ) {
            locationStatusReasonCtrl.enable();
        } else {
            locationStatusReasonCtrl.reset();
            locationStatusReasonCtrl.disable();
        }
    }

    private resetChildFields(fieldName: string): void {
        this.fields.filter(f => f.parentField === fieldName).forEach(f => this.resetField(f.field));
    }

    private resetField(fieldName: string): void {
        const field = this.fields.find(f => f.field === fieldName);
        this.helperService.resetField(field, this.addEditForm);
        this.resetChildFields(fieldName);
    }

    removeFormError(field: LocationAddEditFormField): void {
        const fieldName = field.field;
        let fieldCtrl = this.addEditForm.controls[fieldName] as FormControl;

        fieldCtrl = this.determineSubfield(fieldName, fieldCtrl, 'shopSize')

        fieldCtrl = this.determineSubfield(fieldName, fieldCtrl, 'gpsInformation');

        const isMandatory = this.locationManagementMandatoryService.isFieldMandatory(field, this.requestData);
        if (!fieldCtrl || (!fieldCtrl.value && fieldCtrl.value !== false && isMandatory)) {
            return;
        }

        const remainingErrors = this.formErrors.filter(err => err.fieldName !== fieldName);
        this.formErrors = remainingErrors;
    }

    parentFieldIsEmpty(field: LocationAddEditFormField): boolean {
        const parentField = this.fields.find(f => f.field === field?.parentField);
        const parentFieldCtrl = this.addEditForm.controls[field?.parentField];

        if(!parentField) {
            return false;
        }

        if (parentField.inputType === 'radio') {
            return ![false, true].includes(parentFieldCtrl?.value);
        } else {
            return !parentFieldCtrl?.value;
        }
    }

    removeZero($event: any, addEditForm: UntypedFormGroup, field: LocationAddEditFormField, subfield?: LocationAddEditFormField): void {
        if (field?.readonly || subfield?.readonly) {
            return;
        }
        this.locationFormService.removeZero($event, addEditForm, field, subfield);
    }

    onFieldBlur(field: LocationAddEditFormField, event: any, fieldValue: any): void {
        if (event.relatedTarget && event.relatedTarget.nodeName === 'MAT-OPTION') {
            return;
        }

        if (field.inputType === 'text') {
            fieldValue = this.trimSpacesFromField(field, fieldValue);
        }

        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue);
        }

        const control: UntypedFormControl = field.formControl as FormControl;

        if (field.inputType === 'text' && event.target.value === '') {
            control.setValue(null);
        }
        if (field.inputType === 'number') {
            const value = control.value;
            const positiveValue = this.locationFormService.handleNegativeValue(value, field);
            const roundedValue = this.locationFormService.handleNumberOfDigits(positiveValue, field);
            control.setValue(roundedValue);
        }
    }

    trimSpacesFromField(field: LocationAddEditFormField, fieldValue: string) {
        let formValue: string;
        let formControl;
        if (field.fieldContainer) {
            const containerCtrl = this.addEditForm.get(field.fieldContainer);
            formControl = containerCtrl.get(field.formControlName) as FormControl;
            formValue = formControl.value;
        } else {
            formControl = this.addEditForm.get(field.formControlName) as FormControl;
            formValue = formControl.value;
        }
        const trimmedFieldValue = (formValue || '').trim();
        formControl.setValue(trimmedFieldValue);
        return trimmedFieldValue;
    }

    trimLocalName(): void {
        const localNameValue = this.addEditForm.controls['localStoreName'].value;
        this.addEditForm.controls['localStoreName'].setValue((localNameValue ?? '').trim());
    }

    private disableAllChildFields(): void {
        const childFields = this.fields.filter(f => f.parentField && !f.alwaysDisabled);
        childFields.forEach(childField => {
            if (this.parentFieldIsEmpty(childField)) {
                this.addEditForm.controls[childField.formControlName].disable();
            }
        });
    }

    enableOrDisableChildFields(parentFieldName: string): void {
        const childFields = this.fields.filter(f => f.parentField === parentFieldName);
        if (!childFields.length) {
            return;
        }
        childFields.forEach(childField => {
            if (
                this.isFieldDisabled(childField) ||
                !this.locationManagementVisibilityService.isFieldVisible(
                    childField,
                    this.requestData,
                    this.locationFormService.isFormInFinalStatus(this.requestData),
                    this.addEditForm
                )
            ) {
                if (!['isDistributionCenter', 'isFranchise', 'sapSiteGroupingRequired', 'hybridFlag'].includes(childField.field)) {
                    this.addEditForm.controls[childField.formControlName].reset();
                    this.clearFieldOptions(childField);
                }
                this.addEditForm.controls[childField.formControlName].disable({ emitEvent: false });
            } else {
                this.addEditForm.controls[childField.formControlName].enable({ emitEvent: false });
            }
            this.enableOrDisableChildFields(childField.field);
        });
    }

    private disableFieldsByProfile(): void {
        this.fields
            .filter(f => this.profile?.disabledFields?.includes(f.field))
            .forEach(f => this.addEditForm.controls[f.field].disable({emitEvent: false}));

        this.fields
            .filter(f => !!f.subFields)
            .forEach(f => {
                this.addEditForm.controls[f.field].enable();
                f.subFields.forEach(subfield => {
                    if (this.profile?.disabledFields?.includes(subfield.field) || subfield.alwaysDisabled) {
                        const parentControl: UntypedFormArray = this.addEditForm.controls[f.field] as UntypedFormArray;
                        parentControl.controls[subfield.field].disable();
                    }
                });
            });
    }

    findProfileByRoleAndStatus(): void {
        const mostPermissiveRole = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
        const requestStatus = this.requestData.requestStatus || REQUEST_STATUS.NEW;

        this.profile = LOCATION_PROFILES.find(
            profile => profile.roles.includes(mostPermissiveRole.value) && profile.locationStatuses.includes(requestStatus)
        );
    }

    fieldHasValue(field: LocationAddEditFormField): boolean {
        return (
            field.formControl?.value &&
            ((typeof field.formControl.value === 'string' && field.hasStringOptions) || field.formControl.value.id)
        );
    }

    private fieldHasParent(field: LocationAddEditFormField): boolean {
        return !!field.parentField;
    }

    private determineSubfield(fieldName: string, fieldCtrl: FormControl, mainFieldName: string): FormControl {
        const mainField: LocationAddEditFormField = this.fields.find(f => f.field === mainFieldName);
        const mainFieldSubFields: string[] = mainField?.subFields?.map(subfield => subfield.field);

        if (mainFieldSubFields?.includes(fieldName)) {
            const formGroup: UntypedFormGroup = this.addEditForm.get(mainFieldName) as FormGroup;
            fieldCtrl = formGroup.get(fieldName) as FormControl;
        }
        return fieldCtrl;
    }

    selectDeselectAll(field: LocationAddEditFormField, event: MatCheckboxChange): void {
        this.addEditForm.controls[field.field].reset();

        switch (field.field) {
            case 'categories':
                this.selectDeselectAllCategories(field, event);
                break;

            case 'multiBrand':
                this.selectDeselectAllMultibrands(field, event);
                break;

            case 'fbMultiBrand':
            this.selectDeselectAllFbMultibrands(field, event);
                break;
        }

        if (event.checked) {
            this.removeFormError(field);
        }
    }

    selectDeselectAllCategories(field: LocationAddEditFormField, event: MatCheckboxChange) {
        if (event.checked) {
            this.addEditForm.controls[field.field].setValue(this.locationManagementFormDataService[field.options]);
        }
    }

    selectDeselectAllMultibrands(field: LocationAddEditFormField, event: MatCheckboxChange) {
        if (event.checked) {
            this.locationManagementFormDataService.loadAllBrands();
        }
    }

    selectDeselectAllFbMultibrands(field: LocationAddEditFormField, event: MatCheckboxChange) {
        if (event.checked) {
            this.locationManagementFormDataService.loadAllFbBrands();
        }
    }

    allOptionsAreSelected(field: LocationAddEditFormField): boolean {
        switch (field.field) {
            case 'categories':
                return this.allCategoriesAreSelected(field);

            case 'multiBrand':
                return this.allMultibrandsAreSelected(field);

            case 'fbMultiBrand':
                return this.allFbMultiBrandsAreSelected(field);
        }
    }

    allCategoriesAreSelected(field: LocationAddEditFormField): boolean {
        if (!this.locationManagementFormDataService[field.options] || !this.requestData[field.field]) {
            return false;
        }
        const selectedItemsIds = this.requestData[field.field].map(item => item.id);
        return this.locationManagementFormDataService[field.options].every(item => selectedItemsIds.includes(item.id));
    }

    allFbMultiBrandsAreSelected(field: LocationAddEditFormField): boolean {
        if (!this.locationManagementFormDataService[field.options] || !this.requestData[field.field]) {
            return false;
        }

        const fbMultiBrandCtrl = this.addEditForm.controls['fbMultiBrand'];
        const numberOfSelectedItems = fbMultiBrandCtrl.value.length;
        if (!this.numberOfTotalFbBrands) {
            return false;
        }
        return numberOfSelectedItems === this.numberOfTotalFbBrands;
    }

    allMultibrandsAreSelected(field: LocationAddEditFormField): boolean {
        if (!this.locationManagementFormDataService[field.options] || !this.requestData[field.field]) {
            return false;
        }

        const multiBrandCtrl = this.addEditForm.controls['multiBrand'];
        const numberOfSelectedItems = multiBrandCtrl.value.length;
        if (!this.numberOfTotalBrands) {
            return false;
        }
        return numberOfSelectedItems === this.numberOfTotalBrands;
    }

    isOptionSelected(field: LocationAddEditFormField, item: any): boolean {
        if (!this.requestData[field.field]) {
            return false;
        }

        switch (field.field) {
            case 'categories':
                return this.isCategorySelected(field, item);

            case 'multiBrand':
                return this.isMultibrandSelected(field, item);

            case 'fbMultiBrand':
                return this.isFbMultiBrandSelected(field, item);
        }
    }

    isFbMultiBrandSelected(field: LocationAddEditFormField, item: any): boolean {
        return this.allFbMultiBrandsAreSelected(field) || !!this.requestData[field.field].includes(item.id);
    }

    isCategorySelected(field: LocationAddEditFormField, item: any): boolean {
        return !!this.requestData[field.field].find(category => category.code === item.code);
    }

    isMultibrandSelected(field: LocationAddEditFormField, item: any): boolean {
        return this.allMultibrandsAreSelected(field) || !!this.requestData[field.field].includes(item.id);
    }

    isDropdownCloseButtonDisplayed(field: LocationAddEditFormField): boolean {
        const hasValue = this.helperService.fieldHasValue(field, this.addEditForm);
        const isDisabled = this.isFieldDisabled(field);
        if (field.field === 'locationStatus') {
            return hasValue && !isDisabled && !this.requestData.alreadyInSubmitStatus;
        }
        return hasValue && !isDisabled;
    }

    shouldOptionBeOnTwoRows(field: LocationAddEditFormField): boolean {
        const twoRowsOptionFields: string[] = ['channel', 'terminalPassengerType', 'shopType', 'shopGrade', 'locationStatus'];
        return twoRowsOptionFields.includes(field.field);
    }

    clearField(field: LocationAddEditFormField, event?: any): void {
        if (event && event.target.value === '') {
            return;
        }
        this.helperService.resetField(field, this.addEditForm);
        delete this.requestData[field.field];
        this.clearFieldOptions(field);
        this.setFieldsEditability();
        this.enableOrDisableChildFields(field.field);
    }

    private clearFieldOptions(field: LocationAddEditFormField) {
        if (field.hasBEFiltering) {
            this.locationManagementFormDataService[field.options] = null;
        }
    }

    getToolTipDepend(field: LocationAddEditFormField): string {
        if (this.isMarkedAsDisabledInProfile(field)) {
            return `${field.label} is not editable for your current role and request.`;
        }

        if (this.fieldHasParent(field) && this.parentFieldIsEmpty(field)) {
            const parentFieldName = field.parentField;
            const parentField = this.fields.find(f => f.field === parentFieldName);

            return `First you will need to choose a ${parentField.label}.`;
        }

        if (!this.locationManagementApplicabilityService.isFieldApplicable(field, this.requestData, this.isLocationExistent(), this.addEditForm)) {
            return 'This field is not applicable.';
        }

        if (this.isShopSizeDisabled() && field && (field.field === 'totalContractualSpace' || field.field === 'totalCommercialSpace')) {
            return 'The value change for this field is disabled. You can contact a Supervisor for any changes needed.';
        }

        return null;
    }

    isSwitchVisible(field: LocationAddEditFormField): boolean {
        if (field.field === 'localShopCode') {
            const localShopCodes = this.locationManagementFormDataService.localShopCodes;
            return this.isFieldOfInputType('localShopCode', 'dropdown') || !!localShopCodes.length;
        }
        return !!field.variableInputType;
    }

    getVariableInputTooltip(actionType: string, field: LocationAddEditFormField): string {
        let action;
        switch (actionType) {
            case 'Select':
                action = 'Select an Existing';
                break;
            case 'Add':
                action = 'Add a New';
                break;
        }
        return `Switch to ${action} ${field.label}`;
    }

    isHistoryVisible(): boolean {
        return (
            this.isLocationExistent() &&
            this.locationManagementHistoryDialogService.hasHistoryAuthority() &&
            this.locationFormService.isFormInFinalStatus(this.requestData)
        );
    }

    historyClass(field: LocationAddEditFormField): string {
        return this.locationManagementHistoryDialogService.historyClass(field);
    }

    private triggerSnackbar(): void {
        if (this.isFormValid()) {
            return;
        }
        this.helperService.triggerSnackBar(VALIDATION_ERRORS_MESSAGE, 10, 'dismissable');
    }

    listenToDataChanges(resp: ILocationDataSubject): void {
        const controls = this.addEditForm.controls;

        const setControlValue = (controlName: string, value: any) => {
            const control = controls[controlName];
            if (control) control.setValue(value);
        };

        const setControlDisabledState = (controlName: string, isDisabled: boolean) => {
            const control = controls[controlName];
            if (control) {
                isDisabled ? control.disable({ emitEvent: false }) : control.enable({ emitEvent: false });
            }
        };

        const handleSingleOption = (
            controlName: string,
            options: string[] | ILookup[],
            field: LocationAddEditFormField,
            isDisabled = true
        ) => {
            if (options.length === 1 && resp.value === '') {
                setControlValue(controlName, options[0]);
                setControlDisabledState(controlName, isDisabled);
                this.removeFormError(field);
            }
        };

        const handleResolveAndSingle = (
            controlName: string,
            fieldName: string,
            options: string[] | ILookup[],
            isDisabled = true
        ) => {
            const field = this.fields.find(f => f.field === fieldName);
            resolveOptions(controlName, field);
            handleSingleOption(controlName, options, field, isDisabled);
        };

        const resolveOptions = (controlName: string, field: any) => {
            const control = controls[controlName];
            if (control?.value && typeof control.value === 'string') {
                const option = this.locationManagementFormDataService
                    .getOptions(field)
                    .find(x => x.code === control.value || x.label === control.value);
                if (option) setControlValue(controlName, option);
            } else if (!!resp?.value && typeof resp.value !== 'string') {
                setControlValue(controlName, resp.value);
            }
        };
        switch (resp.field) {
            case 'company':
                this.handleCompanyCase(controls, setControlValue, setControlDisabledState);
                break;

            case 'country-company':
            case 'region-company':
            case 'subregion-company':
            case 'division-company':
            case 'schengen':
            case 'salesType':
                setControlValue(resp.field.replace('-company', ''), resp.value);
                break;

            case 'cluster-company':
                setControlValue('cluster', resp.value);
                this.loadCountries();
                break;

            case 'branch':
                this.handleBranchCase(resp, setControlValue, setControlDisabledState);
                break;

            case 'backOffice':
                if (!controls['backOffice']?.value) this.preselectBackOffice();
                break;

            case 'securityZone':
                handleResolveAndSingle('securityZone', 'securityZone', this.locationManagementFormDataService.securityZones, false);
                break;
                
            case 'hybridType': {
                const hybridTypeField = this.fields.find(f => f.field === 'hybridType');
                resolveOptions('hybridType', hybridTypeField);
                handleSingleOption('hybridType', this.locationManagementFormDataService.hybridTypes, hybridTypeField, true);
                break;
            }

            case 'globalCode': {
                const globalShopCodeField = this.fields.find(f => f.field === 'globalCode');
                setControlValue('globalCode', resp.value);
                this.requestData.globalCode = resp.value;
                this.removeFormError(globalShopCodeField);
                this.updateTitle();
                break;
            }

            case 'codeSmall':
                setControlValue('globalCodeSmall', resp.value);
                break;

            case 'misCode':
                setControlValue('locationMisCode', resp.value);
                break;

            case 'multiBrand':
            case 'fbMultiBrand':
                setControlValue(resp.field, [...resp.value]);
                break;

            case 'totalBrands':
                this.numberOfTotalBrands = resp.value;
                break;

            case 'totalFbBrands':
                this.numberOfTotalFbBrands = resp.value;
                break;

            case 'locationBrand':
                handleResolveAndSingle('locationBrand', 'locationBrand', this.locationManagementFormDataService.locationBrands);
                break;

            case 'shopGrade':
                handleResolveAndSingle('shopGrade', 'shopGrade', this.locationManagementFormDataService.shopGrades, false);
                break;

            case 'terminalPassengerType':
                handleResolveAndSingle('terminalPassengerType', 'terminalPassengerType', this.locationManagementFormDataService.terminalPassengerTypes, false);
                break;

            case 'businessTypeLvl2': {
                const businessTypeLvl2Field = this.fields.find(f => f.field === 'businessTypeLvl2');
                resolveOptions('businessTypeLvl2', businessTypeLvl2Field);
                handleSingleOption('businessTypeLvl2', this.locationManagementFormDataService.businessTypesLevel2, businessTypeLvl2Field, true);
                break;
            }

            case 'terminal':
                handleSingleOption('terminal', this.locationManagementFormDataService.terminals, this.fields.find(f => f.field === 'terminal'), false);
                break;

            case 'airport':
                handleSingleOption('airport', this.locationManagementFormDataService.airports, this.fields.find(f => f.field === 'airport'), false);
                break;

            case 'city':
                if (this.locationManagementFormDataService.cities.length === 1) {
                    handleSingleOption('city', this.locationManagementFormDataService.cities[0].options, this.fields.find(f => f.field === 'city'), false);
                }
                break;

            case 'operation':
                handleSingleOption('operation', this.locationManagementFormDataService.operations, this.fields.find(f => f.field === 'operation'), false);
                break;

            case 'taxationType':
                if (typeof resp.value === 'string' && !!resp.value) {
                    setControlValue('taxationType', resp.value);
                } else {
                    handleSingleOption('taxationType', this.locationManagementFormDataService.taxationTypes, this.fields.find(f => f.field === 'taxationType'), false);
                }
                break;

            case 'channel':
            case 'locationStatus':
            case 'shopType':
            case 'financialShopType':
                resolveOptions(resp.field, this.fields.find(f => f.field === resp.field));
                break;

            default:
                break;
        }
    }

    private handleCompanyCase(controls: any, setControlValue: Function, setControlDisabledState: Function) {
        if (this.hasOnlyOneCompanyAvailable()) {
            if (!controls['company'].value) {
                const company = this.locationManagementFormDataService.companies[0]?.options[0];
                setControlValue('company', company);
                this.enableOrDisableChildFields('company');
            }
            setControlDisabledState('company', true);
        }
        if (controls['company'].value) {
            this.setGroup(controls['company'].value);
            this.locationManagementFormDataService.loadFieldsByCompany(controls['company'].value);
        }
    }

    private handleBranchCase(resp: ILocationDataSubject, setControlValue: Function, setControlDisabledState: Function) {
        const branchField = this.fields.find(f => f.field === 'branch');
        if (this.hasOnlyOneBranchAvailable()) {
            setControlValue('branch', resp.value);
            setControlDisabledState('branch', true);
            this.removeFormError(branchField);
            this.locationManagementFormDataService.loadFieldsByBranch(this.requestData);
        }
        setControlDisabledState('backOffice', true);
    }

    loadCountries(): void {
        const clusterCtrl = this.addEditForm.controls['cluster'];
        if (!!clusterCtrl.value && !!clusterCtrl.value.id) {
            const reqCountry = { clusterId: clusterCtrl.value.id };
            this.locationManagementFormDataService.loadCountries(reqCountry);
        }
    }

    preselectBackOffice(): void {
        const backOffices = this.locationManagementFormDataService.backOffices;
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const backOfficeField = this.fields.find(f => f.field === 'backOffice');

        if (!!backOffices && !!backOffices.length) {
            backOfficeCtrl.enable({ emitEvent: false });

            if (this.hasOnlyOneBackOfficeAvailable()) {
                backOfficeCtrl.setValue(backOffices[0]);
                backOfficeCtrl.disable({ emitEvent: false });
                this.requestData.backOffice = backOffices[0];
                this.removeFormError(backOfficeField);
            }
        }

        if (!backOffices?.length) {
            this.requestData.backOffice = null;
            this.clearField(backOfficeField);
            backOfficeCtrl.disable();
        }
    }

    private mapFormToLocationDetails(dataForm: ILocationDetails): ILocationTransfer {
        const data: ILocationDetails = { ...dataForm};
        data.locationStatus = this.helperService.getCode(data.locationStatus);
        data.shopGrade = this.helperService.getCode(data.shopGrade);
        data.hybridType = this.helperService.getCode(data.hybridType) || '';
        data.shopType = this.helperService.getCode(data.shopType);
        data.businessTypeLvl2 = this.helperService.getCode(data.businessTypeLvl2) || '';
        data.terminalPassengerType = this.helperService.getCode(data.terminalPassengerType);
        data.locationOperationalSize = this.requestData.locationOperationalSize;
        data.locationOperationalSize.totalOperationalSpace = Number(Number(
            this.unitConversionPipe.transform(data.locationOperationalSize.totalOperationalSpace, this.unitOfMeasure, SQM_VALUE) || 0
        ).toFixed(2));
        const locationWorkingDays = dataForm?.workingDays ?? dataForm.locationWorkingDays;
        const workingDays = locationWorkingDays?.filter(day => !!day?.open);
        workingDays?.forEach(day => {
            const id = this.requestData.locationWorkingDays?.find(locationWorkingDay => locationWorkingDay?.workingDay === day.workingDay)?.id ?? null;
            if (id) {
                day.id = id;
            }
            day.openingHour = this.convertTo24(day.openingHour);
            day.closingHour = this.convertTo24(day.closingHour);
        });

        if (data.wsrl3.wsrl3Main === ';;') {
            data.wsrl3.wsrl3Main = null;
        }
        return {
            ...data,
            // The following commented-out code is retained for potential future use.
            // globalName: this.getGlobalNameWithPrefixAndSuffix(),
            localStoreName: dataForm.localStoreName?.trim(),
            reasonMessages: this.reasonsList,
            fieldsWithErrors: {},
            totalCommercialSpace: Number(Number(
                this.unitConversionPipe.transform(data.shopSize.totalCommercialSpace, this.unitOfMeasure, SQM_VALUE) || 0
            ).toFixed(2)),
            totalContractualSpace: Number(Number(
                this.unitConversionPipe.transform(data.shopSize.totalContractualSpace, this.unitOfMeasure, SQM_VALUE) || 0
            ).toFixed(2)),
            city: data.city,
            isAlreadyExistingLocalShopCode: this.isFieldOfInputType('localShopCode', 'dropdown'),
            alreadyInSubmitStatus: this.requestData.alreadyInSubmitStatus,
            completeStatus: this.requestData.completeStatus,
            localShopPosIds: data.localShopPosIds.filter(id => !!id),
            locationWorkingDays : workingDays,
            flightInfo: {
                securityZone: data.securityZone,
                concourse: data.concourse,
                gate: data.gate,
                schengen: data.schengen
            },
            serviceDetail: {
                serviceFormat: data.serviceFormat,
                kitchenConcept: data.kitchenConcept
            },
            selectedBrands: {
                locationBrand: data.locationBrand,
                avoltaBrand: data.avoltaBrand,
                avoltaFbBrand: data.avoltaFbBrand,
                avoltaHybridBrand: data.avoltaHybridBrand,
                retailMonoBrand: data.retailMonoBrand,
                fbMonoBrand: data.fbMonoBrand
            },
            posDetails: {
                posTech: data.posTech,
                posTechType: data.posTechType,
                posNo: Math.trunc(data.posNo)
            },
            contactDetails: {
                address: data.address,
                postCode: data.postCode,
                contactNumberPrefix: '+' + this.phoneNumberInput.selectedCountry.dialCode,
                contactNumber: this.phoneNumberInput.phoneNumber?.length ? this.phoneNumberInput.phoneNumber : null,
                contactEmail: data.contactEmail,
                gpsLat: data?.gpsInformation?.gpsLat,
                gpsLong: data?.gpsInformation?.gpsLong
            },
            reportingAttributes: {
                wsrl1: data.wsrl1,
                wsrl2: data.wsrl2,
                wsrl3: data.wsrl3.wsrl3Main,
                reportingActiveStatus: data.reportingActiveStatus,
                contractEndDate: data.contractEndDate,
                isFranchise: data.isFranchise
            },
        };
    }

    private getGlobalNameWithPrefixAndSuffix(): string {
        const globalNamePrefix = this.globalNamePrefix !== GLOBAL_NAME_PREFIX_DEFAULT_VALUE ? this.globalNamePrefix : null;
        const globalNameSuffix = this.globalNameSuffix != GLOBAL_NAME_SUFFIX_DEFAULT_VALUE ? this.globalNameSuffix : null;
        const globalName = this.addEditForm.get('globalName')?.value?.trim();
        return [globalNamePrefix, globalName, globalNameSuffix].join(' ').trim();
    }

    toggleWsrl3FieldsVisibility(): void {
        this.locationManagementVisibilityService.wsrl3FieldsVisible = !this.locationManagementVisibilityService.wsrl3FieldsVisible;
        const wsrl3FormGroup: UntypedFormGroup = this.addEditForm.get('wsrl3') as FormGroup;
        wsrl3FormGroup.get('wsrl3_1').updateValueAndValidity();
    }

    navigateBack(): void {
        this.locationFormService.navigateBack();
    }

    copyToClipboard(field: LocationAddEditFormField): void {
        this.hasBeenCopied = true;
        const value = this.requestData[field.field];
        this.clipboardService.copy(value);
        setTimeout(() => {
            this.hasBeenCopied = false;
        }, 1500);
    }

    ngOnDestroy(): void {
        this.forbidUnitOfMeasureChange(false);
    }
}
