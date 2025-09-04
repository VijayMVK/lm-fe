import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormControl } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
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
import { ILocationHistory, ITransitLocationParams } from '../../models/location-management-response-models';
import { SaveAsDraftTooltipPipe } from '../../utils/location-management-pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from '../../utils/location-management-pipes/save-as-draft.pipe';
import { LocationManagementFormDataService } from '../location-management-form-data.service';
import { BUSINESS_TYPE, LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';

// Mock Services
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

describe('LocationManagementAddEditComponent - conditionallyGetAndPreselect', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementFormDataService: LocationManagementFormDataService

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
            schemas: [NO_ERRORS_SCHEMA],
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

    it('should call all conditionallyGet...AndPreselect methods when listenToFieldsChanges is called', () => {
        const conditionallyGetSchengenOptionsAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSchengenOptionsAndPreselect');
        const conditionallyGetTaxationTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTaxationTypesAndPreselect');
        const conditionallyGetSecurityZonesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect');
        const conditionallyGetSalesTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSalesTypesAndPreselect');
        const conditionallyGetShopGradeAndPreselectSpy = jest.spyOn(component, 'conditionallyGetShopGradeAndPreselect');
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        component.ngOnInit();

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });

        expect(conditionallyGetSchengenOptionsAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetTaxationTypesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetSecurityZonesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetSalesTypesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetShopGradeAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetSchengenOptionsAndPreselect and trigger its if case', () => {
        const loadSchengenOptionsSpy = jest.spyOn(locationManagementFormDataService, 'loadSchengenOptions');

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });

        expect(loadSchengenOptionsSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetTaxationTypesAndPreselect and trigger its if case', () => {
        const loadTaxationTypesSpy = jest.spyOn(locationManagementFormDataService, 'loadTaxationTypes');
        component.addEditForm.get('salesType').setValue('ABC');
        component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });

        expect(loadTaxationTypesSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetBusinessTypeLevel2 and trigger its if case', () => {
        const loadTaxationTypesSpy = jest.spyOn(locationManagementFormDataService, 'loadBusinessTypesLevel2');
        component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
        expect(loadTaxationTypesSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetSecurityZonesAndPreselect and loadSecurityZonesSpy with preslection as true', () => {
        const conditionallyGetSecurityZonesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect');
        const loadSecurityZonesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSecurityZones');
        component.addEditForm.get('terminalPassengerType').setValue('DummyValue');

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });

        expect(conditionallyGetSecurityZonesAndPreselectSpy).toHaveBeenCalled();
        expect(loadSecurityZonesSpy).toHaveBeenCalledWith(component.addEditForm, '', true);
    });

    it('should call conditionallyGetSecurityZonesAndPreselect and loadSecurityZonesSpy with preslection as false', () => {
        const conditionallyGetSecurityZonesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect');
        const loadSecurityZonesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSecurityZones');
        component.addEditForm.get('terminalPassengerType').setValue('DummyValue');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE3' });
        expect(conditionallyGetSecurityZonesAndPreselectSpy).toHaveBeenCalled();
        expect(loadSecurityZonesSpy).toHaveBeenCalledWith(component.addEditForm, '', false);
    });

    it('should call loadHybridTypes when hybrid type is applicable and hybridTypeCtrl has no value', () => {
        const hybridFlagValue = 'HYBRID_FLAG';
        const hybridFlagCtrl = new FormControl(hybridFlagValue);
        const hybridTypeCtrl = new FormControl(null);

        component.addEditForm.setControl('hybridFlag', hybridFlagCtrl);
        component.addEditForm.setControl('hybridType', hybridTypeCtrl);

        jest.spyOn(component['locationManagementApplicabilityService'], 'isHybridTypeApplicable').mockReturnValue(true);
        const loadHybridTypesSpy = jest.spyOn(component['locationManagementFormDataService'], 'loadHybridTypes');

        component['requestData'] = {};
        component.conditionallyGetHybridTypesAndPreselect();

        expect(component['locationManagementApplicabilityService'].isHybridTypeApplicable)
            .toHaveBeenCalledWith(component['requestData'], component.addEditForm);
        expect(loadHybridTypesSpy).toHaveBeenCalledWith(hybridFlagValue, '');
    });

    it('should not call loadHybridTypes when hybrid type is not applicable', () => {
        const hybridFlagCtrl = new FormControl('HYBRID_FLAG');
        const hybridTypeCtrl = new FormControl(null);

        component.addEditForm.setControl('hybridFlag', hybridFlagCtrl);
        component.addEditForm.setControl('hybridType', hybridTypeCtrl);

        jest.spyOn(component['locationManagementApplicabilityService'], 'isHybridTypeApplicable').mockReturnValue(false);
        const loadHybridTypesSpy = jest.spyOn(component['locationManagementFormDataService'], 'loadHybridTypes');

        component['requestData'] = {};
        component.conditionallyGetHybridTypesAndPreselect();

        expect(loadHybridTypesSpy).not.toHaveBeenCalled();
    });

    it('should call conditionallyGetSalesTypeAndPreselect and trigger its if case', () => {
        const conditionallyGetSalesTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSalesTypesAndPreselect');
        const loadSalesTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSalesTypes');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });

        expect(conditionallyGetSalesTypesAndPreselectSpy).toHaveBeenCalled();
        expect(loadSalesTypesSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetSalesTypesAndPreselect when onLocationTypeChange is called', () => {
        const conditionallyGetSalesTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSalesTypesAndPreselect');

        component.onLocationTypeChange();

        expect(conditionallyGetSalesTypesAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetOperationsAndPreselect and trigger its if case', () => {
        const conditionallyGetOperationsAndPreselectSpy = jest.spyOn(component, 'conditionallyGetOperationsAndPreselect');
        const loadOperationsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadOperations');
        component.requestData.country = null;
        component.addEditForm.get('country').setValue({ id: 1, code: 'IND' });
        expect(conditionallyGetOperationsAndPreselectSpy).toHaveBeenCalled();
        expect(loadOperationsSpy).toHaveBeenCalled();
    });

    it('conditionallyGetOperationsAndPreselect should call loadOperations', () => {
        const loadOperationsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadOperations').mockImplementation();
        component.requestData = { id: 1, country: { id: 12 } };
        const operationParam = { countryId: 12, query: '' };
        component.conditionallyGetOperationsAndPreselect();
        expect(loadOperationsSpy).toHaveBeenCalledWith(operationParam);
    });
    it('should call conditionallyGetTerminalsAndPreselect and trigger its if case', () => {
        const conditionallyGetTerminalsAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTerminalsAndPreselect');
        component.addEditForm.get('airport').setValue({ id: 1, code: 'IND' });
        expect(conditionallyGetTerminalsAndPreselectSpy).toHaveBeenCalled();
    });

    it('conditionallyGetTerminalsAndPreselect should call parentFieldIsEmpty', () => {
        const parentFieldIsEmptySpy: jest.SpyInstance = jest.spyOn(component, 'parentFieldIsEmpty');
        jest.spyOn(locationManagementFormDataService, 'loadTerminalsByAirport').mockImplementation();
        component.addEditForm.get('country').setValue({ id: 1, code: 'IND' });
        component.addEditForm.get('operation').setValue({ id: 1, code: 'IND' });
        component.addEditForm.get('airport').setValue({ id: 1, code: 'IND' });
        component.addEditForm.get('terminal').setValue(null);
        component.requestData = { id: 1, country: { id: 12 }, operation: { id: 1 }, airport: {id: 1} };
        component.conditionallyGetTerminalsAndPreselect();
        expect(parentFieldIsEmptySpy).toHaveBeenCalled();
        expect(locationManagementFormDataService.loadTerminalsByAirport).toHaveBeenCalled();
    });

    it('should call conditionallyGetTransitLocationAndPreselect and trigger its if case', () => {
        const conditionallyGetTransitLocationAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTransitLocationAndPreselect');
        const loadAirportsByCountryAndOperationSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadAirportsByCountryAndOperation');
        component.addEditForm.get('operation').setValue({ id: 1, code: 'IND' });
        expect(conditionallyGetTransitLocationAndPreselectSpy).toHaveBeenCalled();
        expect(loadAirportsByCountryAndOperationSpy).toHaveBeenCalled();
    });

    it('conditionallyGetTransitLocationAndPreselect should call loadAirportsByCountryAndOperation', () => {
        const loadAirportsByCountryAndOperationSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadAirportsByCountryAndOperation').mockImplementation();
        component.addEditForm.get('operation').setValue({ id: 1, code: 'IND' });
        component.requestData = { id: 1, country: { id: 12 }, operation: { id: 1 } };
        const transitLocationParam: ITransitLocationParams = { countryId: 12, operationId: 1, query: '' };
        component.conditionallyGetTransitLocationAndPreselect();
        expect(loadAirportsByCountryAndOperationSpy).toHaveBeenCalledWith(transitLocationParam);
    });

    it('should call conditionallyGetCitiesAndPreselect and trigger its if case', () => {
        const conditionallyGetCitiesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetCitiesAndPreselect');
        const loadCitiesByCountrySpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadCitiesByCountry');
        component.requestData.country = null;
        component.addEditForm.get('country').setValue({ id: 1, code: 'IND' });
        expect(conditionallyGetCitiesAndPreselectSpy).toHaveBeenCalled();
        expect(loadCitiesByCountrySpy).toHaveBeenCalled();
    });

    it('conditionallyGetCitiesAndPreselect should call loadCitiesByCountry', () => {
        const loadCitiesByCountrySpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadCitiesByCountry').mockImplementation();
        component.requestData = { id: 1, country: { id: 12 } };
        const cityParam = { countryId: 12, locationId: 1 };
        component.conditionallyGetCitiesAndPreselect();
        expect(loadCitiesByCountrySpy).toHaveBeenCalledWith(cityParam);
    });

    it('should call conditionallyGetShopGradeAndPreselect when onLocationTypeChange is called', () => {
        const conditionallyGetShopGradeAndPreselectSpy = jest.spyOn(component, 'conditionallyGetShopGradeAndPreselect');
        component.onLocationTypeChange();
        expect(conditionallyGetShopGradeAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetLocationBrandAndPreselect when onLocationTypeChange is called', () => {
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        component.onLocationTypeChange();
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetShopGradeAndPreselect and trigger its if case', () => {
        const conditionallyGetShopGradeAndPreselectSpy = jest.spyOn(component, 'conditionallyGetShopGradeAndPreselect');
        const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        expect(conditionallyGetShopGradeAndPreselectSpy).toHaveBeenCalled();
        expect(loadShopGradesSpy).toHaveBeenCalled();
    });

    it('conditionallyGetShopGradeAndPreselect should call loadShopGrades with preselection as true', () => {
        const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.conditionallyGetShopGradeAndPreselect();
        expect(loadShopGradesSpy).toHaveBeenCalledWith(component.requestData, '', true);
    });

    it('conditionallyGetShopGradeAndPreselect should call loadShopGrades with preselection as false', () => {
        const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.TRADING_AREA);
        component.addEditForm.get('salesType').setValue('Admin');
        component.conditionallyGetShopGradeAndPreselect();
        expect(loadShopGradesSpy).toHaveBeenCalledWith(component.requestData, '', false);
    });

    it('should call conditionallyGetLocationBrandAndPreselect and trigger its if case', () => {
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        const loadLocationBrandsSpy = jest.spyOn(locationManagementFormDataService, 'loadLocationBrands');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
        expect(loadLocationBrandsSpy).toHaveBeenCalled();
    });

    it('conditionallyGetLocationBrandAndPreselect should call loadLocationBrands', () => {
        const loadLocationBrandsSpy = jest.spyOn(locationManagementFormDataService, 'loadLocationBrands');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.conditionallyGetLocationBrandAndPreselect();
        expect(loadLocationBrandsSpy).toHaveBeenCalled();
    });
});