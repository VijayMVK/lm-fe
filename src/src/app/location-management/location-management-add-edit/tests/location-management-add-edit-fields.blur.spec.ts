import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';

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
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ILocationDetails } from '../../models/location-details.model';
import { ILocationHistory } from '../../models/location-management-response-models';
import { SaveAsDraftTooltipPipe } from '../../utils/location-management-pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from '../../utils/location-management-pipes/save-as-draft.pipe';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { LocationManagementFormDataService } from '../location-management-form-data.service';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';

class MockAccountService {
    identity() {
        return Promise.resolve({ user: 'testUser' });
    }
    getAuthenticationState() {
        return of({ user: 'testUser' });
    }
}

const REQUEST_DATA: ILocationDetails = {
    id: 1,
    airport: {type: {name: 'Airport'}},
    globalName: 'CoreName',
    company: {
        id: 1,
        code: 'ABC',
        region: {},
        subregion: {}
    },
    sapSiteCode: 'MOCKSAPSITECODE',
    localShopCode: 'MockLocalShopCode',
    country: {id: 1, code: 'RO'},
    branch: {id: 1},
    backOffice: {id: 1},
    businessType: 'Hybrid',
    workingDays: [],
    reasonMessages: [],
    fbMultiBrand: [1,3,5]
};

const LOCATION_HISTORY: ILocationHistory[] = [
    {id: 1, updatedBy: 'admin', updatedDate: new Date(), historyField: {history: ''}}
];

describe('LocationManagementAddEditComponent Blur', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let locationFormService: LocationFormService;
    let locationManagementPermissionsService: LocationManagementPermissionsService;
    let locationManagementFormDataService: LocationManagementFormDataService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [LocationManagementAddEditComponent, StatusPipe, SaveAsDraftTooltipPipe, SaveAsDraftPipe, JhiAlertComponent],
            imports: [
                ReactiveFormsModule,
                FormsModule,
                RouterModule,
                MatDialogModule,
                MatTableModule,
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
                LocationManagementFormDataService,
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
                provideHttpClient(),
                provideHttpClientTesting()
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

        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.addEditForm = new FormGroup({
            company: new FormControl(''),
            country: new FormControl(''),
            region: new FormControl(''),
            subregion: new FormControl(''),
            cluster: new FormControl(''),
            division: new FormControl(''),
            branch: new FormControl(''),
            backOffice: new FormControl(''),
            globalCode: new FormControl(''),
            globalCodeSmall: new FormControl(''),
            securityZone: new FormControl(''),
            schengen: new FormControl(''),
            locationMisCode: new FormControl(''),
            multiBrand: new FormControl(''),
            terminalPassengerType: new FormControl(''),
            shopGrade: new FormControl(''),
            taxationType: new FormControl(''),
            channel: new FormControl(''),
            locationStatus: new FormControl(''),
            shopType: new FormControl(''),
            financialShopType: new FormControl(''),
            salesType: new FormControl(''),
            contactNumber: new FormControl(''),
            fbMultiBrand: new FormControl('')
        });
        component.onFormChange();
        component.ngOnInit();
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should prevent onBlurMethod from triggering if mat option is selected ', () => {
        const onAutocompleteBlurSpy: jest.SpyInstance = jest.spyOn(component, 'onAutocompleteBlur');
        const field: LocationAddEditFormField  = {inputType: 'autocomplete'};

        const event = {
            relatedTarget: {
                nodeName: 'MAT-OPTION'
            }
        };
        component.onFieldBlur(field, event, 'value');

        expect(onAutocompleteBlurSpy).not.toHaveBeenCalled();
    });

    it('should call trimSpaceFromField if field input type is text', () => {
        const trimSpacesFromFieldSpy: jest.SpyInstance = jest.spyOn(component, 'trimSpacesFromField').mockImplementation(() => {return 'value'});

        const field: LocationAddEditFormField = {inputType: 'text'};
        const event = {
            target: {
                value: 'value'
            }
        };
        component.onFieldBlur(field, event, 'value');

        expect(trimSpacesFromFieldSpy).toHaveBeenCalled();
    });

    it('should call onBlur method from field', () => {
        const onAutocompleteBlurSpy: jest.SpyInstance = jest.spyOn(component, 'onAutocompleteBlur').mockImplementation(() => {});
        const field: LocationAddEditFormField  = {inputType: 'autocomplete', onBlur: 'onAutocompleteBlur'};

        const event = {
            target: {
                value: 'value'
            }
        };
        jest.useFakeTimers();
        component.onFieldBlur(field, event, 'value');
        jest.runAllTimers();

        expect(onAutocompleteBlurSpy).toHaveBeenCalledWith(field, event, 'value');
    });

    it('should set null value if inputType text and event target value empty', ()=> {
        jest.spyOn(component, 'trimSpacesFromField').mockImplementation(() => {return 'value'});
        const field: LocationAddEditFormField  = {inputType: 'text', formControl: new FormControl()};
        const event = {
            target: {
                value: ''
            }
        };
        component.onFieldBlur(field, event, 'value');

        expect(field.formControl.value).toBeNull();
    });

    it('should set positive value if field prevents negative value', () => {
        const field: LocationAddEditFormField  = {inputType: 'number', formControl: new FormControl(-55), preventNegativeValue: true};
        const event = {
            target: {
                value: ''
            }
        };

        component.onFieldBlur(field, event, -55);

        expect(field.formControl.value).toBe(55);

    });

    it('should set number of digits according to field if field is numeric', () => {
        const field: LocationAddEditFormField  = {inputType: 'number', formControl: new FormControl(55), numberOfDigits: 6};
        const event = {
            target: {
                value: ''
            }
        };

        component.onFieldBlur(field, event, 55);

        expect(field.formControl.value).toEqual('55.000000');
    });

    it('should update the contactNumber form control when a valid phone number is passed', () => {
        const phoneNumber = '123456789';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber);
    });

    it('should set the phone number value when it is empty and a new phone number is passed', () => {
        const phoneNumber = '9876543210';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        contactPhoneControl.setValue('');
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber);
    });

    it('should slice the phone number to 15 characters if the phone number is longer', () => {
        const phoneNumber = '12345678901234567890';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber.slice(0, 15));
    });

    it('should not emit an event when phone number length exceeds 15 characters', () => {
        const phoneNumber = '12345678901234567890';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        const spy = jest.spyOn(contactPhoneControl, 'setValue');
        component.onPhoneNumberUpdate(phoneNumber);
        expect(spy).toHaveBeenCalledWith(phoneNumber.slice(0, 15), { emitEvent: false });
    });

    it('should update the contactNumber form control when a valid phone number is passed', () => {
        const phoneNumber = '123456789';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber);
    });

    it('should set the phone number value when it is empty and a new phone number is passed', () => {
        const phoneNumber = '9876543210';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        contactPhoneControl.setValue('');
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber);
    });

    it('should slice the phone number to 15 characters if the phone number is longer', () => {
        const phoneNumber = '12345678901234567890'; // More than 15 characters
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber.slice(0, 15));
    });

    it('should not emit an event when phone number length exceeds 15 characters', () => {
        const phoneNumber = '12345678901234567890';
        const contactPhoneControl = component.addEditForm.controls['contactNumber'];
        const spy = jest.spyOn(contactPhoneControl, 'setValue');
        component.onPhoneNumberUpdate(phoneNumber);
        expect(spy).toHaveBeenCalledWith(phoneNumber.slice(0, 15), { emitEvent: false });
    });

    it('should update requestData when form values change', () => {
        component.addEditForm.controls['contactNumber'].setValue('123456789');
        expect(component.requestData.contactNumber).toBe('123456789');
    });

    it('should update requestData with the contactNumberPrefix when a country is selected', () => {
        const selectedCountry = { dialCode: '1' };
        component.phoneNumberInput = { selectedCountry } as any;
        component.addEditForm.controls['contactNumber'].setValue('123456789');
        expect(component.requestData.contactNumberPrefix).toBe('+1');
    });

    it('should subscribe to form changes and update requestData accordingly', () => {
        jest.spyOn(locationManagementFormDataService, 'setRequestData');
        component.addEditForm.controls['contactNumber'].setValue('9876543210');
        expect(locationManagementFormDataService.setRequestData).toHaveBeenCalled();
    });
});