import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormBuilder } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { LocationManagementAddEditService } from '../location-management-add-edit.service';
import { LocationFormService } from '../../utils/location-form.service';
import { LocationManagementOptionsEditabilityService } from '../../utils/location-management-options-editability.service';
import { LocationManagementPermissionsService } from '../../utils/location-management-permissions.service';
import { LocationManagementVisibilityService } from '../../utils/location-management-visibility.service';
import { LocationManagementHistoryDialogService } from '../../location-management-history-dialog/location-management-history-dialog.service';
import { LocationManagementActionsService } from '../../utils/location-management-actions.service';
import { LocationManagementApplicabilityService } from '../../utils/location-management-applicability.service';
import { LocationManagementTrackByService } from '../../utils/location-management-track-by.service';
import { LocationSizePanelService } from '../../location-size-overview/components/location-size-overview-right-panel/location-size-panel.service';
import { UnitsOfMeasureBroadcastService } from '../../units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from '../../units-of-measure/units-of-measure.service';
import { StickyHeaderService } from '../../utils/sticky-header.service';
import { UnitConversionPipe } from '../../utils/unit-conversion.pipe';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ClipboardService } from 'ngx-clipboard';
import { ApplicationInsightsService } from '../../utils/services/application-insights.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { StatusPipe } from '../../utils/status.pipe';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatMenuModule } from '@angular/material/menu';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faReply, faTrashAlt, faSave } from '@fortawesome/free-solid-svg-icons';
import { NgxScrollTopModule } from 'ngx-scrolltop';
import { MatTooltipModule } from '@angular/material/tooltip';
import { JhiAlertComponent } from '../../utils/services/alert/alert.component';
import { USER_ROLE_TYPES } from '../../utils/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ILocationDetails } from '../../models/location-details.model';
import { ILocationHistory } from '../../models/location-management-response-models';
import { SaveAsDraftTooltipPipe } from '../../utils/location-management-pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from '../../utils/location-management-pipes/save-as-draft.pipe';
import { LOCATION_CHARACTERISTICS_SECTION } from '../../utils/location-management-form-sections/location-characteristics-section';
import { LocationManagementTotalOperationDialogComponent } from '../location-management-total-operation-dialog/location-management-total-operation-dialog.component';
import { TransitionWarningDialogComponent } from 'app/location-management/transition-warning-dialog/transition-warning-dialog.component';
import { LOCATION_STATUS } from 'app/location-management/utils/location-management-form.constants';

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

describe('LocationManagementAddEditComponent Fields Change', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let dialogMock: any;

    beforeEach(async () => {
        dialogMock = {
            open: jest.fn().mockReturnValue({
                afterClosed: jest.fn().mockReturnValue(of({ requestData: { mockData: 'test' } })),
            }),
        };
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
                { provide: AccountService, useClass: MockAccountService },
                { provide: MatDialog, useValue: dialogMock }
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


        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        component.ngOnInit();
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should remove error from regular field', () => {
        const contactEmailField: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'contactEmail');

        const event = { target: { value: 'adrian.ciurea@dufry.com' } };

        component.formErrors = [
            {
                fieldName: 'contactEmail',
                errorMessage: 'Email is invalid.'
            }
        ];
        component.onFieldChange(contactEmailField, event);

        expect(component.formErrors).toEqual([]);
    });

    it('should remove error from gpsInformation latitude when onFieldChange() triggered', () => {
        const gpsInformationMainField: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'gpsInformation');
        const latitudeField: LocationAddEditFormField = gpsInformationMainField.subFields.find(f => f.field === 'gpsLat');
        const event = { target: { value: '55' } };


        component.formErrors = [
            {
                fieldName: 'gpsLat',
                errorMessage: 'Latitude should be between -90 and 90 degrees.'
            }
        ];
        component.onFieldChange(latitudeField, event);

        expect(component.formErrors).toEqual([]);
    });

    it('should remove error from gpsInformation longitude when onFieldChange() triggered', () => {
        const gpsInformationMainField: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'gpsInformation');
        const longitudeField: LocationAddEditFormField = gpsInformationMainField.subFields.find(f => f.field === 'gpsLong');
        const event = { target: { value: '55' } };


        component.formErrors = [
            {
                fieldName: 'gpsLong',
                errorMessage: 'Longitude should be between -180 and 180 degrees.'
            }
        ];
        component.onFieldChange(longitudeField, event);

        expect(component.formErrors).toEqual([]);
    });

    it('isFieldDisabled should check and return disablity', () => {
        const shopSize: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize');
        const totalCommercialSpaceField: LocationAddEditFormField = shopSize.subFields.find(f => f.field === 'totalCommercialSpace');
        const isDisabled = component.isFieldDisabled(totalCommercialSpaceField);
        expect(isDisabled).toEqual(false);
    });

    it('isFieldDisabled should return disable as true, if isShopSizeDisabled', () => {
        const shopSize: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize');
        const totalCommercialSpaceField: LocationAddEditFormField = shopSize.subFields.find(f => f.field === 'totalCommercialSpace');
        const totalCommercialSpaceCtrl = component.addEditForm.controls['shopSize']['controls']['totalCommercialSpace'];
        totalCommercialSpaceCtrl.disable();
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(true);
        const isDisabled = component.isFieldDisabled(totalCommercialSpaceField);
        expect(isDisabled).toEqual(true);
    });

    it('should open the dialog with the correct parameters', () => {
        const fieldMock = {} as any;
        component.requestData = { requestData: { mockData: 'test' }, test: 'data' } as any;
        component.addEditForm = { test: 'form' } as any;
        component.formErrors = [];
        component.unitOfMeasure = 'unit';
        jest.spyOn(component, 'isLocationExistent').mockReturnValue(true);
        component.openTotalOperationDialog(fieldMock);
        expect(dialogMock.open).toHaveBeenCalledWith(LocationManagementTotalOperationDialogComponent, {
            data: {
                field: fieldMock,
                requestData: component.requestData,
                addEditForm: component.addEditForm,
                formErrors: component.formErrors,
                unitOfMeasure: component.unitOfMeasure,
                isLocationExistent: true,
            },
            width: component.inputDialogWidth,
            autoFocus: false,
            restoreFocus: false,
        });
    });

    it('should handle dialog close response', () => {
        jest.spyOn(component, 'openTotalOperationDialog');
        const fieldMock = {} as any;
        component.openTotalOperationDialog(fieldMock);
        expect(dialogMock.open().afterClosed).toBeDefined();
        dialogMock.open().afterClosed().subscribe(response => {
            expect(response).toEqual({ requestData: { mockData: 'test' } });
        });
    });

    it('should remove prefix and suffix if they are not default', () => {
        jest.spyOn(component as any, 'removePrefix').mockImplementation((val: string) => val.replace('prefix-', ''));
        jest.spyOn(component as any, 'removeSuffix').mockImplementation((val: string) => val.replace('-suffix', ''));
        const GLOBAL_NAME_PREFIX_DEFAULT_VALUE = 'DEFAULT_PREFIX';
        const GLOBAL_NAME_SUFFIX_DEFAULT_VALUE = 'DEFAULT_SUFFIX';
        component['globalNamePrefix'] = 'CUSTOM_PREFIX';
        component['globalNameSuffix'] = 'CUSTOM_SUFFIX';
        const control = component['addEditForm'].get('globalName');
        control.setValue('prefix-name-suffix');
        (component as any).removePrefixSuffixLogic();
        expect(component['removePrefix']).toHaveBeenCalledWith('prefix-name-suffix');
        expect(component['removeSuffix']).toHaveBeenCalledWith('name-suffix');
        expect(control.value).toBe('name');
        component['globalNamePrefix'] = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
        component['globalNameSuffix'] = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        control.setValue('prefix-name-suffix');
        (component as any).removePrefixSuffixLogic();
        expect(component['removePrefix']).toHaveBeenCalledTimes(2);
        expect(component['removeSuffix']).toHaveBeenCalledTimes(2);
        expect(control.value).toBe('name');
    });

    it('should return true only when branch is selected, backOffice is not selected, and no backOffices exist', () => {
        component['addEditForm'] = new FormBuilder().group({
            branch: ['branch-1'],
            backOffice: [null]
        });
        component['locationManagementFormDataService'] = <any>{ backOffices: [] };
        expect(component['selectedBranchHasNoBackOffices']()).toBe(true);
        component['addEditForm'].removeControl('branch');
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
        component['addEditForm'].addControl('branch', new FormBuilder().control(null));
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
        component['addEditForm'].get('branch').setValue('branch-1');
        component['addEditForm'].get('backOffice').setValue('backOffice-1');
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
        component['addEditForm'].get('backOffice').setValue(null);
        component['locationManagementFormDataService'].backOffices = ['office-1'] as any;
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
    });

    it('should trim whitespace from localStoreName, handle null and empty string correctly', () => {
        component['addEditForm'] = new FormBuilder().group({
            localStoreName: ['   store name   ']
        });
        component['trimLocalName']();
        expect(component['addEditForm'].get('localStoreName').value).toBe('store name');
        component['addEditForm'].get('localStoreName').setValue('');
        component['trimLocalName']();
        expect(component['addEditForm'].get('localStoreName').value).toBe('');
        component['addEditForm'].get('localStoreName').setValue(null);
        component['trimLocalName']();
        expect(component['addEditForm'].get('localStoreName').value).toBe('');
    });

    it('should return correct boolean based on field conditions', () => {
        const mockFieldLocationStatus = { field: 'locationStatus' } as any;
        const mockFieldOther = { field: 'shopType' } as any;
        const hasValueSpy = jest.spyOn(component.helperService, 'fieldHasValue');
        const isDisabledSpy = jest.spyOn(component, 'isFieldDisabled');
        hasValueSpy.mockReturnValue(true);
        isDisabledSpy.mockReturnValue(false);
        component.requestData = { alreadyInSubmitStatus: false };
        let result = component.isDropdownCloseButtonDisplayed(mockFieldLocationStatus);
        expect(result).toBe(true);
        component.requestData.alreadyInSubmitStatus = true;
        result = component.isDropdownCloseButtonDisplayed(mockFieldLocationStatus);
        expect(result).toBe(false);
        component.requestData.alreadyInSubmitStatus = false;
        result = component.isDropdownCloseButtonDisplayed(mockFieldOther);
        expect(result).toBe(true);
        isDisabledSpy.mockReturnValue(true);
        result = component.isDropdownCloseButtonDisplayed(mockFieldOther);
        expect(result).toBe(false);
    });

    describe('openTransitionWarningDialog', () => {
        it('should open the TransitionWarningDialogComponent with correct config', () => {
            component.requestData = {} as any;
            component.openTransitionWarningDialog();
            expect(dialogMock.open).toHaveBeenCalledWith(TransitionWarningDialogComponent, {
                width: '700px',
                autoFocus: false,
                restoreFocus: false
            });
        });
    });

    describe('checkTransitionWarning', () => {
        it('should open warning dialog if status transitioned from TEMPORARY_CLOSED to OPEN', () => {
            component.requestData = {
                locationStatus: LOCATION_STATUS.OPEN,
                lastLocationStatus:  LOCATION_STATUS.TEMPORARY_CLOSED
            };
            const openDialogSpy = jest.spyOn(component, 'openTransitionWarningDialog');
            component.checkTransitionWarning();
            expect(openDialogSpy).toHaveBeenCalled();
        });

        it('should NOT open dialog if the transition condition is not met', () => {
            component.requestData = {
                locationStatus:  LOCATION_STATUS.EVENT_SHOP,
                lastLocationStatus:  LOCATION_STATUS.TEMPORARY_CLOSED
            };
            const openDialogSpy = jest.spyOn(component, 'openTransitionWarningDialog');
            component.checkTransitionWarning();
            expect(openDialogSpy).not.toHaveBeenCalled();
        });

        it('onLocationStatusChange should call checkTransitionWarning', () => {
            const checkSpy = jest.spyOn(component, 'checkTransitionWarning');
            component.onLocationStatusChange();
            expect(checkSpy).toHaveBeenCalled();
        });
    });
});