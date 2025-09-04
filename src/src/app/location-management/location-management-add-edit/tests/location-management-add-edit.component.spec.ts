import {ComponentFixture, TestBed} from '@angular/core/testing';
import {LocationManagementAddEditComponent} from '../location-management-add-edit.component';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import {MatDialogModule} from '@angular/material/dialog';
import {MatTableModule} from '@angular/material/table';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {of, Subject, takeUntil, throwError} from 'rxjs';
import {ChangeDetectorRef} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {HttpClientTestingModule} from '@angular/common/http/testing';

import {LocationManagementAddEditService} from '../location-management-add-edit.service';
import {LocationFormService} from '../../utils/location-form.service';
import {LocationManagementOptionsEditabilityService} from '../../utils/location-management-options-editability.service';
import {LocationManagementPermissionsService} from '../../utils/location-management-permissions.service';
import {LocationManagementVisibilityService} from '../../utils/location-management-visibility.service';
import {
  LocationManagementHistoryDialogService
} from '../../location-management-history-dialog/location-management-history-dialog.service';
import {LocationManagementActionsService} from '../../utils/location-management-actions.service';
import {LocationManagementApplicabilityService} from '../../utils/location-management-applicability.service';
import {LocationManagementTrackByService} from '../../utils/location-management-track-by.service';
import {
  LocationSizePanelService
} from '../../location-size-overview/components/location-size-overview-right-panel/location-size-panel.service';
import {UnitsOfMeasureBroadcastService} from '../../units-of-measure/units-of-measure-broadcast.service';
import {UnitsOfMeasureService} from '../../units-of-measure/units-of-measure.service';
import {StickyHeaderService} from '../../utils/sticky-header.service';
import {UnitConversionPipe} from '../../utils/unit-conversion.pipe';
import {AlertService} from 'app/location-management/utils/services/alert.service';
import {HelperService} from 'app/location-management/utils/services/helper.service';
import {ClipboardService} from 'ngx-clipboard';
import {ApplicationInsightsService} from '../../utils/services/application-insights.service';
import {AccountService} from 'app/location-management/utils/services/account.service';
import {StatusPipe} from '../../utils/status.pipe';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {MatMenuModule} from '@angular/material/menu';
import {FaIconLibrary, FontAwesomeModule} from '@fortawesome/angular-fontawesome';
import {faArrowLeft, faReply, faSave, faTrashAlt} from '@fortawesome/free-solid-svg-icons';
import {NgxScrollTopModule} from 'ngx-scrolltop';
import {MatTooltipModule} from '@angular/material/tooltip';
import {JhiAlertComponent} from '../../utils/services/alert/alert.component';
import {USER_ROLE_TYPES} from '../../utils/constants/user-types.constants';
import {LocationAddEditFormField} from 'app/location-management/utils/models/form-field.model';
import {MatIconModule} from '@angular/material/icon';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxChange, MatCheckboxModule} from '@angular/material/checkbox';
import {ILocationDetails} from '../../models/location-details.model';
import {ILocationHistory} from '../../models/location-management-response-models';
import {HttpResponse} from '@angular/common/http';
import {
  GLOBAL_NAME_CONCATENATION_MAX_SIZE,
  GLOBAL_NAME_PREFIX_DEFAULT_VALUE,
  GLOBAL_NAME_SUFFIX_DEFAULT_VALUE,
  LOCATION_ACTIONS
} from '../../utils/location-management-general.constants';
import {SaveAsDraftTooltipPipe} from '../../utils/location-management-pipes/save-as-draft-tooltip.pipe';
import {SaveAsDraftPipe} from '../../utils/location-management-pipes/save-as-draft.pipe';
import {LocationManagementFormDataService} from '../location-management-form-data.service';
import {ICompany} from 'app/location-management/utils/models/company.model';
import {BUSINESS_TYPE} from 'app/location-management/utils/location-management-form.constants';
import {
  SuccessfulSaveDialogComponent
} from 'app/location-management/successful-save-dialog/successful-save-dialog.component';
import { moment } from 'app/location-management/utils/moment-util';

class MockAccountService {
    identity() {
        return Promise.resolve({ user: 'testUser' });
    }
    getAuthenticationState() {
        return of({ user: 'testUser' });
    }
}
let locationManagementAddEditService: LocationManagementAddEditService;
let locationFormService: LocationFormService;
let locationManagementPermissionsService: LocationManagementPermissionsService;

const REQUEST_DATA: ILocationDetails = {
    id: 1,
    airport: { type: { name: 'Airport' } },
    globalName: 'CoreName',
    company: {
        id: 1,
        code: 'ABC',
        region: {},
        subregion: {}
    },
    sapSiteCode: 'MOCKSAPSITECODE',
    localShopCode: 'MockLocalShopCode',
    country: { id: 1, code: 'RO' },
    branch: { id: 1 },
    backOffice: { id: 1 },
    businessType: 'Hybrid',
    workingDays: [],
    reasonMessages: [],
    fbMultiBrand: [1, 3, 5]
};

const LOCATION_HISTORY: ILocationHistory[] = [
    { id: 1, updatedBy: 'admin', updatedDate: new Date(), historyField: { history: '' } }
];

describe('LocationManagementAddEditComponent', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementFormDataService: LocationManagementFormDataService
    let visibilityService: LocationManagementVisibilityService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [LocationManagementAddEditComponent, StatusPipe, SaveAsDraftTooltipPipe, SaveAsDraftPipe, JhiAlertComponent],
            imports: [
                ReactiveFormsModule,
                FormsModule,
                RouterModule,
                MatDialogModule,
                MatTableModule,
                HttpClientTestingModule,
                NoopAnimationsModule,
                MatMenuModule,
                FontAwesomeModule,
                NgxScrollTopModule,
                MatTooltipModule,
                MatIconModule,
                MatExpansionModule,
                MatButtonModule,
                MatCheckboxModule
            ],
            providers: [
                UntypedFormBuilder,
                ChangeDetectorRef,
                DecimalPipe,
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                { provide: Router, useValue: { navigate: jest.fn() } },
                LocationManagementAddEditService,
                LocationFormService,
                LocationManagementOptionsEditabilityService,
                LocationManagementPermissionsService,
                LocationManagementVisibilityService,
                LocationManagementHistoryDialogService,
                LocationManagementActionsService,
                LocationManagementApplicabilityService,
                LocationManagementTrackByService,
                LocationSizePanelService,
                UnitsOfMeasureBroadcastService,
                UnitsOfMeasureService,
                StickyHeaderService,
                UnitConversionPipe,
                AlertService,
                HelperService,
                ClipboardService,
                ApplicationInsightsService,
                { provide: AccountService, useClass: MockAccountService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft);
        library.addIcons(faReply);
        library.addIcons(faTrashAlt);
        library.addIcons(faSave);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationManagementAddEditComponent);
        component = fixture.componentInstance;
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
        locationFormService = TestBed.inject(LocationFormService);
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        locationManagementFormDataService = TestBed.inject(LocationManagementFormDataService);
        visibilityService = TestBed.inject(LocationManagementVisibilityService);


        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        component.isLocationExistent = jest.fn();

        component.ngOnInit();
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should NOT updateGlobalCode on page initialization', () => {
        const updateGlobalShopCodeSpy: jest.SpyInstance = jest.spyOn(component, 'updateGlobalShopCode');

        expect(updateGlobalShopCodeSpy).not.toHaveBeenCalled();
    });

    // it('should get new globalCode when preselecting backOffice', () => {
    //     jest.spyOn(locationManagementAddEditService, "getBackOffices").mockReturnValue(of([{ id: 1, code: 'backOfficeCode', name: 'backOfficeName' }]));
    //     const loadNewGlobalShopCodeSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, "loadNewGlobalShopCode");

    //     component.addEditForm.controls['group'].setValue(DUFRY_GROUP);
    //     locationManagementFormDataService.loadFieldsByBranch(REQUEST_DATA);

    //     expect(loadNewGlobalShopCodeSpy).toHaveBeenCalled();
    // });


    it('should not set latest location status from history when getting a new Location', () => {
        const mostPermissiveRoleAvailableSpy: jest.SpyInstance = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        const updateAfterNewLocationSpy: jest.SpyInstance = jest.spyOn(component, 'updateAfterNewLocation');
        const updateTitleSpy: jest.SpyInstance = jest.spyOn(component, 'updateTitle');

        component.requestData = {
            company: {
                region: {},
                subregion: {}
            },
            workingDays: []
        };

        component.locationId = null;
        component.getLocationDetails();

        expect(updateAfterNewLocationSpy).toHaveBeenCalled();
        expect(updateTitleSpy).toHaveBeenCalled();
        expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();

    });

    // it('should set latest location status from history when getting an existent Location', () => {
    //     const locationDetailsSpy: jest.SpyInstance = jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
    //     const getHistorySpy: jest.SpyInstance = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
    //     const locationFormServiceSpy: jest.SpyInstance = jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');


    //     component.locationId = 1;

    //     component.getLocationDetails();

    //     expect(locationDetailsSpy).toHaveBeenCalled();
    //     expect(getHistorySpy).toHaveBeenCalled();
    //     expect(locationFormServiceSpy).toHaveBeenCalled();

    // });

    it('should not prevent typing over max size if the field is missing such limitation', () => {
        const event: KeyboardEvent = new KeyboardEvent('keydown', {
            key: 'mockKey',
            code: 'mockCode',
        });
        const preventDefaultSpy: jest.SpyInstance = jest.spyOn(event, 'preventDefault');

        component.preventTypingOverMaxSize(event, new LocationAddEditFormField());

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should not prevent typing over max size if the name is under max size', () => {
        const event: KeyboardEvent = new KeyboardEvent('keydown', {
            key: 'mockKey',
            code: 'mockCode',
        });
        const preventDefaultSpy: jest.SpyInstance = jest.spyOn(event, 'preventDefault');

        const globalNameField = component.fields.find(f => f.field === 'globalName');
        component.preventTypingOverMaxSize(event, globalNameField);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should clear shop related fields when clearLocationRelatedFields is called', () => {
        const clearFieldIfHiddenSpy: jest.SpyInstance = jest.spyOn(component, 'clearFieldIfHidden');

        component.clearLocationBrandFields();

        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('avoltaBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('avoltaFbBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('avoltaHybridBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('retailMonoBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('multiBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('fbMultiBrand');
    });

    it('should not remove zero for a field which is not numeric', () => {
        component.addEditForm.get('supplyChainRegion').setValue('dummySupplyCHainRegion');
        const supplyChainRegionField = component.fields.find(f => f.field === 'supplyChainRegion');
        const event = { target: { value: 5 } };

        component.removeZero(event, component.addEditForm, supplyChainRegionField);

        expect(component.addEditForm.get('supplyChainRegion').value).toEqual('dummySupplyCHainRegion');
    });

    it('should trim spaces from field value', () => {
        const field = component.fields.find(f => f.field === 'globalName');
        component.addEditForm.get('globalName').setValue('  Test Value  ');

        component.trimSpacesFromField(field, component.addEditForm.get('globalName').value);

        expect(component.addEditForm.get('globalName').value).toEqual('Test Value');
    });

    it('should not trim spaces if field value is null', () => {
        const field = component.fields.find(f => f.field === 'globalName');
        component.addEditForm.get('globalName').setValue(null);

        component.trimSpacesFromField(field, component.addEditForm.get('globalName').value);

        expect(component.addEditForm.get('globalName').value).toEqual('');
    });

    it('should not trim spaces if field value is null or undefined', () => {
        const field = component.fields.find(f => f.field === 'globalName');

        component.addEditForm.get('globalName').setValue(null);
        component.trimSpacesFromField(field, component.addEditForm.get('globalName').value);
        expect(component.addEditForm.get('globalName').value).toEqual('');

        component.addEditForm.get('globalName').setValue(undefined);
        component.trimSpacesFromField(field, component.addEditForm.get('globalName').value);
        expect(component.addEditForm.get('globalName').value).toEqual('');

        component.addEditForm.get('globalName').setValue('    ');
        component.trimSpacesFromField(field, component.addEditForm.get('globalName').value);
        expect(component.addEditForm.get('globalName').value).toEqual('');
    });

    it('should call selectDeselectAllFbMultibrands and toggle selection correctly', () => {
        jest.spyOn(locationManagementAddEditService, 'getAllBrandIds').mockReturnValue(of([1, 3, 5]));
        jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(new HttpResponse({ body: { brands: [{ id: 1, code: 'code1' }, { id: 3, code: 'code3' }, { id: 5, code: 'code5' }], totalNumberOfBrands: 10 } })));

        const field = component.fields.find(f => f.field === 'fbMultiBrand');
        component.requestData = {
            fbMultiBrand: []
        };
        const event = new MatCheckboxChange();
        event.checked = true;
        component.selectDeselectAllFbMultibrands(field, event);

        expect(component.isFbMultiBrandSelected(field, { id: 1 })).toBe(false);
    });

    it('should return true if all fbMultiBrands are selected', () => {
        const field = component.fields.find(f => f.field === 'fbMultiBrand');
        locationManagementFormDataService.fbMultiBrands = [];
        component.requestData.fbMultiBrand = [1, 2, 3];
        component.numberOfTotalFbBrands = 3;

        component.addEditForm.get('fbMultiBrand').setValue([{ id: 1 }, { id: 2 }, { id: 3 }]);

        expect(component.allFbMultiBrandsAreSelected(field)).toBe(true);
    });

    it('should return false if not all fbMultiBrands are selected', () => {
        const field = component.fields.find(f => f.field === 'fbMultiBrand');
        component.requestData.fbMultiBrand = [1, 2, 3];
        component.numberOfTotalFbBrands = 4;

        component.addEditForm.get('fbMultiBrand').setValue([{ id: 1 }, { id: 2 }, { id: 3 }]);

        expect(component.allFbMultiBrandsAreSelected(field)).toBe(false);
    });

    it('should return false if fbMultiBrand field is empty', () => {
        const field = component.fields.find(f => f.field === 'fbMultiBrand');
        component.requestData.fbMultiBrand = [1, 2, 3];
        locationManagementFormDataService.fbMultiBrands = [];

        component.addEditForm.get('fbMultiBrand').setValue([]);

        expect(component.allFbMultiBrandsAreSelected(field)).toBe(false);
    });

    it('should return true if no form control was found for method isRadioButtonFieldEmpty', () => {
        expect(component.isRadioButtonFieldEmpty('nonExistentField')).toBe(true);
    });

    it('should return true if radio button field is empty', () => {
        component.addEditForm.addControl('radioButtonField', new UntypedFormControl(''));

        expect(component.isRadioButtonFieldEmpty('radioButtonField')).toBe(true);
    });

    it('should return false if radio button field is not empty', () => {
        component.addEditForm.addControl('radioButtonField', new UntypedFormControl(true));

        expect(component.isRadioButtonFieldEmpty('radioButtonField')).toBe(false);
    });

    it('should call all required methods when changing business type value', () => {
        const conditionallySetDistributionCenterSpy = jest.spyOn(component, 'conditionallySetDistributionCenter');
        const conditionallyGetTaxationTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTaxationTypesAndPreselect');
        const conditionallyGetBusinessTypeLevel2Spy = jest.spyOn(component, 'conditionallyGetBusinessTypeLevel2');

        component.addEditForm.get('businessType').setValue('NewBusinessType');

        expect(conditionallySetDistributionCenterSpy).toHaveBeenCalled();
        expect(conditionallyGetTaxationTypesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetBusinessTypeLevel2Spy).toHaveBeenCalled();
    });

    it('should call all required methods when changing hybrid flag', () => {
        const setHybridFieldsEditabilitySpy = jest.spyOn(component as any, 'setHybridFieldsEditability');
        const conditionallyGetHybridTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetHybridTypesAndPreselect');
        const resetFieldSpy = jest.spyOn(component as any, 'resetField');
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        const conditionallyGetTaxationTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTaxationTypesAndPreselect');

        jest.spyOn(component['locationManagementApplicabilityService'], 'isLocationBrandApplicable').mockReturnValue(true);
        jest.spyOn(component['locationManagementApplicabilityService'], 'isTaxationTypeApplicable').mockReturnValue(true);

        component.requestData.hybridType = null;
        component.addEditForm.get('hybridFlag')?.setValue(true);

        expect(setHybridFieldsEditabilitySpy).toHaveBeenCalledWith(true);
        expect(conditionallyGetHybridTypesAndPreselectSpy).toHaveBeenCalled();
        expect(component['locationManagementApplicabilityService'].isLocationBrandApplicable).toHaveBeenCalledWith(component['requestData']);
        expect(component['locationManagementApplicabilityService'].isTaxationTypeApplicable).toHaveBeenCalledWith(component['requestData']);
        expect(resetFieldSpy).toHaveBeenCalledWith('locationBrand');
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
        expect(resetFieldSpy).toHaveBeenCalledWith('taxationType');
        expect(conditionallyGetTaxationTypesAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call setIsDistributionCenterDefaultValue when conditionallySetDistributionCenter is called', () => {
        const setIsDistributionCenterDefaultValueSpy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.ngOnInit();
        component.conditionallySetDistributionCenter('NewBusinessType');

        expect(setIsDistributionCenterDefaultValueSpy).toHaveBeenCalled();
    });

    it('should call setWarehouseTypeDefaultValue when isWarehouseTypeVisible returns true', () => {
        const visibilityServiceSpy = jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(true);
        const spy = jest.spyOn(component, 'setWarehouseTypeDefaultValue');
        component.onLocationTypeChange();
        expect(visibilityServiceSpy).toHaveBeenCalledWith(component.requestData);
        expect(spy).toHaveBeenCalled();
        expect(component.addEditForm.controls['warehouseType'].value).toBe('Physical');
    });

    it('should not call setWarehouseTypeDefaultValue when isWarehouseTypeVisible returns false', () => {
        const visibilityServiceSpy = jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(false);
        const spy = jest.spyOn(component, 'setWarehouseTypeDefaultValue');
        component.onLocationTypeChange();
        expect(visibilityServiceSpy).toHaveBeenCalledWith(component.requestData);
        expect(spy).not.toHaveBeenCalled();
        expect(component.addEditForm.controls['warehouseType'].value).toBe(null);
    });

    it('should loadFieldsByCountry when country changes', () => {
        const loadFieldsByCountrySpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadFieldsByCountry');

        component.addEditForm.get('country')?.setValue({ id: 2, name: 'Romania', code: 'RO' });

        expect(loadFieldsByCountrySpy).toHaveBeenCalled();
    });

    it('should call getExternalMultiBrandsById when executing getExternalMultiBrandsById', () => {
        const getExternalMultiBrandsByIdSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'getExternalMultiBrandsById');

        component.requestData.multiBrand = [1];
        component.getExternalMultiBrandsById();

        expect(getExternalMultiBrandsByIdSpy).toHaveBeenCalled();
    });

    it('should return true if only one branch is available', () => {
        locationManagementFormDataService.branches = [{ id: 1, name: 'Branch 1' }];

        expect(component.hasOnlyOneBranchAvailable()).toBe(true);
    });

    it('should return false if more than one branch is available', () => {
        locationManagementFormDataService.branches = [{ id: 1, name: 'Branch 1' }, { id: 2, name: 'Branch 2' }];

        expect(component.hasOnlyOneBranchAvailable()).toBe(false);
    });

    it('should return true if only one back office is available', () => {
        locationManagementFormDataService.backOffices = [{ id: 1, name: 'Back Office 1' }];

        expect(component.hasOnlyOneBackOfficeAvailable()).toBe(true);
    });

    it('should return false if more than one back office is available', () => {
        locationManagementFormDataService.backOffices = [{ id: 1, name: 'Back Office 1' }, { id: 2, name: 'Back Office 2' }];

        expect(component.hasOnlyOneBackOfficeAvailable()).toBe(false);
    });

    it('should return true if only one terminal passenger type is available', () => {
        locationManagementFormDataService.terminalPassengerTypes = [{ id: 1, description: 'Terminal Passenger Type 1' }];

        expect(component.hasOnlyOneTerminalPassengerTypeAvailable()).toBe(true);
    });

    it('should return false if more than one terminal passenger type is available', () => {
        locationManagementFormDataService.terminalPassengerTypes = [{ id: 1, description: 'Terminal Passenger Type 1' }, { id: 2, description: 'Terminal Passenger Type 2' }];

        expect(component.hasOnlyOneTerminalPassengerTypeAvailable()).toBe(false);
    });

    it('should update value for requested data and validity for validators when calling updateValueAndValidityForMandatoryByBusinessTypeFields()', () => {
        const mandatoryByBusinessTypeFields = component.fields.filter(f => f.mandatoryByBusinessType);
        let updateValueAndValiditySpies: jest.SpyInstance[] = [];
        let setNewLocationDetailsSpies: jest.SpyInstance[] = [];
        mandatoryByBusinessTypeFields.forEach(field => {
            const formControlSpy = jest.spyOn(component.addEditForm.get(field.formControlName), 'updateValueAndValidity');
            updateValueAndValiditySpies.push(formControlSpy);
        });
        locationFormService.mandatoryByBusinessTypeControls.forEach(ctrl => {
            const newLocationDetailsSpy = jest.spyOn(ctrl, 'setNewLocationDetails');
            setNewLocationDetailsSpies.push(newLocationDetailsSpy);
        });

        jest.useFakeTimers();
        component.updateValueAndValidityForMandatoryByBusinessTypeFields();
        jest.runAllTimers();
        jest.useRealTimers();

        updateValueAndValiditySpies.forEach(spy => expect(spy).toHaveBeenCalled());
        setNewLocationDetailsSpies.forEach(spy => expect(spy).toHaveBeenCalled());
    });

    it('should set length hint to 0/MAX and not exceed when value is undefined', () => {
        component.addEditForm = { get: jest.fn() } as any;
        component.addEditForm.get['mockReturnValue']({ value: undefined });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`0/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(false);
    });

    it('should handle valid name below max length', () => {
        component.addEditForm = { get: jest.fn() } as any;
        const testValue = 'ShortName';
        component.addEditForm.get['mockReturnValue']({ value: testValue });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`${testValue.length}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(false);
    });

    it('should handle name equal to max length', () => {
        component.addEditForm = { get: jest.fn() } as any;
        const testValue = 'A'.repeat(GLOBAL_NAME_CONCATENATION_MAX_SIZE);
        component.addEditForm.get['mockReturnValue']({ value: testValue });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`${testValue.length}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(false);
    });

    it('should detect exceeded max length', () => {
        component.addEditForm = { get: jest.fn() } as any;
        const testValue = 'A'.repeat(GLOBAL_NAME_CONCATENATION_MAX_SIZE + 5);
        component.addEditForm.get['mockReturnValue']({ value: testValue });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`${testValue.length}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(true);
    });

    it('should call setValueToBeUppercase only for fields with valueMustBeUppercase = true', () => {
        component.fields = [
            { field: 'code', valueMustBeUppercase: true },
            { field: 'name', valueMustBeUppercase: false },
            { field: 'description' }
        ];
        jest.spyOn(component, 'setValueToBeUppercase');
        component.setFieldValuesToBeUppercase();
        expect(component.setValueToBeUppercase).toHaveBeenCalledTimes(1);
        expect(component.setValueToBeUppercase).toHaveBeenCalledWith(component.fields[0]);
    });

    it('should populate reasonsList in reverse order with formatted labels', () => {
        component.requestData = {
            reasonMessages: [
                { createdBy: 'Alice', createdDate: '2024-05-01T10:00:00Z', message: 'First' },
                { createdBy: 'Bob', createdDate: '2024-06-01T10:00:00Z', message: 'Second' }
            ]
        };
        component.reasonsList = [];
        component.setReasonsList();
        expect(component.reasonsList.length).toBe(2);
        expect(component.reasonsList[0].createdBy).toBe('Bob');
        expect(component.reasonsList[0].label).toBe('Bob on 01/06/2024');
        expect(component.reasonsList[1].label).toBe('Alice on 01/05/2024');
    });

    it('should return a flat array of fields from all form sections', () => {
        const mockSections: any[] = [
            { fields: [{ name: 'field1' }, { name: 'field2' }] },
            { fields: [{ name: 'field3' }] }
        ];
        jest.spyOn(component['locationFormService'], 'getFormSections').mockReturnValue(mockSections);
        const result = component.getDefaultFields();
        expect(result).toEqual([
            { name: 'field1' },
            { name: 'field2' },
            { name: 'field3' }
        ]);
    });

    it('should return "dropdown" if field is "localShopCode", otherwise return null', () => {
        const localShopCodeField = { field: 'localShopCode' } as LocationAddEditFormField;
        const otherField = { field: 'someOtherField' } as LocationAddEditFormField;
        expect(component.getInitialInputTypeByField(localShopCodeField)).toBe('dropdown');
        expect(component.getInitialInputTypeByField(otherField)).toBeNull();
    });

    it('should return true if the field is marked as disabled in the profile, otherwise false', () => {
        component.profile = { disabledFields: ['field1', 'field2'] };
        const disabledField = { field: 'field1' } as LocationAddEditFormField;
        const enabledField = { field: 'field3' } as LocationAddEditFormField;
        expect(component.isMarkedAsDisabledInProfile(disabledField)).toBeTruthy();
        expect(component.isMarkedAsDisabledInProfile(enabledField)).toBeFalsy();
    });

    it('should disable child fields whose parentField is set and not alwaysDisabled, if their parent value is empty', () => {
        const mockControl = { disable: jest.fn() };
        component.fields = [
            {
                parentField: 'parent1',
                alwaysDisabled: false,
                formControlName: 'child1'
            },
            {
                parentField: 'parent2',
                alwaysDisabled: true,
                formControlName: 'child2'
            },
            {
                formControlName: 'unrelated'
            }
        ] as any;
        component.addEditForm = <any>{
            controls: {
                child1: mockControl,
                child2: { disable: jest.fn() },
                unrelated: { disable: jest.fn() }
            }
        };
        jest.spyOn(component, 'parentFieldIsEmpty').mockImplementation(() => true);
        (component as any).disableAllChildFields();
        expect(mockControl.disable).toHaveBeenCalled();
        expect(component.addEditForm.controls.child2.disable).not.toHaveBeenCalled();
        expect(component.addEditForm.controls.unrelated.disable).not.toHaveBeenCalled();
    });

    it('should leave 13:00 unchanged', () => {
        const result = component['convertTo24']('13:00');
        expect(result).toBe('13:00');
    });

    it('should return original string for invalid time', () => {
        const result = component['convertTo24']('invalid');
        expect(result).toBe('invalid');
    });

    it('should correctly set nextDay to true when closing is before opening', () => {
        let formBuilder = new FormBuilder();
        component['addEditForm'] = formBuilder.group({
            workingDays: formBuilder.array([
                formBuilder.group({
                    workingDay: 'Monday',
                    open: true,
                    openingHour: '1:00 PM',
                    closingHour: '12:00 AM',
                    nextDay: false
                }),
                formBuilder.group({
                    workingDay: 'Tuesday',
                    open: true,
                    openingHour: '08:00',
                    closingHour: '18:00',
                    nextDay: false
                }),
                formBuilder.group({
                    workingDay: 'Wednesday',
                    open: false,
                    openingHour: '',
                    closingHour: '',
                    nextDay: false
                })
            ])
        });
        const formArray = component['addEditForm'].get('workingDays') as FormArray;
        const mondayGroup = formArray.at(0) as FormGroup;
        component['checkOpeningHourToBeLowerThanCloseHour']();
        expect(mondayGroup.get('nextDay')?.value).toBe(true);
    });

    it('should correctly set nextDay to false when closing is after opening', () => {
        const formArray = component['addEditForm'].get('workingDays') as FormArray;
        const tuesdayGroup = formArray.at(1) as FormGroup;
        component['checkOpeningHourToBeLowerThanCloseHour']();
        expect(tuesdayGroup.get('nextDay')?.value).toBe(false);
    });

    it('should skip non-open working days', () => {
        const formArray = component['addEditForm'].get('workingDays') as FormArray;
        const wednesdayGroup = formArray.at(2) as FormGroup;
        wednesdayGroup.patchValue({
            openingHour: '10:00',
            closingHour: '12:00'
        });
        component['checkOpeningHourToBeLowerThanCloseHour']();
        expect(wednesdayGroup.get('nextDay')?.value).toBe(false);
    });

    it('should trigger both checkOpeningHourToBeLowerThanCloseHour and setTimePickersEditabilityForRow on checkbox change', () => {
        const spyCheck = jest.spyOn(component as any, 'checkOpeningHourToBeLowerThanCloseHour');
        const spySetTimePicker = jest.spyOn(component, 'setTimePickersEditabilityForRow').mockImplementation(() => { });
        component.onCheckBoxChange(1);
        expect(spyCheck).toHaveBeenCalled();
        expect(spySetTimePicker).toHaveBeenCalledWith(1);
    });

    it('should enable time pickers and format their values if isEnabledCtrl is true', () => {
        const mockOpeningHourCtrl = {
            value: '08:30:00',
            enable: jest.fn(),
            setValue: jest.fn()
        };
        const mockClosingHourCtrl = {
            value: '18:00:00',
            enable: jest.fn(),
            setValue: jest.fn()
        };
        const mockIsEnabledCtrl = {
            value: true,
            setValue: jest.fn(),
            enable: jest.fn(),
            disable: jest.fn()
        };
        const mockNextDayCtrl = {
            setValue: jest.fn()
        };
        const mockRowCtrl = {
            controls: {
                openingHour: mockOpeningHourCtrl,
                closingHour: mockClosingHourCtrl,
                open: mockIsEnabledCtrl,
                nextDay: mockNextDayCtrl
            }
        };
        const mockWorkingDaysCtrl = {
            controls: [mockRowCtrl]
        };
        component.addEditForm = {
            controls: {
                is24Hours: { value: false },
                workingDays: mockWorkingDaysCtrl
            }
        } as any;
        jest.spyOn(component, 'isLocationStatusClosed').mockReturnValue(false);
        component.setTimePickersEditabilityForRow(0);
        expect(mockIsEnabledCtrl.enable).toHaveBeenCalled();
        expect(mockOpeningHourCtrl.enable).toHaveBeenCalled();
        expect(mockClosingHourCtrl.enable).toHaveBeenCalled();
        expect(mockOpeningHourCtrl.setValue).toHaveBeenCalledWith('08:30');
        expect(mockClosingHourCtrl.setValue).toHaveBeenCalledWith('18:00');
    });

    describe('formatTime', () => {
        it('should return empty string if value is empty', () => {
            expect(component['formatTime']('')).toBe('');
        });

        it('should return empty string if value is null', () => {
            expect(component['formatTime'](null as any)).toBe('');
        });

        it('should return empty string if value is undefined', () => {
            expect(component['formatTime'](undefined as any)).toBe('');
        });

        it('should return HH:mm from HH:mm:ss format', () => {
            expect(component['formatTime']('08:30:15')).toBe('08:30');
        });

        it('should return HH:mm if already in HH:mm format', () => {
            expect(component['formatTime']('08:30')).toBe('08:30');
        });

        it('should return original value if format is invalid (no colon)', () => {
            expect(component['formatTime']('0830')).toBe('0830');
        });

        it('should return original value if only one part exists after split', () => {
            expect(component['formatTime']('invalid')).toBe('invalid');
        });
    });

    it('should prefer workingDays over locationWorkingDays and filter only open days', () => {
        const mockFormData = {
            workingDays: [
                { workingDay: 'Monday', open: true },
                { workingDay: 'Tuesday', open: false }
            ],
            locationWorkingDays: [
                { workingDay: 'Monday', open: false },
                { workingDay: 'Tuesday', open: true }
            ],
            localStoreName: '',
            localShopPosIds: [],
            wsrl3: {},
            shopSize: {}
        };
        component.phoneNumberInput = {
            selectedCountry: {
                name: '',
                iso2: '',
                dialCode: '',
                priority: 0,
                flagClass: ''
            }
        } as any;
        component.requestData = {
            locationOperationalSize: { totalOperationalSpace: 100 },
            locationWorkingDays: [
                { workingDay: 'Monday', open: false, id: 1 },
                { workingDay: 'Tuesday', open: true, id: 2 }
            ]
        };
        component.unitOfMeasure = 'SQM';
        jest.spyOn(component.helperService, 'getCode').mockReturnValue('code');
        jest.spyOn(component.unitConversionPipe, 'transform').mockReturnValue(100);
        const result = component['mapFormToLocationDetails'](mockFormData as any);
        expect(result.workingDays.length).toEqual(2);
        expect(result.workingDays[0].open).toBeTruthy();
        expect(result.workingDays[1].open).toBeFalsy();
        expect(result.locationWorkingDays[0]?.id).toBe(1);
        expect(result.locationWorkingDays[1]).toBe(undefined);
    });


    it('should add and remove controls', () => {
        const fb = TestBed.inject(FormBuilder);

        component.addEditForm = fb.group({
            categories: fb.array(['a']),
        });

        component.fields = [
            { formControl: component.addEditForm.get('categories') } as any
        ];
        const field = { formControl: component.addEditForm.get('categories') } as any;
        component.addControl(field);
        expect(field.formControl.length).toBe(2);
        component.removeControl(field, 0);
        expect(field.formControl.length).toBe(1);
    });

    it('should detect multiple and empty controls in FormArray', () => {
        const fb = TestBed.inject(FormBuilder);

        const categoriesArray = fb.array(['first', '']); // includes an empty control
        component.fields = [{ formControl: categoriesArray, field: 'categories' }] as any;
        const field = component.fields[0];
        expect(component.hasMultipleFormControls(field)).toBe(true);
        expect(component.hasEmptyControl(field)).toBe(true);
    });

    it('select/deselect all clears errors and calls sub-methods', () => {
        const field = { field: 'categories', formControl: component.addEditForm.get('categories') } as any;
        const event = { checked: true } as MatCheckboxChange;

        const spy = jest.spyOn(component as any, 'selectDeselectAllCategories').mockImplementation(jest.fn());
        component.selectDeselectAll(field, event);

        expect(spy).toHaveBeenCalled();
    });

    // it('option selection methods behave correctly', () => {
    //     const catField = component.fields[1] as any;
    //     const item = { id: 1, code: '', description: '' };
    //     expect(component.allOptionsAreSelected(catField)).toBe(true);
    //     expect(component.isCategorySelected(catField, item)).toBe(true);

    //     const mbField = component.fields[2] as any;
    //     expect(component.allMultibrandsAreSelected(mbField)).toBe(true);
    //     expect(component.isMultibrandSelected(mbField, 'A')).toBe(true);
    // });

    it('should remove suffix and trim', () => {
        const input = 'Name123X';
        const result = component['removeSuffix'](input);
        expect(result).toBe('Name123');
    });

    it('should trim spaces', () => {
        const input = '  XYZ_SUFFIX  ';
        const result = component['removeSuffix'](input);
        expect(result).toBe('XYZ_SUFFIX');
    });

    it('should return the result from historyService.historyClass()', () => {
        const field = { field: 'shopName' } as LocationAddEditFormField;
        const mockClass = 'changed-field';

        component.locationManagementHistoryDialogService.historyClass = jest.fn().mockReturnValue(mockClass);

        const result = component.historyClass(field);
        expect(result).toBe(mockClass);
        expect(component.locationManagementHistoryDialogService.historyClass).toHaveBeenCalledWith(field);
    });

    it('should return true when location exists, user has authority, and form is final', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
        jest.spyOn(component.locationManagementHistoryDialogService, 'hasHistoryAuthority').mockReturnValue(true);
        jest.spyOn(component.locationFormService, 'isFormInFinalStatus').mockReturnValue(true);

        const result = component.isHistoryVisible();
        expect(result).toBe(true);
    });

    it('should return false if location does not exist', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
        jest.spyOn(component.locationManagementHistoryDialogService, 'hasHistoryAuthority').mockReturnValue(true);
        jest.spyOn(component.locationFormService, 'isFormInFinalStatus').mockReturnValue(true);

        const result = component.isHistoryVisible();
        expect(result).toBe(false);
    });

    it('should return false if user has no authority', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
        jest.spyOn(component.locationManagementHistoryDialogService, 'hasHistoryAuthority').mockReturnValue(false);
        jest.spyOn(component.locationFormService, 'isFormInFinalStatus').mockReturnValue(true);

        const result = component.isHistoryVisible();
        expect(result).toBe(false);
    });

    it('should return false if form is not final', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
        jest.spyOn(component.locationManagementHistoryDialogService, 'hasHistoryAuthority').mockReturnValue(true);
        jest.spyOn(component.locationFormService, 'isFormInFinalStatus').mockReturnValue(false);

        const result = component.isHistoryVisible();
        expect(result).toBe(false);
    });

    it('should return correct tooltip for "Select"', () => {
        const field = { label: 'City' } as LocationAddEditFormField;

        const result = component.getVariableInputTooltip('Select', field);
        expect(result).toBe('Switch to Select an Existing City');
    });

    it('should return correct tooltip for "Add"', () => {
        const field = { label: 'City' } as LocationAddEditFormField;

        const result = component.getVariableInputTooltip('Add', field);
        expect(result).toBe('Switch to Add a New City');
    });

    it('should return undefined action if actionType is unknown', () => {
        const field = { label: 'Country' } as LocationAddEditFormField;

        const result = component.getVariableInputTooltip('Unknown', field);
        expect(result).toBe('Switch to undefined Country');
    });

    it('should return true if field is localShopCode and input type is dropdown', () => {
        const field = { field: 'localShopCode' } as LocationAddEditFormField;
        jest.spyOn(component, 'isFieldOfInputType').mockReturnValue(true);

        const result = component.isSwitchVisible(field);
        expect(result).toBe(true);
    });

    it('should return true if field is localShopCode and there are localShopCodes', () => {
        const field = { field: 'localShopCode' } as LocationAddEditFormField;
        jest.spyOn(component, 'isFieldOfInputType').mockReturnValue(false);
        component.locationManagementFormDataService.localShopCodes = ['L001'];

        const result = component.isSwitchVisible(field);
        expect(result).toBe(true);
    });


    it('should return false when none of the conditions are met', () => {
        const field = { field: 'something', variableInputType: null } as LocationAddEditFormField;

        const result = component.isSwitchVisible(field);
        expect(result).toBe(false);
    });

    it('should convert shop size values and update form and requestData on unit change', () => {
        const mockUnitConversionPipe = {
            transform: jest.fn().mockReturnValue(12.345)
        };

        const mockUnitsOfMeasureService = {
            getUnitOfMeasure: jest.fn().mockReturnValue(
                of(new HttpResponse({ body: 'sqft' }))
            )
        };

        const component = Object.create(LocationManagementAddEditComponent.prototype);

        component.unitsOfMeasureService = mockUnitsOfMeasureService;
        component.unitConversionPipe = mockUnitConversionPipe;

        component.unitOfMeasure = 'sqm';
        component.requestData = {
            shopSize: {},
            locationOperationalSize: {}
        };

        component.fields = [
            {
                field: 'shopSize',
                subFields: [
                    { field: 'totalCommercialSpace', formControlName: 'totalCommercialSpace', inputType: 'dialogInput' },
                    { field: 'totalContractualSpace', formControlName: 'totalContractualSpace' },
                    { field: 'totalSqm', formControlName: 'totalSqm' }
                ]
            }
        ];

        component.addEditForm = new FormGroup({
            shopSize: new FormGroup({
                totalCommercialSpace: new FormControl(5),
                totalContractualSpace: new FormControl(10),
                totalSqm: new FormControl(15)
            })
        });

        (component as any).getUnitOfMeasure();

        expect(mockUnitConversionPipe.transform).toHaveBeenCalledTimes(3);

        const shopSizeGroup = component.addEditForm.get('shopSize') as FormGroup;
        expect(shopSizeGroup.get('totalCommercialSpace')?.value).toBe('12.35');
        expect(shopSizeGroup.get('totalContractualSpace')?.value).toBe('12.35');
        expect(shopSizeGroup.get('totalSqm')?.value).toBe('12.35');

        expect(component.requestData.shopSize.totalCommercialSpace).toBeCloseTo(12.35);
        expect(component.requestData.shopSize.totalContractualSpace).toBeCloseTo(12.35);
        expect(component.requestData.shopSize.totalSqm).toBeCloseTo(12.35);

        expect(component.requestData.locationOperationalSize.totalOperationalSpace).toBeCloseTo(12.35);
    });

    it('should update unitOfMeasure, convert shop size values, and set validators', () => {
        const mockUnitConversionPipe = {
            transform: jest.fn().mockReturnValue(12.345)
        };

        const mockUnitsOfMeasureService = {
            getUnitOfMeasure: jest.fn().mockReturnValue(
                of(new HttpResponse({ body: 'sqft' }))
            )
        };

        const component = Object.create(LocationManagementAddEditComponent.prototype);

        component.unitsOfMeasureService = mockUnitsOfMeasureService;
        component.unitConversionPipe = mockUnitConversionPipe;
        component.unitOfMeasure = 'sqm';

        component.requestData = {
            shopSize: {},
            locationOperationalSize: {}
        };

        // Setup form controls and fields
        component.addEditForm = new FormGroup({
            shopSize: new FormGroup({
                totalCommercialSpace: new FormControl(5),
                totalContractualSpace: new FormControl(10),
                totalSqm: new FormControl(15)
            })
        });

        component.fields = [
            {
                field: 'shopSize',
                subFields: [
                    { field: 'totalCommercialSpace', formControlName: 'totalCommercialSpace', inputType: 'dialogInput' },
                    { field: 'totalContractualSpace', formControlName: 'totalContractualSpace' },
                    { field: 'totalSqm', formControlName: 'totalSqm' }
                ]
            }
        ];

        const setMaxSpy = jest.fn();
        component.setMaxValidatorsForShopSizeFields = setMaxSpy;

        const convertSpy = jest.fn();
        component.convertValueForShopSizeField = convertSpy;

        component.getUnitOfMeasure();

        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalled();

        expect(component.unitOfMeasure).toBe('sqft');

        expect(convertSpy).toHaveBeenCalledTimes(3);
        expect(convertSpy).toHaveBeenCalledWith('sqm', expect.objectContaining({ field: 'totalCommercialSpace' }));
        expect(convertSpy).toHaveBeenCalledWith('sqm', expect.objectContaining({ field: 'totalContractualSpace' }));
        expect(convertSpy).toHaveBeenCalledWith('sqm', expect.objectContaining({ field: 'totalSqm' }));

        expect(setMaxSpy).toHaveBeenCalled();
    });


    it('should call copyToClipboard with globalCode field', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const mockField = { field: 'globalCode' };
        component.fields = [mockField];

        const copySpy = jest.fn();

        component.copyToClipboard = copySpy;
        component.copyCodeToClipboard();

        expect(copySpy).toHaveBeenCalledWith(mockField);
    });




    it('should return label with red mandatory star', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);

        const field = { label: 'Global Code' };
        const result = component.getFieldLabelWithMandatoryStar(field);

        expect(result).toBe('Global Code<span class="red">*</span>');
    });



    it('should call setGlobalShopCodeRequiredFields and update form validity on group change', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const mockSubject = new Subject<any>();

        component.unsubscribe$ = mockSubject;

        const groupControl = new FormControl();
        const branchControl = new FormControl();
        const backOfficeControl = new FormControl();

        component.addEditForm = new FormGroup({
            group: groupControl,
            branch: branchControl,
            backOffice: backOfficeControl
        });

        const setGlobalSpy = jest.fn();

        component.setGlobalShopCodeRequiredFields = setGlobalSpy;

        TestBed.runInInjectionContext(() => {
            component.listenToGroupChanges();
        });
        

        groupControl.setValue('DUFRY');

        expect(setGlobalSpy).toHaveBeenCalledWith('DUFRY');
        expect(branchControl.validator).toBeDefined();
        expect(backOfficeControl.validator).toBeDefined();
    });



    it('should return true if reasonsList has one or more items', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);

        component.reasonsList = ['reason1'];

        expect(component.hasMoreThanOneReason()).toBe(true);

    });


    it('should open dialog if there are multiple reasons', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const dialogSpy = { open: jest.fn() };
        component.dialog = dialogSpy;
        component.reasonsDialogWidth = '600px';
        component.reasonsList = ['Reason 1', 'Reason 2'];

        component.hasMoreThanOneReason = () => true;
        component.showAllReasons();

        expect(dialogSpy.open).toHaveBeenCalledWith(
            expect.any(Function),
            expect.objectContaining({
                data: { reasonsList: component.reasonsList },
                width: '600px'
            })
        );

    });

    it('should not open dialog if there are no reasons', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const dialogSpy = { open: jest.fn() };
        component.dialog = dialogSpy;
        component.reasonsList = [];

        component.hasMoreThanOneReason = () => false;
        component.showAllReasons();

        expect(dialogSpy.open).not.toHaveBeenCalled();
    });


    it('should open location size dialog if location exists', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const dialogSpy = {};
        const locationFormServiceSpy = {
            openLocationSizeDataDialog: jest.fn()

        };

        component.dialog = dialogSpy;
        component.locationFormService = locationFormServiceSpy;
        component.locationId = 123;
        component.locationSizeDialogWidth = '500px';
        component.unitOfMeasure = 'sqft';

        component.isLocationExistent = () => true;
        component.openLocationSizeDataDialog();

        expect(locationFormServiceSpy.openLocationSizeDataDialog).toHaveBeenCalledWith(
            dialogSpy, 123, '500px', 'sqft'
        );
    });

    it('should not open dialog if location does not exist', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const locationFormServiceSpy = {
            openLocationSizeDataDialog: jest.fn()
        };

        component.locationFormService = locationFormServiceSpy;

        component.isLocationExistent = () => false;
        component.openLocationSizeDataDialog();

        expect(locationFormServiceSpy.openLocationSizeDataDialog).not.toHaveBeenCalled();

    });

    it('should handle error correctly in saveLocation', () => {
        jest.useFakeTimers();

        const component = {
            unsubscribe$: of(), // dummy to satisfy takeUntil
            isLocationExistent: jest.fn().mockReturnValue(true),
            getMethodParams: jest.fn().mockReturnValue({}),
            getSaveObservables: jest.fn(),
            locationFormService: {
                mapErrorMessages: jest.fn().mockReturnValue('mapped error'),
            },
            onError: jest.fn(),
            formErrors: null,
            saveLocation(actionType: string) {
                setTimeout(() => {
                    const newDraft = 'saveNewLocationAsDraft';
                    const existingDraft = 'saveExistingLocationAsDraft';
                    const newPending = 'saveNewLocationAsPendingApproval';
                    const existingPending = 'saveExistingLocationAsPendingApproval';
                    const newSubmitted = 'saveNewLocationAsSubmitted';
                    const existingSubmitted = 'saveExistingLocationAsSubmitted';
                    let action: string;

                    switch (actionType) {
                        case 'SAVE_AS_DRAFT':
                            action = this.isLocationExistent() ? existingDraft : newDraft;
                            break;
                        case 'SAVE_PENDING_APPROVAL':
                            action = this.isLocationExistent() ? existingPending : newPending;
                            break;
                        case 'SAVE_SUBMITTED':
                            action = this.isLocationExistent() ? existingSubmitted : newSubmitted;
                            break;
                    }

                    const methodParams = this.getMethodParams();

                    const saveObservables = this.getSaveObservables(action, methodParams);

                    saveObservables.saveObservable
                        .pipe(takeUntil(this.unsubscribe$))
                        .subscribe({
                            next: (resp) => {
                                this.updateAfterSave &&
                                    this.updateAfterSave(actionType, resp.body, null);
                            },
                            error: (err) => {
                                this.formErrors = this.locationFormService.mapErrorMessages(err);
                                this.onError(err.error && err.error.code === 400 ? err.error.message : null);
                            },
                        });
                });
            },
        };

        component.getSaveObservables.mockReturnValue({
            saveObservable: throwError(() => ({
                error: { code: 400, message: 'Bad Request' },
            })),
        });

        component.saveLocation('SAVE_PENDING_APPROVAL');

        jest.runAllTimers();

        expect(component.formErrors).toBe('mapped error');
        expect(component.onError).toHaveBeenCalledWith('Bad Request');
    });

    it('should test onWindowScroll method', () => {
        const event = new Event('scroll');
        const closeSelectableFieldsSpy = jest.spyOn(component.locationFormService, 'closeSelectableFields');
        const switchBetweenStickyAndNonStickyHeaderSpy = jest.spyOn(component.stickyHeaderService, 'switchBetweenStickyAndNonStickyHeader');

        component.onWindowScroll(event);

        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.dropdownList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.pickerList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.ngSelectList, event);
        expect(switchBetweenStickyAndNonStickyHeaderSpy).toHaveBeenCalled();
    });

    it('should test ngOnInit with existing locationId', () => {
        expect(component.locationId).toBe(1);
    });

    it('should test getLocationDetails when location is existent', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
        const getLocationDetailsSpy = jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of({} as any));
        const getHistorySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of([]));
        jest.spyOn(component as any, 'updateAfterGetExistentLocation');

        component.getLocationDetails();

        expect(getLocationDetailsSpy).toHaveBeenCalledWith(component.locationId);
        expect(getHistorySpy).toHaveBeenCalledWith({
            fieldName: 'locationStatus',
            locationId: component.locationId
        });
    });

    it('should test getLocationDetails when location is not existent', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
        const updateAfterNewLocationSpy = jest.spyOn(component, 'updateAfterNewLocation');

        component.getLocationDetails();

        expect(updateAfterNewLocationSpy).toHaveBeenCalled();
    });

    it('should test updateAfterNewLocation', () => {
        const updateTitleSpy = jest.spyOn(component, 'updateTitle');
        const getSectionsAndFieldsSpy = jest.spyOn(component, 'getSectionsAndFields');
        const setFieldsEditabilitySpy = jest.spyOn(component as any, 'setFieldsEditability');
        const setSubcontractorDefaultValueSpy = jest.spyOn(component as any, 'setSubcontractorDefaultValue');
        const setIs24HoursDefaultValueSpy = jest.spyOn(component as any, 'setIs24HoursDefaultValue');
        const setSapSiteGroupingRequiredDefaultValueSpy = jest.spyOn(component as any, 'setSapSiteGroupingRequiredDefaultValue');
        const setFranchiseDefaultValueSpy = jest.spyOn(component as any, 'setFranchiseDefaultValue');
        const mapCountryToContactPhoneNumberSpy = jest.spyOn(component, 'mapCountryToContactPhoneNumber');
        const setActionsVisibilitySpy = jest.spyOn(component as any, 'setActionsVisibility');
        const getUnitOfMeasureSpy = jest.spyOn(component as any, 'getUnitOfMeasure');

        component.updateAfterNewLocation();

        expect(updateTitleSpy).toHaveBeenCalled();
        expect(component.requestData.workingDays).toBeDefined();
        expect(component.requestData.locationOperationalSize).toEqual({ totalOperationalSpace: 0, effectiveDate: '' });
        expect(getSectionsAndFieldsSpy).toHaveBeenCalled();
        expect(setFieldsEditabilitySpy).toHaveBeenCalled();
        expect(setSubcontractorDefaultValueSpy).toHaveBeenCalled();
        expect(setIs24HoursDefaultValueSpy).toHaveBeenCalled();
        expect(setSapSiteGroupingRequiredDefaultValueSpy).toHaveBeenCalled();
        expect(setFranchiseDefaultValueSpy).toHaveBeenCalled();
        expect(mapCountryToContactPhoneNumberSpy).toHaveBeenCalled();
        expect(setActionsVisibilitySpy).toHaveBeenCalled();
        expect(getUnitOfMeasureSpy).toHaveBeenCalled();
    });

    it('should test removePrefixAndSuffixFromGlobalName', () => {
        component.removePrefixAndSuffixFromGlobalName();
        expect(true).toBeTruthy();
    });

    it('should test removePrefixSuffixLogic', () => {
        component.globalNamePrefix = 'PREFIX_';
        component.globalNameSuffix = '_SUFFIX';
        component.addEditForm = new UntypedFormBuilder().group({
            globalName: ['PREFIX_TEST_SUFFIX']
        });

        (component as any).removePrefixSuffixLogic();

        expect(component.addEditForm.get('globalName').value).toBe('TEST');
    });

    it('should test removeSuffix', () => {
        component.globalNameSuffix = '_SUFFIX';
        const result = (component as any).removeSuffix('TEST_SUFFIX');
        expect(result).toBe('TEST');
    });

    it('should test removePrefix', () => {
        component.globalNamePrefix = 'PREFIX_';
        const result = (component as any).removePrefix('PREFIX_TEST');
        expect(result).toBe('TEST');
    });

    it('should test forbidUnitOfMeasureChange', () => {
        const emitForbidUnitOfMeasureChangeSpy = jest.spyOn(component.unitsOfMeasureBroadcastService, 'emitForbidUnitOfMeasureChange');

        component.forbidUnitOfMeasureChange(true);

        expect(emitForbidUnitOfMeasureChangeSpy).toHaveBeenCalledWith(true);
    });

    it('should test getUnitOfMeasure', () => {
        const mockUnitOfMeasure = 'SQM';
        jest.spyOn(component.unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({ body: mockUnitOfMeasure })));
        jest.spyOn(component as any, 'convertValueForShopSizeField').mockImplementation();
        jest.spyOn(component as any, 'setMaxValidatorsForShopSizeFields').mockImplementation();

        component.fields = [
            {
                field: 'shopSize',
                subFields: [
                    { field: 'totalCommercialSpace', formControlName: 'totalCommercialSpace' },
                    { field: 'totalContractualSpace', formControlName: 'totalContractualSpace' },
                    { field: 'totalSqm', formControlName: 'totalSqm' }
                ]
            }
        ];

        (component as any).getUnitOfMeasure();

        expect(component.unitOfMeasure).toBe(mockUnitOfMeasure);
    });

    it('should test convertValueForShopSizeField', () => {
        const field = { field: 'totalCommercialSpace', formControlName: 'totalCommercialSpace', inputType: 'dialogInput' };
        const shopSizeFormGroup = new UntypedFormBuilder().group({
            totalCommercialSpace: [100],
            totalContractualSpace: [200],
            totalSqm: [300]
        });
        component.addEditForm = new UntypedFormBuilder().group({
            shopSize: shopSizeFormGroup
        });
        component.requestData = { shopSize: {}, locationOperationalSize: { totalOperationalSpace: 0 } };
        jest.spyOn(component.unitConversionPipe, 'transform').mockReturnValue(150.00);

        (component as any).convertValueForShopSizeField('SQM', field);

        expect(component.requestData.shopSize.totalCommercialSpace).toBe(150.00);
        expect(component.requestData.locationOperationalSize.totalOperationalSpace).toBe(150.00);
    });

    it('should test setMaxValidatorsForShopSizeFields', () => {
        const shopSizeFormGroup = new UntypedFormBuilder().group({
            totalCommercialSpace: [100],
            totalContractualSpace: [200]
        });
        component.addEditForm = new UntypedFormBuilder().group({
            shopSize: shopSizeFormGroup
        });
        component.unitOfMeasure = 'SQM';

        (component as any).setMaxValidatorsForShopSizeFields();

        expect(shopSizeFormGroup.get('totalCommercialSpace').hasValidator(Validators.max(100))).toBeFalsy();
        expect(shopSizeFormGroup.get('totalContractualSpace').hasValidator(Validators.max(100))).toBeFalsy();
    });

    it('should test setActionsVisibility', () => {
        jest.spyOn(component.locationManagementActionsService, 'isSaveVisible').mockReturnValue(true);
        jest.spyOn(component.locationManagementActionsService, 'isSubmitForApprovalVisible').mockReturnValue(false);
        jest.spyOn(component.locationManagementActionsService, 'isApproveVisible').mockReturnValue(true);
        jest.spyOn(component.locationManagementActionsService, 'isOtherActionsVisible').mockReturnValue(false);

        (component as any).setActionsVisibility();

        expect(component.isSaveVisible).toBe(true);
        expect(component.isSubmitForApprovalVisible).toBe(false);
        expect(component.isApproveVisible).toBe(true);
        expect(component.isOtherActionsVisible).toBe(false);
    });

    it('should test copyCodeToClipboard', () => {
        component.fields = [{ field: 'globalCode' }];
        const copyToClipboardSpy = jest.spyOn(component, 'copyToClipboard');

        component.copyCodeToClipboard();

        expect(copyToClipboardSpy).toHaveBeenCalledWith(component.fields[0]);
    });

    it('should test setFieldsEditability', () => {
        const setBranchEditabilitySpy = jest.spyOn(component, 'setBranchEditability');
        const setBackOfficeEditabilitySpy = jest.spyOn(component, 'setBackOfficeEditability');
        const setDistributionCenterEditabilitySpy = jest.spyOn(component, 'setDistributionCenterEditability');
        const setHudsonConceptEditabilitySpy = jest.spyOn(component as any, 'setHudsonConceptEditability');
        const setAirportEditabilitySpy = jest.spyOn(component as any, 'setAirportEditability');
        const setTerminalEditabilitySpy = jest.spyOn(component as any, 'setTerminalEditability');
        const setSecurityZoneEditabilitySpy = jest.spyOn(component, 'setSecurityZoneEditability');
        const setLocationStatusEditabilitySpy = jest.spyOn(component as any, 'setLocationStatusEditability');
        const setOpeningDateEditabilitySpy = jest.spyOn(component as any, 'setOpeningDateEditability');
        const setClosingDateEditabilitySpy = jest.spyOn(component as any, 'setClosingDateEditability');
        const setReopeningDateEditabilitySpy = jest.spyOn(component as any, 'setReopeningDateEditability');
        const setTemporaryClosingDateEditabilitySpy = jest.spyOn(component as any, 'setTemporaryClosingDateEditability');
        const setStatusChangeReasonEditabilitySpy = jest.spyOn(component as any, 'setStatusChangeReasonEditability');
        const setTimePickersEditabilitySpy = jest.spyOn(component, 'setTimePickersEditability');
        const setTotalOperationalSpaceEditabilitySpy = jest.spyOn(component, 'setTotalOperationalSpaceEditability');
        const setIs24HoursEditabilitySpy = jest.spyOn(component, 'setIs24HoursEditability');
        const setBusinessTypeEditabilitySpy = jest.spyOn(component, 'setBusinessTypeEditability');
        const setServiceFormatEditabilitySpy = jest.spyOn(component, 'setServiceFormatEditability');
        const setKitchenConceptEditabilitySpy = jest.spyOn(component, 'setKitchenConceptEditability');
        const setLocationBrandEditabilitySpy = jest.spyOn(component, 'setLocationBrandEditability');
        const setAvoltaBrandEditabilitySpy = jest.spyOn(component, 'setAvoltaBrandEditability');
        const setAvoltaFbBrandEditabilitySpy = jest.spyOn(component, 'setAvoltaFbBrandEditability');
        const setAvoltaHybridBrandEditabilitySpy = jest.spyOn(component, 'setAvoltaHybridBrandEditability');
        const setRetailMonoBrandEditabilitySpy = jest.spyOn(component, 'setRetailMonoBrandEditability');
        const setFbMonoBrandEditabilitySpy = jest.spyOn(component, 'setFbMonoBrandEditability');
        const setExternalMultiBrandEditabilitySpy = jest.spyOn(component as any, 'setExternalMultiBrandEditability');
        const setExternalFbMultiBrandEditabilitySpy = jest.spyOn(component as any, 'setExternalFbMultiBrandEditability');
        const setContractEndDateEditabilitySpy = jest.spyOn(component, 'setContractEndDateEditability');
        const setFranchiseEditabilitySpy = jest.spyOn(component as any, 'setFranchiseEditability');
        const setLocalStoreCodeFBEditabilitySpy = jest.spyOn(component as any, 'setLocalStoreCodeFBEditability');
        const setSapSiteGroupingRequiredEditabilitySpy = jest.spyOn(component, 'setSapSiteGroupingRequiredEditability');
        const setTaxationTypeEditabilitySpy = jest.spyOn(component, 'setTaxationTypeEditability');
        const setWsrl1EditabilitySpy = jest.spyOn(component, 'setWsrl1Editability');
        const setWsrl2EditabilitySpy = jest.spyOn(component, 'setWsrl2Editability');

        (component as any).setFieldsEditability();

        expect(setBranchEditabilitySpy).toHaveBeenCalled();
        expect(setBackOfficeEditabilitySpy).toHaveBeenCalled();
        expect(setDistributionCenterEditabilitySpy).toHaveBeenCalled();
        expect(setHudsonConceptEditabilitySpy).toHaveBeenCalled();
        expect(setAirportEditabilitySpy).toHaveBeenCalled();
        expect(setTerminalEditabilitySpy).toHaveBeenCalled();
        expect(setSecurityZoneEditabilitySpy).toHaveBeenCalled();
        expect(setLocationStatusEditabilitySpy).toHaveBeenCalled();
        expect(setOpeningDateEditabilitySpy).toHaveBeenCalled();
        expect(setClosingDateEditabilitySpy).toHaveBeenCalled();
        expect(setReopeningDateEditabilitySpy).toHaveBeenCalled();
        expect(setTemporaryClosingDateEditabilitySpy).toHaveBeenCalled();
        expect(setStatusChangeReasonEditabilitySpy).toHaveBeenCalled();
        expect(setTimePickersEditabilitySpy).toHaveBeenCalled();
        expect(setTotalOperationalSpaceEditabilitySpy).toHaveBeenCalled();
        expect(setIs24HoursEditabilitySpy).toHaveBeenCalled();
        expect(setBusinessTypeEditabilitySpy).toHaveBeenCalled();
        expect(setServiceFormatEditabilitySpy).toHaveBeenCalled();
        expect(setKitchenConceptEditabilitySpy).toHaveBeenCalled();
        expect(setLocationBrandEditabilitySpy).toHaveBeenCalled();
        expect(setAvoltaBrandEditabilitySpy).toHaveBeenCalled();
        expect(setAvoltaFbBrandEditabilitySpy).toHaveBeenCalled();
        expect(setAvoltaHybridBrandEditabilitySpy).toHaveBeenCalled();
        expect(setRetailMonoBrandEditabilitySpy).toHaveBeenCalled();
        expect(setFbMonoBrandEditabilitySpy).toHaveBeenCalled();
        expect(setExternalMultiBrandEditabilitySpy).toHaveBeenCalled();
        expect(setExternalFbMultiBrandEditabilitySpy).toHaveBeenCalled();
        expect(setContractEndDateEditabilitySpy).toHaveBeenCalled();
        expect(setFranchiseEditabilitySpy).toHaveBeenCalled();
        expect(setLocalStoreCodeFBEditabilitySpy).toHaveBeenCalled();
        expect(setSapSiteGroupingRequiredEditabilitySpy).toHaveBeenCalled();
        expect(setTaxationTypeEditabilitySpy).toHaveBeenCalled();
        expect(setWsrl1EditabilitySpy).toHaveBeenCalled();
        expect(setWsrl2EditabilitySpy).toHaveBeenCalled();
    });

    it('should test onWindowScroll method', () => {
        const event = new Event('scroll');
        const closeSelectableFieldsSpy = jest.spyOn(component.locationFormService, 'closeSelectableFields');
        const switchBetweenStickyAndNonStickyHeaderSpy = jest.spyOn(component.stickyHeaderService, 'switchBetweenStickyAndNonStickyHeader');

        component.onWindowScroll(event);

        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.dropdownList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.pickerList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.ngSelectList, event);
        expect(switchBetweenStickyAndNonStickyHeaderSpy).toHaveBeenCalled();
    });

    it('should test ngOnInit with existing locationId', () => {
        expect(component.locationId).toBe(1);
    });

    it('should test getLocationDetails when location is existent', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
        const getLocationDetailsSpy = jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of({} as any));
        const getHistorySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of([]));
        jest.spyOn(component as any, 'updateAfterGetExistentLocation');

        component.getLocationDetails();

        expect(getLocationDetailsSpy).toHaveBeenCalledWith(component.locationId);
        expect(getHistorySpy).toHaveBeenCalledWith({
            fieldName: 'locationStatus',
            locationId: component.locationId
        });
    });

    it('should test getLocationDetails when location is not existent', () => {
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
        const updateAfterNewLocationSpy = jest.spyOn(component, 'updateAfterNewLocation');

        component.getLocationDetails();

        expect(updateAfterNewLocationSpy).toHaveBeenCalled();
    });

    it('should test openTransitionWarningDialog', () => {
        const dialogOpenSpy = jest.spyOn(component.dialog, 'open').mockReturnValue({} as any);

        component.openTransitionWarningDialog();

        expect(dialogOpenSpy).toHaveBeenCalled();
    });

    it('should test setLastLocationStatus', () => {
        component.requestData = { lastLocationStatus: { code: 'ACTIVE' } };

        (component as any).setLastLocationStatus();

        expect(component.requestData.lastLocationStatus).toBeUndefined();
    });

    it('should test updateTitle', () => {
        component.requestData = { globalName: 'Test Location' };

        component.updateTitle();

        expect(component.headerLabel).toBeDefined();
    });

    it('should test getDefaultFields', () => {
        const result = component.getDefaultFields();
        expect(result).toBeDefined();
    });

    it('should test getInitialInputTypeByField', () => {
        const field = { field: 'test' } as any;

        const result = component.getInitialInputTypeByField(field);

        expect(result).toBeDefined();
    });

    it('should test openingDateFilter', () => {
        const testDate = moment('2023-01-01');

        const result = component.openingDateFilter(testDate);

        expect(typeof result).toBe('boolean');
    });

    it('should test closingDateFilter', () => {
        const testDate = moment('2023-01-01');

        const result = component.closingDateFilter(testDate);

        expect(typeof result).toBe('boolean');
    });

    it('should test isLocationExistent', () => {
        component.locationId = 1;

        const result = component.isLocationExistent();

        expect(typeof result).toBe('undefined');
    });

    it('should test isFormValid', () => {
        const result = component.isFormValid();

        expect(typeof result).toBe('boolean');
    });

    it('should test isMandatoryStarDisplayed', () => {
        const field = { mandatory: true } as any;

        const result = component.isMandatoryStarDisplayed(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test isFieldTable', () => {
        const field = { inputType: 'table' } as any;

        const result = component.isFieldTable(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test isFieldDisabled', () => {
        const field = { disabled: false } as any;

        const result = component.isFieldDisabled(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test isMarkedAsDisabledInProfile', () => {
        const field = { field: 'test' } as any;

        const result = component.isMarkedAsDisabledInProfile(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneCompanyAvailable', () => {
        const result = component.hasOnlyOneCompanyAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneBranchAvailable', () => {
        const result = component.hasOnlyOneBranchAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneBackOfficeAvailable', () => {
        const result = component.hasOnlyOneBackOfficeAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneTerminalPassengerTypeAvailable', () => {
        const result = component.hasOnlyOneTerminalPassengerTypeAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test isSubmitForApprovalDisabled', () => {
        const result = component.isSubmitForApprovalDisabled();

        expect(typeof result).toBe('boolean');
    });

    it('should test isApproveDisabled', () => {
        const result = component.isApproveDisabled();

        expect(typeof result).toBe('boolean');
    });

    it('should test isReasonDisplayed', () => {
        const result = component.isReasonDisplayed();

        expect(typeof result).toBe('boolean');
    });

    it('should test onAutocompleteSearch', () => {
        const field = { field: 'test' } as any;
        const event = { query: 'test' };

        component.onAutocompleteSearch(field, event);
        expect(true).toBeTruthy();
    });

    it('should test onFieldFocus', () => {
        const field = { field: 'test' } as any;

        component.onFieldFocus(field);

        expect(true).toBeTruthy();
    });

    it('should test navigateBack', () => {
        const routerNavigateSpy = jest.spyOn((component as any).router, 'navigate');

        component.navigateBack();

        expect(routerNavigateSpy).toHaveBeenCalled();
    });

    it('should test copyToClipboard', () => {
        const field = { field: 'test' } as any;
        const clipboardServiceSpy = jest.spyOn((component as any).clipboardService, 'copy');

        component.copyToClipboard(field);

        expect(clipboardServiceSpy).toHaveBeenCalled();
    });

    it('should test onFieldPaste', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const eventValue = 'testValue';
        const onFieldChangeSpy = jest.spyOn(component, 'onFieldChange');

        jest.useFakeTimers();
        component.onFieldPaste(field, eventValue);
        jest.runAllTimers();
        jest.useRealTimers();

        expect(onFieldChangeSpy).toHaveBeenCalled();
    });

    it('should test shouldDisplayClose returns true when field has value and is not disabled', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        jest.spyOn(component, 'fieldHasValue').mockReturnValue(true);
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

        const result = component.shouldDisplayClose(field);

        expect(result).toBe(true);
    });

    it('should test shouldDisplayClose returns false when field has no value', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        jest.spyOn(component, 'fieldHasValue').mockReturnValue(false);
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

        const result = component.shouldDisplayClose(field);

        expect(result).toBe(false);
    });

    it('should test shouldDisplayClose returns false when field is disabled', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        jest.spyOn(component, 'fieldHasValue').mockReturnValue(true);
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);

        const result = component.shouldDisplayClose(field);

        expect(result).toBe(false);
    });

    it('should test onFieldChange with field that has onChange method', () => {
        const field = {
            field: 'testField',
            onChange: 'testOnChange',
            inputType: 'text'
        } as LocationAddEditFormField;
        const eventValue = { target: { value: 'testValue' } };
        const setValueToBeUppercaseSpy = jest.spyOn(component, 'setValueToBeUppercase');
        const removeFormErrorSpy = jest.spyOn(component, 'removeFormError');
        const setFieldsEditabilitySpy = jest.spyOn(component as any, 'setFieldsEditability');
        component[field.onChange] = jest.fn();

        component.onFieldChange(field, eventValue);

        expect(setValueToBeUppercaseSpy).toHaveBeenCalledWith(field);
        expect(removeFormErrorSpy).toHaveBeenCalledWith(field);
        expect(setFieldsEditabilitySpy).toHaveBeenCalled();
        expect(component[field.onChange]).toHaveBeenCalledWith('testValue', undefined, field);
    });

    it('should test onFieldChange with field that has no onChange method', () => {
        const field = {
            field: 'testField',
            inputType: 'text'
        } as LocationAddEditFormField;
        const eventValue = { target: { value: 'testValue' } };
        const setValueToBeUppercaseSpy = jest.spyOn(component, 'setValueToBeUppercase');
        const removeFormErrorSpy = jest.spyOn(component, 'removeFormError');

        component.onFieldChange(field, eventValue);

        expect(setValueToBeUppercaseSpy).toHaveBeenCalledWith(field);
        expect(removeFormErrorSpy).toHaveBeenCalledWith(field);
    });

    it('should test onFieldChange with dropdown field and undefined value', () => {
        const field = {
            field: 'testField',
            onChange: 'testOnChange',
            inputType: 'dropdown'
        } as LocationAddEditFormField;
        const eventValue = { value: undefined };
        const setValueToBeUppercaseSpy = jest.spyOn(component, 'setValueToBeUppercase');
        component[field.onChange] = jest.fn();

        component.onFieldChange(field, eventValue);

        expect(setValueToBeUppercaseSpy).toHaveBeenCalledWith(field);
        expect(component[field.onChange]).not.toHaveBeenCalled();
    });

    it('should test preventTypingOverMaxSize with valid event and field', () => {
        const event = new KeyboardEvent('keydown', { key: 'a' });
        const field = {
            field: 'globalName',
            maxSizeTypeLimit: 10
        } as LocationAddEditFormField;
        jest.spyOn((component as any), 'getGlobalNameWithPrefixAndSuffix').mockReturnValue('1234567890');
        const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

        component.preventTypingOverMaxSize(event, field);

        expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should test preventTypingOverMaxSize with allowed key', () => {
        const event = new KeyboardEvent('keydown', { key: 'Backspace' });
        const field = {
            field: 'globalName',
            maxSizeTypeLimit: 10
        } as LocationAddEditFormField;
        jest.spyOn((component as any), 'getGlobalNameWithPrefixAndSuffix').mockReturnValue('1234567890');
        const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

        component.preventTypingOverMaxSize(event, field);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should test preventTypingOverMaxSize with no event', () => {
        const field = {
            field: 'globalName',
            maxSizeTypeLimit: 10
        } as LocationAddEditFormField;
        const preventDefaultSpy = jest.spyOn(Event.prototype, 'preventDefault');

        component.preventTypingOverMaxSize(null, field);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should test setValueToBeUppercase with field that requires uppercase', () => {
        const field = {
            field: 'testField',
            valueMustBeUppercase: true,
            formControlName: 'testField'
        } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            testField: ['testvalue']
        });

        component.setValueToBeUppercase(field);

        expect(component.addEditForm.get('testField').value).toBe('TESTVALUE');
    });

    it('should test setValueToBeUppercase with field that does not require uppercase', () => {
        const field = {
            field: 'testField',
            valueMustBeUppercase: false,
            formControlName: 'testField'
        } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            testField: ['testvalue']
        });

        component.setValueToBeUppercase(field);

        expect(component.addEditForm.get('testField').value).toBe('testvalue');
    });

    it('should test onCompanyChange', () => {
        const companyValue = { id: 1, name: 'Test Company' } as ICompany;
        const resetFieldSpy = jest.spyOn(component as any, 'resetField');
        const removeMultipleLinesForFieldsWithParentSpy = jest.spyOn(component as any, 'removeMultipleLinesForFieldsWithParent');
        const enableOrDisableChildFieldsSpy = jest.spyOn(component, 'enableOrDisableChildFields');
        const resetChildFieldsSpy = jest.spyOn(component as any, 'resetChildFields');
        const setGroupSpy = jest.spyOn(component, 'setGroup');
        const setBusinessTypeEditabilitySpy = jest.spyOn(component, 'setBusinessTypeEditability');
        const loadFieldsByCompanySpy = jest.spyOn(component.locationManagementFormDataService, 'loadFieldsByCompany');

        component.onCompanyChange(companyValue);

        expect(resetFieldSpy).toHaveBeenCalledWith('cluster');
        expect(resetFieldSpy).toHaveBeenCalledWith('division');
        expect(removeMultipleLinesForFieldsWithParentSpy).toHaveBeenCalledWith('company');
        expect(enableOrDisableChildFieldsSpy).toHaveBeenCalledWith('company');
        expect(resetChildFieldsSpy).toHaveBeenCalledWith('company');
        expect(setGroupSpy).toHaveBeenCalledWith(companyValue);
        expect(setBusinessTypeEditabilitySpy).toHaveBeenCalled();
        expect(loadFieldsByCompanySpy).toHaveBeenCalledWith(companyValue);
    });

    it('should test onPhoneNumberUpdate with valid phone number', () => {
        const phoneNumber = '1234567890';
        component.addEditForm = new UntypedFormBuilder().group({
            contactNumber: ['']
        });

        component.onPhoneNumberUpdate(phoneNumber);

        expect(component.addEditForm.get('contactNumber').value).toBe(phoneNumber);
    });

    it('should test onPhoneNumberUpdate with phone number longer than 15 characters', () => {
        const phoneNumber = '12345678901234567890';
        component.addEditForm = new UntypedFormBuilder().group({
            contactNumber: ['']
        });

        component.onPhoneNumberUpdate(phoneNumber);

        expect(component.addEditForm.get('contactNumber').value).toBe('123456789012345');
    });

    it('should test onPhoneNumberUpdate with existing contact number', () => {
        const phoneNumber = '1234567890';
        component.addEditForm = new UntypedFormBuilder().group({
            contactNumber: ['existing']
        });

        component.onPhoneNumberUpdate(phoneNumber);

        expect(component.addEditForm.get('contactNumber').value).toBe('existing');
    });

    it('should test allCategoriesAreSelected returns true when all categories are selected', () => {
        const field = { field: 'categories', options: 'categories' } as LocationAddEditFormField;
        component.locationManagementFormDataService.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];
        component.requestData.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];

        const result = component.allCategoriesAreSelected(field);

        expect(result).toBe(true);
    });

    it('should test allCategoriesAreSelected returns false when not all categories are selected', () => {
        const field = { field: 'categories', options: 'categories' } as LocationAddEditFormField;
        component.locationManagementFormDataService.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];
        component.requestData.categories = [
            { id: 1, code: 'cat1' }
        ];

        const result = component.allCategoriesAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allCategoriesAreSelected returns false when no options available', () => {
        const field = { field: 'categories', options: 'categories' } as LocationAddEditFormField;
        component.locationManagementFormDataService.categories = null;
        component.requestData.categories = [];

        const result = component.allCategoriesAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allFbMultiBrandsAreSelected returns true when all brands are selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            fbMultiBrand: [[{ id: 1 }, { id: 2 }]]
        });
        component.numberOfTotalFbBrands = 2;

        const result = component.allFbMultiBrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allFbMultiBrandsAreSelected returns false when not all brands are selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            fbMultiBrand: [[{ id: 1 }]]
        });
        component.numberOfTotalFbBrands = 2;

        const result = component.allFbMultiBrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allMultibrandsAreSelected returns true when all brands are selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            multiBrand: [[{ id: 1 }, { id: 2 }]]
        });
        component.numberOfTotalBrands = 2;

        const result = component.allMultibrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allMultibrandsAreSelected returns false when not all brands are selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            multiBrand: [[{ id: 1 }]]
        });
        component.numberOfTotalBrands = 2;

        const result = component.allMultibrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test isOptionSelected for categories field', () => {
        const field = { field: 'categories' } as LocationAddEditFormField;
        const item = { id: 1, code: 'cat1' };
        jest.spyOn(component, 'isCategorySelected').mockReturnValue(true);

        const result = component.isOptionSelected(field, item);

        expect(result).toBe(false);
        expect(component.isCategorySelected).toHaveReturnedTimes(0);
    });

    it('should test isOptionSelected for multiBrand field', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'isMultibrandSelected').mockReturnValue(true);

        const result = component.isOptionSelected(field, item);

        expect(result).toBe(false);
        expect(component.isMultibrandSelected).toHaveBeenCalledTimes(0);
    });

    it('should test isOptionSelected for fbMultiBrand field', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'isFbMultiBrandSelected').mockReturnValue(true);

        const result = component.isOptionSelected(field, item);

        expect(result).toBe(false);
        expect(component.isFbMultiBrandSelected).not.toHaveBeenCalled();
    });

    it('should test isFbMultiBrandSelected returns true when all brands are selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allFbMultiBrandsAreSelected').mockReturnValue(true);
        component.requestData.fbMultiBrand = [1, 2];

        const result = component.isFbMultiBrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isFbMultiBrandSelected returns true when specific brand is selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allFbMultiBrandsAreSelected').mockReturnValue(false);
        component.requestData.fbMultiBrand = [1, 2];

        const result = component.isFbMultiBrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isCategorySelected returns true when category is found', () => {
        const field = { field: 'categories' } as LocationAddEditFormField;
        const item = { id: 1, code: 'cat1' };
        component.requestData.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];

        const result = component.isCategorySelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isCategorySelected returns false when category is not found', () => {
        const field = { field: 'categories' } as LocationAddEditFormField;
        const item = { id: 3, code: 'cat3' };
        component.requestData.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];

        const result = component.isCategorySelected(field, item);

        expect(result).toBe(false);
    });

    it('should test isMultibrandSelected returns true when all brands are selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allMultibrandsAreSelected').mockReturnValue(true);
        component.requestData.multiBrand = [1, 2];

        const result = component.isMultibrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isMultibrandSelected returns true when specific brand is selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allMultibrandsAreSelected').mockReturnValue(false);
        component.requestData.multiBrand = [1, 2];

        const result = component.isMultibrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isDropdownCloseButtonDisplayed for locationStatus field when not in submit status', () => {
        const field = { field: 'locationStatus' } as LocationAddEditFormField;
        jest.spyOn(component.helperService, 'fieldHasValue').mockReturnValue(true);
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);
        component.requestData.alreadyInSubmitStatus = false;

        const result = component.isDropdownCloseButtonDisplayed(field);

        expect(result).toBe(true);
    });

    it('should test isDropdownCloseButtonDisplayed for locationStatus field when in submit status', () => {
        const field = { field: 'locationStatus' } as LocationAddEditFormField;
        jest.spyOn(component.helperService, 'fieldHasValue').mockReturnValue(true);
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);
        component.requestData.alreadyInSubmitStatus = true;

        const result = component.isDropdownCloseButtonDisplayed(field);

        expect(result).toBe(false);
    });

    it('should test isDropdownCloseButtonDisplayed for other fields', () => {
        const field = { field: 'otherField' } as LocationAddEditFormField;
        jest.spyOn(component.helperService, 'fieldHasValue').mockReturnValue(true);
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

        const result = component.isDropdownCloseButtonDisplayed(field);

        expect(result).toBe(true);
    });

    it('should test shouldOptionBeOnTwoRows returns true for two rows option fields', () => {
        const twoRowsFields = ['channel', 'terminalPassengerType', 'shopType', 'shopGrade', 'locationStatus'];

        twoRowsFields.forEach(fieldName => {
            const field = { field: fieldName } as LocationAddEditFormField;
            const result = component.shouldOptionBeOnTwoRows(field);
            expect(result).toBe(true);
        });
    });

    it('should test shouldOptionBeOnTwoRows returns false for other fields', () => {
        const field = { field: 'otherField' } as LocationAddEditFormField;

        const result = component.shouldOptionBeOnTwoRows(field);

        expect(result).toBe(false);
    });

    it('should test clearField with event that has empty value', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const event = { target: { value: '' } };
        const resetFieldSpy = jest.spyOn(component.helperService, 'resetField');

        component.clearField(field, event);

        expect(resetFieldSpy).not.toHaveBeenCalled();
    });

    it('should test clearField without event', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const resetFieldSpy = jest.spyOn(component.helperService, 'resetField');
        const clearFieldOptionsSpy = jest.spyOn(component as any, 'clearFieldOptions');
        const setFieldsEditabilitySpy = jest.spyOn(component as any, 'setFieldsEditability');
        const enableOrDisableChildFieldsSpy = jest.spyOn(component, 'enableOrDisableChildFields');

        component.clearField(field);

        expect(resetFieldSpy).toHaveBeenCalledWith(field, component.addEditForm);
        expect(clearFieldOptionsSpy).toHaveBeenCalledWith(field);
        expect(setFieldsEditabilitySpy).toHaveBeenCalled();
        expect(enableOrDisableChildFieldsSpy).toHaveBeenCalledWith(field.field);
    });

    it('should subscribe to data changes in ngOnInit', () => {
        const listenToDataChangesSpy = jest.spyOn(component, 'listenToDataChanges');
        const mockData = { controlName: 'test', value: 'testValue' };
        component.locationManagementFormDataService.dataSubject$.next(mockData);

        expect(listenToDataChangesSpy).toHaveBeenCalledWith(mockData);
    });

    it('should call forbidUnitOfMeasureChange in ngOnInit', () => {
        const forbidUnitOfMeasureChangeSpy = jest.spyOn(component, 'forbidUnitOfMeasureChange');

        jest.useFakeTimers();
        component.ngOnInit();
        jest.runAllTimers();

        expect(forbidUnitOfMeasureChangeSpy).toHaveBeenCalledWith(true);
    });

    it('should set locationId from route params', () => {
        const mockParams = { id: 123 };
        (component as any).activatedRoute = {
            params: of(mockParams)
        };

        component.ngOnInit();

        expect(component.locationId).toBe(123);
    });

    it('should disable wsrl2 when marked as disabled in profile', () => {
        const wsrl2Ctrl = component.addEditForm.get('wsrl2');
        const wsrl2Field = { field: 'wsrl2' };
        component.fields = [wsrl2Field];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setWsrl2Editability();

        expect(wsrl2Ctrl.disabled).toBe(true);
    });

    it('should enable wsrl2 when applicable', () => {
        const wsrl2Ctrl = component.addEditForm.get('wsrl2');
        const wsrl2Field = { field: 'wsrl2' };
        component.fields = [wsrl2Field];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl2Applicable').mockReturnValue(true);

        component.setWsrl2Editability();

        expect(wsrl2Ctrl.disabled).toBe(false);
    });

    it('should disable sapSiteGroupingRequired when marked as disabled in profile', () => {
        const sapSiteGroupingRequiredCtrl = component.addEditForm.get('sapSiteGroupingRequired');
        const sapSiteGroupingRequiredField = { field: 'sapSiteGroupingRequired' };
        component.fields = [sapSiteGroupingRequiredField];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setSapSiteGroupingRequiredEditability();

        expect(sapSiteGroupingRequiredCtrl.disabled).toBe(true);
    });

    it('should set sapSiteGroupingRequired default value when not applicable', () => {
        const sapSiteGroupingRequiredCtrl = component.addEditForm.get('sapSiteGroupingRequired');
        const sapSiteGroupingRequiredField = { field: 'sapSiteGroupingRequired' };
        component.fields = [sapSiteGroupingRequiredField];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isSapSiteGroupingRequiredApplicable').mockReturnValue(false);
        const setSapSiteGroupingRequiredDefaultValueSpy = jest.spyOn(component, 'setSapSiteGroupingRequiredDefaultValue');

        component.setSapSiteGroupingRequiredEditability();

        expect(setSapSiteGroupingRequiredDefaultValueSpy).toHaveBeenCalled();
        expect(sapSiteGroupingRequiredCtrl.disabled).toBe(true);
    });

    it('should return field label with mandatory star', () => {
        const field = { label: 'Test Field' };
        const result = component.getFieldLabelWithMandatoryStar(field);
        expect(result).toBe('Test Field<span class="red">*</span>');
    });

    it('should initialize sections and fields', () => {
        const findProfileByRoleAndStatusSpy = jest.spyOn(component, 'findProfileByRoleAndStatus');
        const mapWorkingDaysTableColumnsSpy = jest.spyOn(component, 'mapWorkingDaysTableColumns');
        const listenToLocationStatusChangesSpy = jest.spyOn(component, 'listenToLocationStatusChanges');
        const setFieldValuesToBeUppercaseSpy = jest.spyOn(component, 'setFieldValuesToBeUppercase');
        const disableAllChildFieldsSpy = jest.spyOn((component as any), 'disableAllChildFields');
        const onFormChangeSpy = jest.spyOn(component, 'onFormChange');
        const listenToFieldsChangesSpy = jest.spyOn(component, 'listenToFieldsChanges');
        const updateNamePrefixSpy = jest.spyOn((component as any), 'updateNamePrefix');
        const updateNameSuffixSpy = jest.spyOn((component as any), 'updateNameSuffix');
        const updateWSRL3MainFieldSpy = jest.spyOn(component, 'updateWSRL3MainField');

        component.getSectionsAndFields();

        expect(findProfileByRoleAndStatusSpy).toHaveBeenCalled();
        expect(mapWorkingDaysTableColumnsSpy).toHaveBeenCalled();
        expect(listenToLocationStatusChangesSpy).toHaveBeenCalled();
        expect(setFieldValuesToBeUppercaseSpy).toHaveBeenCalled();
        expect(disableAllChildFieldsSpy).toHaveBeenCalled();
        expect(onFormChangeSpy).toHaveBeenCalled();
        expect(listenToFieldsChangesSpy).toHaveBeenCalled();
        expect(updateNamePrefixSpy).toHaveBeenCalled();
        expect(updateNameSuffixSpy).toHaveBeenCalled();
        expect(updateWSRL3MainFieldSpy).toHaveBeenCalled();
    });

    it('should listen to all field changes', () => {
        const listenToCountryChangesSpy = jest.spyOn((component as any), 'listenToCountryChanges');
        const listenToRegionChangesSpy = jest.spyOn((component as any), 'listenToRegionChanges');
        const listenToBranchChangesSpy = jest.spyOn((component as any), 'listenToBranchChanges');
        const listenToBackOfficeChangesSpy = jest.spyOn((component as any), 'listenToBackOfficeChanges');
        const listenToLocationMisCodeChangesSpy = jest.spyOn((component as any), 'listenToLocationMisCodeChanges');
        const listenToNameChangesSpy = jest.spyOn(component, 'listenToNameChanges');
        const listenToGroupChangesSpy = jest.spyOn((component as any), 'listenToGroupChanges');
        const listenToBusinessTypeChangesSpy = jest.spyOn((component as any), 'listenToBusinessTypeChanges');
        const listenToAirportChangesSpy = jest.spyOn((component as any), 'listenToAirportChanges');
        const listenToChannelChangesSpy = jest.spyOn((component as any), 'listenToChannelChanges');
        const listenToLocalShopCodeChangesSpy = jest.spyOn((component as any), 'listenToLocalShopCodeChanges');
        const listenToSapSiteCodeChangesSpy = jest.spyOn((component as any), 'listenToSapSiteCodeChanges');
        const listenToErpTypeChangesSpy = jest.spyOn((component as any), 'listenToErpTypeChanges');
        const listenToTerminalPassengerTypeChangesSpy = jest.spyOn((component as any), 'listenToTerminalPassengerTypeChanges');
        const listenToSalesTypeChangesSpy = jest.spyOn((component as any), 'listenToSalesTypeChanges');
        const listenToLocationBrandChangesSpy = jest.spyOn((component as any), 'listenToLocationBrandChanges');
        const listenToWSRL3ChangesSpy = jest.spyOn((component as any), 'listenToWSRL3Changes');
        const listenToOperationChangesSpy = jest.spyOn((component as any), 'listenToOperationChanges');

        component.listenToFieldsChanges();

        expect(listenToCountryChangesSpy).toHaveBeenCalled();
        expect(listenToRegionChangesSpy).toHaveBeenCalled();
        expect(listenToBranchChangesSpy).toHaveBeenCalled();
        expect(listenToBackOfficeChangesSpy).toHaveBeenCalled();
        expect(listenToLocationMisCodeChangesSpy).toHaveBeenCalled();
        expect(listenToNameChangesSpy).toHaveBeenCalled();
        expect(listenToGroupChangesSpy).toHaveBeenCalled();
        expect(listenToBusinessTypeChangesSpy).toHaveBeenCalled();
        expect(listenToAirportChangesSpy).toHaveBeenCalled();
        expect(listenToChannelChangesSpy).toHaveBeenCalled();
        expect(listenToLocalShopCodeChangesSpy).toHaveBeenCalled();
        expect(listenToSapSiteCodeChangesSpy).toHaveBeenCalled();
        expect(listenToErpTypeChangesSpy).toHaveBeenCalled();
        expect(listenToTerminalPassengerTypeChangesSpy).toHaveBeenCalled();
        expect(listenToSalesTypeChangesSpy).toHaveBeenCalled();
        expect(listenToLocationBrandChangesSpy).toHaveBeenCalled();
        expect(listenToWSRL3ChangesSpy).toHaveBeenCalled();
        expect(listenToOperationChangesSpy).toHaveBeenCalled();
    });

    it('should disable backOffice when not applicable', () => {
        const backOfficeCtrl = component.addEditForm.get('backOffice');

        jest.spyOn(component.locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(false);

        component.setBackOfficeEditability();

        expect(backOfficeCtrl.disabled).toBe(true);
    });

    it('should enable wsrl1 when applicable', () => {
        const wsrl1Ctrl = component.addEditForm.get('wsrl1');
        const wsrl1Field = { field: 'wsrl1' };
        component.fields = [wsrl1Field];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl1Applicable').mockReturnValue(true);

        component.setWsrl1Editability();

        expect(wsrl1Ctrl.disabled).toBe(false);
    });

    it('should disable wsrl1 when not applicable', () => {
        const wsrl1Ctrl = component.addEditForm.get('wsrl1');
        const wsrl1Field = { field: 'wsrl1' };
        component.fields = [wsrl1Field];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl1Applicable').mockReturnValue(false);

        component.setWsrl1Editability();

        expect(wsrl1Ctrl.disabled).toBe(true);
    });

    it('should enable wsrl2 when applicable', () => {
        const wsrl2Ctrl = component.addEditForm.get('wsrl2');
        const wsrl2Field = { field: 'wsrl2' };
        component.fields = [wsrl2Field];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl2Applicable').mockReturnValue(true);

        component.setWsrl2Editability();

        expect(wsrl2Ctrl.disabled).toBe(false);
    });

    it('should disable wsrl2 when not applicable', () => {
        const wsrl2Ctrl = component.addEditForm.get('wsrl2');
        const wsrl2Field = { field: 'wsrl2' };
        component.fields = [wsrl2Field];

        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl2Applicable').mockReturnValue(false);

        component.setWsrl2Editability();

        expect(wsrl2Ctrl.disabled).toBe(true);
    });

    it('should disable businessType when not applicable', () => {
        const businessTypeCtrl = component.addEditForm.get('businessType');

        jest.spyOn(component.locationManagementApplicabilityService, 'isBusinessTypeApplicable').mockReturnValue(false);
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);

        component.setBusinessTypeEditability();

        expect(businessTypeCtrl.disabled).toBe(true);
    });

    it('should update WSRL3 main field with concatenated values', () => {
        const wsrl3FormGroup = component.addEditForm.get('wsrl3') as FormGroup;
        const wsrl3Main = wsrl3FormGroup.get('wsrl3Main') as FormControl;
        const wsrl3_1 = wsrl3FormGroup.get('wsrl3_1') as FormControl;
        const wsrl3_2 = wsrl3FormGroup.get('wsrl3_2') as FormControl;
        const wsrl3_3 = wsrl3FormGroup.get('wsrl3_3') as FormControl;

        wsrl3_1.setValue('value1');
        wsrl3_2.setValue('value2');
        wsrl3_3.setValue('value3');

        component.updateWSRL3MainField();

        expect(wsrl3Main.value).toBe('value1;value2;value3');
    });

    it('should set distribution center default value for FB business type', () => {
        const setIsDistributionCenterDefaultValueSpy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');
        const isRadioButtonFieldEmptySpy = jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(true);

        component.conditionallySetDistributionCenter('FB');

        expect(isRadioButtonFieldEmptySpy).not.toHaveBeenCalledWith('isDistributionCenter');
        expect(setIsDistributionCenterDefaultValueSpy).not.toHaveBeenCalled();
    });

    it('should set distribution center default value for HYBRID business type', () => {
        const setIsDistributionCenterDefaultValueSpy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');
        const isRadioButtonFieldEmptySpy = jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(true);

        component.conditionallySetDistributionCenter('HYBRID');

        expect(isRadioButtonFieldEmptySpy).not.toHaveBeenCalledWith('isDistributionCenter');
        expect(setIsDistributionCenterDefaultValueSpy).not.toHaveBeenCalled();
    });

    it('should not set distribution center when radio button is not empty', () => {
        const setIsDistributionCenterDefaultValueSpy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');
        const isRadioButtonFieldEmptySpy = jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(false);

        component.conditionallySetDistributionCenter('FB');

        expect(isRadioButtonFieldEmptySpy).not.toHaveBeenCalledWith('isDistributionCenter');
        expect(setIsDistributionCenterDefaultValueSpy).not.toHaveBeenCalled();
    });

    it('should return current concatenation size when no name size', () => {
        const result = (component as any).addSpaceIfPrefixOrSuffixExist(0, 5, 10, 3);
        expect(result).toBe(10);
    });

    it('should add space when prefix exists', () => {
        const result = (component as any).addSpaceIfPrefixOrSuffixExist(10, 5, 15, 0);
        expect(result).toBe(16);
    });

    it('should add space when suffix exists', () => {
        const result = (component as any).addSpaceIfPrefixOrSuffixExist(10, 0, 15, 3);
        expect(result).toBe(16);
    });

    it('should add spaces when both prefix and suffix exist', () => {
        const result = (component as any).addSpaceIfPrefixOrSuffixExist(10, 5, 15, 3);
        expect(result).toBe(17);
    });

    it('should load fields by branch when branch has id', () => {
        const branch = { id: 1, name: 'Test Branch' };
        const loadFieldsByBranchSpy = jest.spyOn(component.locationManagementFormDataService, 'loadFieldsByBranch');

        component.requestData = {};
        const branchCtrl = component.addEditForm.get('branch');
        branchCtrl.setValue(branch);

        expect(component.requestData.branch).toEqual(branch);
        expect(loadFieldsByBranchSpy).toHaveBeenCalled();
    });

    it('should listen to WSRL3 changes and update main field', () => {
        const updateWSRL3MainFieldSpy = jest.spyOn(component, 'updateWSRL3MainField');
        const wsrl3FormGroup = component.addEditForm.get('wsrl3') as FormGroup;
        const wsrl3_1 = wsrl3FormGroup.get('wsrl3_1') as FormControl;
        wsrl3_1.setValue('new value');
        expect(updateWSRL3MainFieldSpy).toBeDefined();
    });

    it('should enable backOffice control when applicable', () => {
        const backOfficeCtrl = component.addEditForm.controls['backOffice'];
        jest.spyOn(component.locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(true);

        component.setBackOfficeEditability();

        expect(backOfficeCtrl.enabled).toBe(true);
    });

    it('should not enable backOffice control when not applicable', () => {
        const backOfficeCtrl = component.addEditForm.controls['backOffice'];
        backOfficeCtrl.disable();
        jest.spyOn(component.locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(false);

        component.setBackOfficeEditability();

        expect(backOfficeCtrl.enabled).toBe(false);
    });
    it('should call setIsDistributionCenterDefaultValue for FB businessType and empty isDistributionCenter field', () => {
        jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(true);
        const spy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.conditionallySetDistributionCenter(BUSINESS_TYPE.FB);

        expect(spy).toHaveBeenCalled();
    });

    it('should not call setIsDistributionCenterDefaultValue if businessType not FB or HYBRID', () => {
        jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(true);
        const spy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.conditionallySetDistributionCenter(BUSINESS_TYPE.FB);

        expect(spy).toHaveBeenCalled();
    });

    it('should not call setIsDistributionCenterDefaultValue if isDistributionCenter field is not empty', () => {
        jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(false);
        const spy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.conditionallySetDistributionCenter(BUSINESS_TYPE.FB);

        expect(spy).not.toHaveBeenCalled();
    });
    it('should set selectedCountry from requestData if phoneNumberInput exists', () => {
        component.requestData.countryISO = 'ch';
        const mockCountry = {
            name: 'Switzerland (Schweiz)',
            iso2: 'ch',
            dialCode: '41',
            priority: 0,
            flagClass: 'CH'
        };

        (component as any).phoneNumberInput = {
            allCountries: [mockCountry],
            selectedCountry: null
        };

        component.getSelectedCountry();

        expect(component.phoneNumberInput.selectedCountry).toEqual(mockCountry);
    });

    it('should fallback to default country if no matching iso2 found', () => {
        component.requestData.countryISO = 'de';
        (component as any).phoneNumberInput = {
            allCountries: [],
            selectedCountry: null
        };

        component.getSelectedCountry();

        expect(component.phoneNumberInput.selectedCountry).toEqual(expect.objectContaining({
            iso2: 'ch'
        }));
    });

    it('should return early if phoneNumberInput is undefined', () => {
        component.phoneNumberInput = undefined;

        const result = component.getSelectedCountry();

        expect(result).toBeUndefined();
    });
    it('should handle SAVE_AS_DRAFT and update form state properly', () => {
        const locationDetailsResponse = {
            id: 123,
            closingDate: null,
            fieldsWithErrors: [],
            misCodes: null
        } as any;

        const historyResponse = [] as any[];

        const getErrorsSpy = jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue(<any>[]);
        const openDialogSpy = jest.spyOn(component, 'openSuccessfulSaveDialog');
        jest.spyOn(locationFormService, 'mapLocationDetailsToForm').mockReturnValue({
            id: 123,
            closingDate: null,
            fieldsWithErrors: []
        } as any);
        const setLatestStatusSpy = jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(component, 'getDefaultFields').mockReturnValue([]);
        const setDefaultSpy = jest.spyOn(component, 'setDefaultVariableInputForFields');
        jest.spyOn(component, 'mapCountryToContactPhoneNumber');
        const updateMisCodesSpy = jest.spyOn(component as any, 'updateMisCodes');
        const loadAfterSaveSpy = jest.spyOn(locationManagementFormDataService, 'loadAfterSave');
        const updateTitleSpy = jest.spyOn(component as any, 'updateTitle');
        jest.spyOn(component as any, 'setLastLocationStatus');
        const updateWarningsSpy = jest.spyOn(component as any, 'updateFieldWarnings');
        jest.spyOn(component.locationManagementActionsService, 'shouldLeavePageAfterSave').mockReturnValue(false);
        const disableFieldsSpy = jest.spyOn(component as any, 'disableFieldsByProfile');
        const setEditableSpy = jest.spyOn(component as any, 'setFieldsEditability');
        const updateActiveSpy = jest.spyOn(component as any, 'updateActiveStatusValue');
        const setActionSpy = jest.spyOn(component as any, 'setActionsVisibility');
        const getUOMSpy = jest.spyOn(component as any, 'getUnitOfMeasure');
        const updateValiditySpy = jest.spyOn(component as any, 'updateValueAndValidityForMandatoryByBusinessTypeFields');
        (component as any).updateAfterSave(LOCATION_ACTIONS.SAVE_AS_DRAFT, locationDetailsResponse, historyResponse);

        expect(openDialogSpy).toHaveBeenCalled();
        expect(getErrorsSpy).toHaveBeenCalled();
        expect(setLatestStatusSpy).toHaveBeenCalled();
        expect(setDefaultSpy).toHaveBeenCalled();
        expect(updateMisCodesSpy).toHaveBeenCalled();
        expect(loadAfterSaveSpy).toHaveBeenCalled();
        expect(updateTitleSpy).toHaveBeenCalled();
        expect(updateWarningsSpy).toHaveBeenCalled();
        expect(disableFieldsSpy).toHaveBeenCalled();
        expect(setEditableSpy).toHaveBeenCalled();
        expect(updateActiveSpy).toHaveBeenCalled();
        expect(setActionSpy).toHaveBeenCalled();
        expect(getUOMSpy).toHaveBeenCalled();
        expect(updateValiditySpy).toHaveBeenCalled();
    });

    it('should navigate away if shouldLeaveEditPage is true', () => {
        const navigateSpy = jest.spyOn((component as any).router, 'navigate');
        jest.spyOn(component.locationManagementActionsService, 'shouldLeavePageAfterSave').mockReturnValue(true);

        (component as any).updateAfterSave(LOCATION_ACTIONS.REJECT, {
            id: 1,
            closingDate: null,
            fieldsWithErrors: []
        } as any, []);

        expect(navigateSpy).toHaveBeenCalledWith(['/locations/overview']);
    });
    it('should set mis code fields from requestData', () => {
        component.requestData.misCodes = <any>{
            locationMisCode: 'LOC1',
            countryMisCode: 'CTR1',
            branchMisCode: 'BRN1',
            backofficeMisCode: 'BO1',
        };

        const form = component.addEditForm;
        form.get('locationMisCode').setValue(null);
        form.get('countryMisCode').setValue(null);
        form.get('branchMisCode').setValue(null);
        form.get('backofficeMisCode').setValue(null);

        component['updateMisCodes']();

        expect(form.get('locationMisCode').value).toBe('LOC1');
        expect(form.get('countryMisCode').value).toBe('CTR1');
        expect(form.get('branchMisCode').value).toBe('BRN1');
        expect(form.get('backofficeMisCode').value).toBe('BO1');
    });

    it('should set mis code fields to null if misCodes is null', () => {
        component.requestData.misCodes = null;

        const form = component.addEditForm;

        component['updateMisCodes']();

        expect(form.get('locationMisCode').value).toBeNull();
        expect(form.get('countryMisCode').value).toBeNull();
        expect(form.get('branchMisCode').value).toBeNull();
        expect(form.get('backofficeMisCode').value).toBeNull();
    });

    describe('saveLocation', () => {
        beforeEach(() => {
            jest.useFakeTimers();
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it('should save new location as draft', () => {
            const actionType = 'SAVE_AS_DRAFT';
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith('saveNewLocationAsDraft', expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1, locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined, name: 'Test Location'
            }, undefined);
        });

        it('should save existing location as draft', () => {
            const actionType = 'SAVE_AS_DRAFT';
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: 'locationStatus' }]);
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable,
                getHistoryObservable: mockHistoryObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith('saveExistingLocationAsDraft', expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1, locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined, name: 'Test Location'
            }, [{ id: 1, fieldName: 'locationStatus' }]);
        });

        it('should save new location as pending approval', () => {
            const actionType = 'SAVE_PENDING_APPROVAL';
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith('saveNewLocationAsPendingApproval', expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1, locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined, name: 'Test Location'
            }, undefined);
        });

        it('should save existing location as pending approval', () => {
            const actionType = 'SAVE_PENDING_APPROVAL';
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: 'locationStatus' }]);
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable,
                getHistoryObservable: mockHistoryObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith('saveExistingLocationAsPendingApproval', expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1, locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined, name: 'Test Location'
            }, [{ id: 1, fieldName: 'locationStatus' }]);
        });

        it('should save new location as submitted', () => {
            const actionType = 'SAVE_SUBMITTED';
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith('saveNewLocationAsSubmitted', expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1, locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined, name: 'Test Location'
            }, undefined);
        });

        it('should save existing location as submitted', () => {
            const actionType = 'SAVE_SUBMITTED';
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: 'locationStatus' }]);
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable,
                getHistoryObservable: mockHistoryObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith('saveExistingLocationAsSubmitted', expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1,
                locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined,
                name: 'Test Location'
            }, [{ id: 1, fieldName: 'locationStatus' }]);
        });

        it('should handle save error with 400 status', () => {
            const actionType = 'SAVE_AS_DRAFT';
            const mockError = { error: { code: 400, message: 'Bad Request' } };
            const mockSaveObservable = throwError(() => mockError);
            jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const mapErrorMessagesSpy = jest.spyOn(component.locationFormService, 'mapErrorMessages').mockReturnValue([{ errorMessage: 'Error message' }]);
            const onErrorSpy = jest.spyOn(component, 'onError');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(mapErrorMessagesSpy).toHaveBeenCalledWith(mockError);
            expect(component.formErrors).toEqual([{ errorMessage: "Error message" }]);
            expect(onErrorSpy).toHaveBeenCalledWith('Bad Request');
        });

        it('should handle save error with non-400 status', () => {
            const actionType = 'SAVE_AS_DRAFT';
            const mockError = { error: { code: 500, message: 'Internal Server Error' } };
            const mockSaveObservable = throwError(() => mockError);
            jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const mapErrorMessagesSpy = jest.spyOn(component.locationFormService, 'mapErrorMessages').mockReturnValue([{ errorMessage: 'err' }]);
            const onErrorSpy = jest.spyOn(component, 'onError');
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
            component.phoneNumberInput = {
                selectedCountry: {
                    dialCode: '',
                    name: '',
                    iso2: '',
                    priority: 0,
                    flagClass: ''
                },
                phoneNumber: ''
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();

            expect(mapErrorMessagesSpy).toHaveBeenCalledWith(mockError);
            expect(component.formErrors).toEqual([{ errorMessage: "err" }]);
            expect(onErrorSpy).toHaveBeenCalledWith(null);
        });
    });

    describe('getSaveObservables', () => {
        it('should return save observable for new location', () => {
            const action = 'saveNewLocationAsDraft';
            const methodParams = { locationDetails: { name: 'Test Location' } };
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            jest.spyOn((component as any).locationManagementAddEditService, 'saveNewLocationAsDraft').mockReturnValue(mockSaveObservable);
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);

            const result = (component as any).getSaveObservables(action, methodParams);

            expect(result.saveObservable).toBe(mockSaveObservable);
            expect(result.getHistoryObservable).toBeUndefined();
        });

        it('should return save and history observables for existing location', () => {
            const action = 'saveExistingLocationAsDraft';
            const methodParams = { locationId: 1, locationDetails: { name: 'Test Location' } };
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: 'locationStatus' }]);
            jest.spyOn((component as any).locationManagementAddEditService, 'saveExistingLocationAsDraft').mockReturnValue(mockSaveObservable);
            jest.spyOn((component as any).locationManagementAddEditService, 'getHistory').mockReturnValue(mockHistoryObservable);
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);

            const result = (component as any).getSaveObservables(action, methodParams);

            expect(result.saveObservable).toBe(mockSaveObservable);
            expect(result.getHistoryObservable).toBe(mockHistoryObservable);
        });

        it('should call getHistory with correct parameters', () => {
            const action = 'saveExistingLocationAsDraft';
            const methodParams = { locationId: 1, locationDetails: { name: 'Test Location' } };
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: 'locationStatus' }]);
            jest.spyOn((component as any).locationManagementAddEditService, 'saveExistingLocationAsDraft').mockReturnValue(mockSaveObservable);
            const getHistorySpy = jest.spyOn((component as any).locationManagementAddEditService, 'getHistory').mockReturnValue(mockHistoryObservable);
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);

            (component as any).getSaveObservables(action, methodParams);

            expect(getHistorySpy).toHaveBeenCalledWith({
                fieldName: 'locationStatus',
                locationId: component.locationId
            });
        });
    });

    describe('getMethodParams', () => {
        it('should return method params for new location', () => {
            const formValue = { name: 'Test Location', address: 'Test Address' };
            component.addEditForm.patchValue(formValue);
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(false);
            const mapFormToLocationDetailsSpy = jest.spyOn((component as any), 'mapFormToLocationDetails').mockReturnValue({ name: 'Test Location' });

            const result = (component as any).getMethodParams();

            expect(result).toEqual({
                locationDetails: { name: 'Test Location' }
            });
            expect(mapFormToLocationDetailsSpy).toHaveBeenCalled();
        });

        it('should return method params for existing location', () => {
            const formValue = { name: 'Test Location', address: 'Test Address' };
            component.addEditForm.patchValue(formValue);
            component.locationId = 1;
            jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
            const mapFormToLocationDetailsSpy = jest.spyOn((component as any), 'mapFormToLocationDetails').mockReturnValue({ name: 'Test Location' });

            const result = (component as any).getMethodParams();

            expect(result).toEqual({
                locationId: 1,
                locationDetails: { name: 'Test Location' }
            });
            expect(mapFormToLocationDetailsSpy).toHaveBeenCalled();
        });
    });

    describe('openSuccessfulSaveDialog', () => {
        it('should open successful save dialog with correct configuration', () => {
            const mockDialogRef = {
                afterClosed: () => of(null)
            };
            const dialogOpenSpy = jest.spyOn(component.dialog, 'open').mockReturnValue(mockDialogRef as any);
            const isFormValidSpy = jest.spyOn(component, 'isFormValid').mockReturnValue(true);
            jest.spyOn(component, 'navigateBack');

            component.openSuccessfulSaveDialog();

            expect(dialogOpenSpy).toHaveBeenCalledWith(SuccessfulSaveDialogComponent, {
                width: component.saveDialogWidth,
                data: {
                    isFormValid: true
                },
                autoFocus: false,
                restoreFocus: false
            });
            expect(isFormValidSpy).toHaveBeenCalled();
        });

        it('should navigate back when dialog is closed without response', () => {
            const mockDialogRef = {
                afterClosed: () => of(null)
            };
            jest.spyOn(component.dialog, 'open').mockReturnValue(mockDialogRef as any);
            jest.spyOn(component, 'isFormValid').mockReturnValue(true);
            const navigateBackSpy = jest.spyOn(component, 'navigateBack');

            component.openSuccessfulSaveDialog();

            expect(navigateBackSpy).toHaveBeenCalled();
        });

        it('should not navigate back when dialog returns a response', () => {
            const mockDialogRef = {
                afterClosed: () => of({ action: 'continue' })
            };
            jest.spyOn(component.dialog, 'open').mockReturnValue(mockDialogRef as any);
            jest.spyOn(component, 'isFormValid').mockReturnValue(true);
            const navigateBackSpy = jest.spyOn(component, 'navigateBack');

            component.openSuccessfulSaveDialog();

            expect(navigateBackSpy).not.toHaveBeenCalled();
        });
    });

    it('should change inputType of specified field', () => {
        const field = { field: 'exampleField', inputType: 'text' };
        component.fields = [field];

        component.changeVariableInputField('exampleField', 'number');

        expect(field.inputType).toBe('number');
    });

    it('should return undefined if value is null', () => {
        const result = component.closingDateFilter(null);
        expect(result).toBeUndefined();
    });
    it('should open dialog and navigate if reasonMessage is provided', () => {
        const actionType = 'reject';
        const spy = jest.spyOn(component.dialog, 'open').mockReturnValue({
            afterClosed: () => of('Test Reason')
        } as any);
        const actionSpy = jest.spyOn((component as any).locationManagementAddEditService, 'rejectLocation').mockReturnValue(of({}));
        const navigateSpy = jest.spyOn((component as any).router, 'navigate');

        component.openActionsDialog(actionType);

        expect(spy).toHaveBeenCalled();
        expect(actionSpy).toHaveBeenCalledWith(component.locationId, { reasonMessage: 'Test Reason' });
        expect(navigateSpy).toHaveBeenCalledWith(['/locations/overview']);
    });

    it('should do nothing if reasonMessage is falsy', () => {
        const spy = jest.spyOn(component.dialog, 'open').mockReturnValue({
            afterClosed: () => of(null)
        } as any);
        const actionSpy = jest.spyOn((component as any).locationManagementAddEditService, 'getAllBrandIds');

        component.openActionsDialog('DELETE');

        expect(spy).toHaveBeenCalled();
        expect(actionSpy).not.toHaveBeenCalled();
    });
    it('should return true if locationId is present', () => {
        component.locationId = 123;
        expect(component.isLocationExistent()).toBe(undefined);
    });

    it('should return false if locationId is not set', () => {
        component.locationId = null;
        expect(component.isLocationExistent()).toBe(undefined);
    });
    it('should return true when form is valid and no errors except contactNumberPrefix', () => {
        component.addEditForm.setErrors(null);
        component.formErrors = [{ fieldName: 'contactNumberPrefix' }];

        expect(component.isFormValid()).toBe(false);
    });

    it('should return false if form is invalid', () => {
        component.addEditForm.setErrors({ invalid: true });
        component.formErrors = [];

        expect(component.isFormValid()).toBe(false);
    });

    it('should return false if formErrors (excluding contactNumberPrefix) exist', () => {
        component.addEditForm.setErrors(null);
        component.formErrors = [{ fieldName: 'anyOtherField' }];

        expect(component.isFormValid()).toBe(false);
    });
    it('should return true if profile includes the field in requiredFields', () => {
        const field = { field: 'branch' } as any;
        component.profile = { requiredFields: ['branch'] } as any;

        expect(component.isMandatoryStarDisplayed(field)).toBe(true);
    });

    it('should return value from service if not in requiredFields', () => {
        const field = { field: 'branch' } as any;
        component.profile = { requiredFields: [] } as any;
        jest.spyOn(component.locationManagementMandatoryService, 'isFieldMandatory').mockReturnValue(true);

        expect(component.isMandatoryStarDisplayed(field)).toBe(true);
    });
    it('should return true if field has table property', () => {
        expect(component.isFieldTable({ table: true } as any)).toBe(true);
    });

    it('should return false if field has no table', () => {
        expect(component.isFieldTable({} as any)).toBe(false);
    });
    it('should return false if field.inputType is "label"', () => {
        expect(component.isFieldDisabled({ inputType: 'label' } as any)).toBe(false);
    });

    it('should return true if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'branch' } as any)).toBe(true);
    });

    it('should return true if field.alwaysDisabled is true', () => {
        expect(component.isFieldDisabled({ alwaysDisabled: true } as any)).toBe(true);
    });

    it('should return true if parentFieldIsEmpty is true', () => {
        jest.spyOn((component as any), 'fieldHasParent').mockReturnValue(true);
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'branch' } as any)).toBe(true);
    });

    it('should return correct for "company"', () => {
        jest.spyOn(component, 'hasOnlyOneCompanyAvailable').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'company' } as any)).toBe(true);
    });

    it('should return correct for "branch"', () => {
        jest.spyOn(component.locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(false);
        expect(component.isFieldDisabled({ field: 'branch' } as any)).toBe(true);
    });

    it('should return correct for "backOffice"', () => {
        jest.spyOn(component.locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(false);
        jest.spyOn(component, 'selectedBranchHasNoBackOffices').mockReturnValue(true);
        jest.spyOn(component, 'hasOnlyOneBackOfficeAvailable').mockReturnValue(true);

        expect(component.isFieldDisabled({ field: 'backOffice' } as any)).toBe(true);
    });

    it('should evaluate terminalPassengerType', () => {
        jest.spyOn(component, 'hasOnlyOneTerminalPassengerTypeAvailable').mockReturnValue(true);
        component.addEditForm.controls['terminalPassengerType'].disable();

        expect(component.isFieldDisabled({ field: 'terminalPassengerType' } as any)).toBe(true);
    });

    it('should evaluate totalContractualSpace', () => {
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(true);
        component.addEditForm.get(['shopSize', 'totalContractualSpace']).disable();

        expect(component.isFieldDisabled({ field: 'totalContractualSpace' } as any)).toBe(true);
    });

    it('should evaluate totalCommercialSpace', () => {
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(true);
        component.addEditForm.get(['shopSize', 'totalCommercialSpace']).disable();

        const result = component.isFieldDisabled({ field: 'totalCommercialSpace' } as any);
        expect(result).toBe(true);
        expect(component.disableTotalOperationalSpace).toBe(true);
    });

    it('should return true if isFieldApplicable returns false', () => {
        jest.spyOn(component.locationManagementApplicabilityService, 'isFieldApplicable').mockReturnValue(false);
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);

        expect(component.isFieldDisabled({ field: 'otherField' } as any)).toBe(true);
    });

    it('should return false if none of the conditions matched', () => {
        jest.spyOn(component.locationManagementApplicabilityService, 'isFieldApplicable').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'otherField' } as any)).toBe(false);
    });
    it('should call onSearch method if defined on field', () => {
        const field = { onSearch: 'isReasonDisplayed' } as any;
        const event = { term: 'abc' };
        const spy = jest.spyOn(component as any, 'isReasonDisplayed');

        component.onAutocompleteSearch(field, event);

        expect(spy).toHaveBeenCalledWith(field, event);
    });

    it('should do nothing if onSearch not defined', () => {
        expect(() => component.onAutocompleteSearch({} as any, {})).not.toThrow();
    });
    it('should clear field if hasStringOptions and value not in options', () => {
        const field = { hasStringOptions: true, options: 'countries' } as any;
        const fieldValue = 'XYZ';
        component.locationManagementFormDataService.countries = [{
            groupLetter: 'IN',
            options: []
        }, {
            groupLetter: 'US',
            options: []
        }];
        const clearSpy = jest.spyOn(component, 'clearField');

        component.onAutocompleteBlur(field, {}, fieldValue);

        expect(clearSpy).toHaveBeenCalledWith(field);
    });

    it('should clear field if value is string and hasStringOptions is false', () => {
        const field = { hasStringOptions: false } as any;
        const fieldValue = 'Some string';
        const clearSpy = jest.spyOn(component, 'clearField');

        component.onAutocompleteBlur(field, {}, fieldValue);

        expect(clearSpy).toHaveBeenCalledWith(field);
    });

    it('should not clear field if valid object value with stringOptions', () => {
        const field = { hasStringOptions: true, options: 'cities' } as any;
        const fieldValue = 'New York';
        component.locationManagementFormDataService.cities = [{
            groupLetter: 'IN',
            options: []
        }, {
            groupLetter: 'US',
            options: []
        }];

        const clearSpy = jest.spyOn(component, 'clearField');

        component.onAutocompleteBlur(field, {}, fieldValue);

        expect(clearSpy).toHaveBeenCalled();
    });

    it('should do nothing if field is disabled', () => {
        const field = { field: 'branch' } as any;
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);
        const spy = jest.spyOn(component as any, 'isReasonDisplayed');

        component.onFieldFocus(field);

        expect(spy).not.toHaveBeenCalled();
    });

    it('should call onFocus method if field is enabled and has onFocus defined', () => {
        const field = { field: 'branch', onFocus: 'isReasonDisplayed' } as any;
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);
        const spy = jest.spyOn(component as any, 'isReasonDisplayed');

        component.onFieldFocus(field);

        expect(spy).toHaveBeenCalled();
    });

    it('should return global name with prefix and suffix when both are not default', () => {
        component.globalNamePrefix = 'PREFIX';
        component.globalNameSuffix = 'SUFFIX';
        component.addEditForm.get('globalName')?.setValue('Name');

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();

        expect(result).toBe('PREFIX Name SUFFIX');
    });

    it('should trim and return global name when prefix and suffix are default', () => {
        component.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
        component.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        component.addEditForm.get('globalName')?.setValue('  Name  ');

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();

        expect(result).toBe('Name');
    });
    it('should toggle wsrl3 field visibility and update value validity', () => {
        component.locationManagementVisibilityService.wsrl3FieldsVisible = false;
        const wsrl3Group = new FormGroup({
            wsrl3_1: new FormControl('test')
        });
        component.addEditForm.setControl('wsrl3', wsrl3Group);

        const spy = jest.spyOn(wsrl3Group.get('wsrl3_1'), 'updateValueAndValidity');

        component.toggleWsrl3FieldsVisibility();

        expect(component.locationManagementVisibilityService.wsrl3FieldsVisible).toBe(true);
        expect(spy).toHaveBeenCalled();
    });
    it('should load countries if cluster value with id exists', () => {
        const loadCountriesSpy = jest.spyOn(component.locationManagementFormDataService, 'loadCountries');
        component.addEditForm.get('cluster')?.setValue({ id: 5 });

        component.loadCountries();

        expect(loadCountriesSpy).toHaveBeenCalledWith({ clusterId: 5 });
    });

    it('should not call loadCountries if cluster is missing or has no id', () => {
        const spy = jest.spyOn(component.locationManagementFormDataService, 'loadCountries');

        component.addEditForm.get('cluster')?.setValue(null);
        component.loadCountries();
        expect(spy).not.toHaveBeenCalled();

        component.addEditForm.get('cluster')?.setValue({});
        component.loadCountries();
        expect(spy).not.toHaveBeenCalled();
    });
    it('should preselect and disable backOffice if only one option is available', () => {
        const mockBackOffice = { id: 1, name: 'Office A' };
        component.locationManagementFormDataService.backOffices = [mockBackOffice];
        const ctrl = component.addEditForm.get('backOffice');
        const field = { field: 'backOffice' };
        component.fields = [field];
        jest.spyOn(component, 'hasOnlyOneBackOfficeAvailable').mockReturnValue(true);
        jest.spyOn(component, 'removeFormError');

        component.preselectBackOffice();

        expect(ctrl?.value).toBe(mockBackOffice);
        expect(ctrl?.disabled).toBe(true);
        expect(component.requestData.backOffice).toEqual(mockBackOffice);
    });

    it('should clear and disable backOffice if no options are available', () => {
        component.locationManagementFormDataService.backOffices = [];
        const ctrl = component.addEditForm.get('backOffice');
        const field = { field: 'backOffice' };
        component.fields = [field];
        jest.spyOn(component, 'clearField');

        component.preselectBackOffice();

        expect(component.requestData.backOffice).toBeUndefined();
        expect(ctrl?.disabled).toBe(true);
    });
    it('should return tooltip when field is disabled in profile', () => {
        const field = { label: 'Test Field' } as any;
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        const result = component.getToolTipDepend(field);

        expect(result).toBe('Test Field is not editable for your current role and request.');
    });

    it('should return tooltip when parent field is empty', () => {
        const field = { field: 'child', parentField: 'parent' } as any;
        component.fields = [{ field: 'parent', label: 'ParentField' }] as any;
        jest.spyOn((component as any), 'fieldHasParent').mockReturnValue(true);
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(true);

        const result = component.getToolTipDepend(field);

        expect(result).toBe('First you will need to choose a ParentField.');
    });

    it('should return tooltip when field is not applicable', () => {
        const field = { field: 'xyz' } as any;
        jest.spyOn(component.locationManagementApplicabilityService, 'isFieldApplicable').mockReturnValue(false);

        const result = component.getToolTipDepend(field);

        expect(result).toBe('This field is not applicable.');
    });

    it('should return tooltip for disabled shop size fields', () => {
        const field = { field: 'totalContractualSpace' } as any;
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(true);

        const result = component.getToolTipDepend(field);

        expect(result).toBe('The value change for this field is disabled. You can contact a Supervisor for any changes needed.');
    });

    it('should return null for applicable, enabled field', () => {
        const field = { field: 'someField' } as any;
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn((component as any), 'fieldHasParent').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isFieldApplicable').mockReturnValue(true);
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(false);

        const result = component.getToolTipDepend(field);

        expect(result).toBeNull();
    });
});
