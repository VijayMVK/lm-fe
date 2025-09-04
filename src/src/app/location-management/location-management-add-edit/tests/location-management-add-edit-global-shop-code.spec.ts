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
import { DUFRY_GROUP } from '../../utils/location-management-general.constants';
import { GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP, GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP } from '../../utils/location-management-form-sections/location-management-form-fields.constants';
import { LocationManagementFormDataService } from '../location-management-form-data.service';
import { CFIN_CODE_NOT_ASSIGNED } from 'app/location-management/utils/location-management-messages.constants';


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
let locationManagementFormDataService: LocationManagementFormDataService;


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

describe('LocationManagementAddEditComponent GlobalShopCode', () => {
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
        locationManagementFormDataService = TestBed.inject(LocationManagementFormDataService);


        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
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

    it('should properly set global shop code required field for group dufry', () => {
        component.setGlobalShopCodeRequiredFields(DUFRY_GROUP);
        expect(component.globalShopCodeRequiredFields).toEqual(GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP);
    });

    it('should properly set global shop code required field for group non dufry', () => {
        component.setGlobalShopCodeRequiredFields('NonDufryGroup');
        expect(component.globalShopCodeRequiredFields).toEqual(GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP);
    });

    it('should perform early return if globalShopCodeRequiredFields are empty', () => {
        component.updateGlobalShopCode();
        expect(component.globalShopCodeRequiredFields).toBeUndefined();
    });

    it('should call loadNewGlobalShopCode() when updateGlobalShopCode() and all required fields are complete', () => {
        const loadNewGlobalShopCodeSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService,'loadNewGlobalShopCode');

        component.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP;
        component.updateGlobalShopCode();

        expect(loadNewGlobalShopCodeSpy).toHaveBeenCalled();
    });

    it('should update title when calling updateGlobalShopCode() and not all fields are complete', () => {
        const updateTitleSpy: jest.SpyInstance = jest.spyOn(component, 'updateTitle');

        component.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP;
        component.addEditForm.get('country').reset();
        component.updateGlobalShopCode();

        expect(updateTitleSpy).toHaveBeenCalled();
    });

    describe('updateFieldWarnings', () => {
        beforeEach(() => {
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: false }
                }
            } as any;
        });

        it('should clear all warnings if fieldsWithWarnings is empty and hfmShopCode does not trigger special warning', () => {
            component.requestData = { fieldsWithWarnings: {}, alreadyInSubmitStatus: false };
            component.fields = [
                { field: 'field1', warning: 'Existing warning' },
                { field: 'hfmShopCode', warning: 'Some warning' }
            ];
            component.updateFieldWarnings();
            expect(component.fields[0].warning).toBeNull();
            expect(component.fields[1].warning).toBe('');
        });

        it('should update fields with warnings based on fieldsWithWarnings map', () => {
            component.requestData = {
                fieldsWithWarnings: {
                    field1: 'Warning for field1',
                    field3: 'Warning for field3'
                },
                alreadyInSubmitStatus: false
            };
            component.fields = [
                { field: 'field1', warning: null },
                { field: 'field2', warning: null },
                { field: 'field3', warning: null }
            ];
            component.updateFieldWarnings();
            expect(component.fields[0].warning).toBe('Warning for field1');
            expect(component.fields[1].warning).toBeNull();
            expect(component.fields[2].warning).toBe('Warning for field3');
        });

        it('should handle the case where fields is null or undefined', () => {
            component.requestData = { fieldsWithWarnings: { field1: 'Some warning' }, alreadyInSubmitStatus: false };
            component.fields = null;
            expect(() => component.updateFieldWarnings()).not.toThrow();
        });

        it('should handle the case where requestData is null or undefined and still apply hfmShopCode logic', () => {
            component.requestData = null;
            component.fields = [{ field: 'field1', warning: 'Existing warning' }, { field: 'hfmShopCode', warning: 'warn' }];
            component.updateFieldWarnings();
            expect(component.fields[0].warning).toBeNull();
            expect(component.fields[1].warning).toBe('');
        });

        it('should apply getWarningMessage() if field is hfmShopCode and cfinUnknown is true and alreadyInSubmitStatus is true', () => {
            component.requestData = { fieldsWithWarnings: {}, alreadyInSubmitStatus: true };
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: true }
                }
            } as any;

            component.fields = [{ field: 'hfmShopCode', warning: null }];
            component.updateFieldWarnings();
            expect(component.fields[0].warning).toBe(CFIN_CODE_NOT_ASSIGNED);
        });

        it('should apply empty warning for hfmShopCode if cfinUnknown is false', () => {
            component.requestData = { fieldsWithWarnings: {}, alreadyInSubmitStatus: true };
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: false }
                }
            } as any;

            component.fields = [{ field: 'hfmShopCode', warning: null }];
            component.updateFieldWarnings();
            expect(component.fields[0].warning).toBe('');
        });

        it('should prefer fieldsWithWarnings over getWarningMessage if both present', () => {
            component.requestData = {
                fieldsWithWarnings: { hfmShopCode: 'Custom warning' },
                alreadyInSubmitStatus: true
            };
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: true }
                }
            } as any;

            component.fields = [{ field: 'hfmShopCode', warning: null }];
            component.updateFieldWarnings();
            expect(component.fields[0].warning).toBe('Custom warning');
        });
    });
});