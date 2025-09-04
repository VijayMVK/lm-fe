import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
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
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ILocationDetails } from '../../models/location-details.model';
import { ILocationHistory } from '../../models/location-management-response-models';
import { SaveAsDraftTooltipPipe } from '../../utils/location-management-pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from '../../utils/location-management-pipes/save-as-draft.pipe';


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

describe('LocationManagementAddEditComponent', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;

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
        jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);

        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should not prevent typing over max size if the name exceeds max size for globalName', () => {
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        const event: KeyboardEvent = new KeyboardEvent('keydown', {
            key: 'mockKey',
            code: 'mockCode',
        });

        const preventDefaultSpy: jest.SpyInstance = jest.spyOn(event, 'preventDefault');

        component.ngOnInit();
        const globalNameField = component.fields.find(f => f.field === 'globalName');
        component.globalNamePrefix = 'MRV';
        component.globalNameSuffix = 'LOCAL12345';
        component.addEditForm.get('globalName').setValue('ThisIsAGlobalNameThatExceeds40CharactersInOrderToPreventTypingOverMaxValue');
        component.preventTypingOverMaxSize(event, globalNameField);
        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should reset globalNameSuffix if no region is selected when erpTypeChanges', () => {
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('erpType').setValue('GAMMA');
        expect(component.globalNameSuffix).toEqual('MockLocalShopCode');

    });

    it('should update globalName suffix using local site code if region is RE3 when erpType changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:3, code: 'RE3'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('erpType').setValue('GAMMA');
        expect(component.globalNameSuffix).toEqual(localRequestData.localShopCode);

    });

    it('should update globalName suffix using local site code if erp type is not Sap Corporate and region is not RE3 when erpType changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:1, code: 'RE1'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('erpType').setValue('SAP Corporate');
        expect(component.globalNameSuffix).toEqual(localRequestData.sapSiteCode);
    });

    it('should update globalName suffix using local shop code if erp type is not Sap Corporate and region is not RE3 when erpType changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:1, code: 'RE1'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('erpType').setValue('GAMMA');
        expect(component.globalNameSuffix).toEqual(localRequestData.localShopCode);
    });

    it('should reset globalNameSuffix if no region is selected when sapSiteCode changes', () => {
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('sapSiteCode').setValue('sapSiteCodeTrigger');
        expect(component.globalNameSuffix).toEqual('MockLocalShopCode');

    });

    it('should update globalName suffix using local site code if region is RE3 when sapSiteCode changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:3, code: 'RE3'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('sapSiteCode').setValue('sapSiteCodeTrigger');
        expect(component.globalNameSuffix).toEqual(localRequestData.localShopCode);

    });

    it('should update globalName suffix using sap site code if erp type is Sap Corporate when sapSiteCode changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:1, code: 'RE1'};
        localRequestData.erpType = 'SAP Corporate'
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('sapSiteCode').setValue('sapSiteCodeTrigger');
        expect(component.globalNameSuffix).toEqual('sapSiteCodeTrigger');
    });

    it('should update globalName suffix using local site code if erp type is not Sap Corporate and region is not RE3 when sapSiteCode changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:1, code: 'RE1'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('sapSiteCode').setValue('sapSiteCodeTrigger');
        expect(component.globalNameSuffix).toEqual(localRequestData.localShopCode);
    });


    it('should reset globalNameSuffix if no region is selected when localShopCode changes', () => {
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('localShopCode').setValue('localShopCodeTrigger');
        expect(component.globalNameSuffix).toEqual('localShopCodeTrigger');

    });

    it('should update globalName suffix using local site code if region is RE3 when localShopCode changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:3, code: 'RE3'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('localShopCode').setValue('localShopCodeTrigger');
        expect(component.globalNameSuffix).toEqual('localShopCodeTrigger');

    });

    it('should update globalName suffix using sap site code if erp type is Sap Corporate when localShopCode changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:1, code: 'RE1'};
        localRequestData.erpType = 'SAP Corporate'
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('localShopCode').setValue('localShopCodeTrigger');
        expect(component.globalNameSuffix).toEqual(localRequestData.sapSiteCode);
    });

    it('should update globalName suffix using local site code if erp type is not Sap Corporate and region is not RE3 when localShopCode changes', () => {
        let localRequestData = { ...REQUEST_DATA};
        localRequestData.region = {id:1, code: 'RE1'};
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(localRequestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        component.ngOnInit();

        component.addEditForm.get('localShopCode').setValue('localShopCodeTrigger');
        expect(component.globalNameSuffix).toEqual('localShopCodeTrigger');
    });


});