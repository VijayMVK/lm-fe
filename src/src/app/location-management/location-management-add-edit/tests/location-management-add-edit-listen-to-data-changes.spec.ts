import { DecimalPipe } from "@angular/common";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { NO_ERRORS_SCHEMA, ChangeDetectorRef } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormGroup, FormControl, ReactiveFormsModule, FormsModule, UntypedFormBuilder } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatDialogModule } from "@angular/material/dialog";
import { MatExpansionModule } from "@angular/material/expansion";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { MatTableModule } from "@angular/material/table";
import { MatTooltipModule } from "@angular/material/tooltip";
import { NoopAnimationsModule } from "@angular/platform-browser/animations";
import { RouterModule, ActivatedRoute, Router } from "@angular/router";
import { FontAwesomeModule, FaIconLibrary } from "@fortawesome/angular-fontawesome";
import { faArrowLeft, faReply, faTrashAlt, faSave } from "@fortawesome/free-solid-svg-icons";
import { ApplicationInsightsService } from '../../utils/services/application-insights.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LocationManagementHistoryDialogService } from "app/location-management/location-management-history-dialog/location-management-history-dialog.service";
import { LocationSizePanelService } from "app/location-management/location-size-overview/components/location-size-overview-right-panel/location-size-panel.service";
import { ILocationDataSubject } from "app/location-management/models/data-subject.model";
import { ILocationHistory } from "app/location-management/models/location-management-response-models";
import { UnitsOfMeasureBroadcastService } from "app/location-management/units-of-measure/units-of-measure-broadcast.service";
import { UnitsOfMeasureService } from "app/location-management/units-of-measure/units-of-measure.service";
import { IAirport } from "app/location-management/utils/airport.model";
import { LocationFormService } from "app/location-management/utils/location-form.service";
import { LocationManagementActionsService } from "app/location-management/utils/location-management-actions.service";
import { LocationManagementApplicabilityService } from "app/location-management/utils/location-management-applicability.service";
import { NOT_APPLICABLE } from "app/location-management/utils/location-management-general.constants";
import { LocationManagementOptionsEditabilityService } from "app/location-management/utils/location-management-options-editability.service";
import { LocationManagementPermissionsService } from "app/location-management/utils/location-management-permissions.service";
import { SaveAsDraftTooltipPipe } from "app/location-management/utils/location-management-pipes/save-as-draft-tooltip.pipe";
import { SaveAsDraftPipe } from "app/location-management/utils/location-management-pipes/save-as-draft.pipe";
import { LocationManagementTrackByService } from "app/location-management/utils/location-management-track-by.service";
import { LocationManagementVisibilityService } from "app/location-management/utils/location-management-visibility.service";
import { IOperation } from "app/location-management/utils/operation.model";
import { StatusPipe } from "app/location-management/utils/status.pipe";
import { StickyHeaderService } from "app/location-management/utils/sticky-header.service";
import { ITerminal } from "app/location-management/utils/terminal.model";
import { UnitConversionPipe } from "app/location-management/utils/unit-conversion.pipe";
import { JhiAlertComponent } from '../../utils/services/alert/alert.component';
import { USER_ROLE_TYPES } from '../../utils/constants/user-types.constants';
import { ILookup } from "../../utils/models/lookup.model";
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ClipboardService } from "ngx-clipboard";
import { NgxScrollTopModule } from "ngx-scrolltop";
import { of } from "rxjs";
import { LocationManagementAddEditComponent } from "../location-management-add-edit.component";
import { LocationManagementAddEditService } from "../location-management-add-edit.service";
import { LocationManagementFormDataService } from "../location-management-form-data.service";
import { ILocationDetails } from "app/location-management/models/location-details.model";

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

describe('LocationManagementAddEditComponent - listenToDataChanges', () => {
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

    beforeEach(() => {
        component.addEditForm = new FormGroup({
            company: new FormControl(''),
            city: new FormControl(''),
            country: new FormControl(''),
            operation: new FormControl(''),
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
            locationBrand: new FormControl(''),
            shopGrade: new FormControl(''),
            taxationType: new FormControl(''),
            channel: new FormControl(''),
            locationStatus: new FormControl(''),
            shopType: new FormControl(''),
            businessTypeLvl2: new FormControl(''),
            terminal: new FormControl(''),
            airport: new FormControl(''),
            financialShopType: new FormControl(''),
            salesType: new FormControl(''),
            fbMultiBrand: new FormControl('')
        });

        component.fields = [];
        component.removeFormError = jest.fn();
        component.updateTitle = jest.fn();
        component.enableOrDisableChildFields = jest.fn();
        component.setGroup = jest.fn();
        component.loadCountries = jest.fn();
        component.preselectBackOffice = jest.fn();
    });


    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });


    it('should handle "company" case correctly', () => {
        component.hasOnlyOneCompanyAvailable = jest.fn().mockReturnValue(true);
        const mockResp: ILocationDataSubject = { field: 'company', value: '' };
        jest.spyOn(locationManagementFormDataService, 'loadFieldsByCompany');

        component.listenToDataChanges(mockResp);

        expect(component.hasOnlyOneCompanyAvailable).toHaveBeenCalled();
        expect(component.addEditForm.controls['company'].value).toBe(undefined);
        expect(component.addEditForm.controls['company'].disabled).toBe(true);
    });

    it('should call setGroup and loadFieldsByCompany when company control has a value', () => {
        const setGroupSpy = jest.spyOn(component, 'setGroup');
        const loadFieldsByCompanySpy = jest.spyOn(component.locationManagementFormDataService, 'loadFieldsByCompany');
        component.addEditForm.controls['company'].setValue('TestCompany');
        const mockResp: ILocationDataSubject = { field: 'company', value: 'TestCompany' };
        component.listenToDataChanges(mockResp);
        expect(setGroupSpy).toHaveBeenCalledWith('TestCompany');
        expect(loadFieldsByCompanySpy).toHaveBeenCalledWith('TestCompany');
    });


    it('should handle "country-company" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'country-company', value: 'USA' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['country'].value).toBe('USA');
    });

    it('should handle "region-company" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'region-company', value: 'North' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['region'].value).toBe('North');
    });

    it('should handle "branch" case correctly', () => {
        component.fields = [{ field: 'branch' }];
        component.hasOnlyOneBranchAvailable = jest.fn().mockReturnValue(true);
        const mockResp: ILocationDataSubject = { field: 'branch', value: 'Branch1' };
        jest.spyOn(locationManagementFormDataService, 'loadFieldsByBranch');
        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['branch'].value).toBe('Branch1');
        expect(component.addEditForm.controls['branch'].disabled).toBe(true);
        expect(component.locationManagementFormDataService.loadFieldsByBranch).toHaveBeenCalledWith(component.requestData);
    });

    it('should handle "globalCode" case correctly', () => {
        component.fields = [{ field: 'globalCode' }];
        const mockResp: ILocationDataSubject = { field: 'globalCode', value: '12345' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['globalCode'].value).toBe('12345');
        expect(component.requestData.globalCode).toBe('12345');
        expect(component.updateTitle).toHaveBeenCalled();
    });

    it('should handle "terminalPassengerType" case correctly', () => {
        component.fields = [{ field: 'terminalPassengerType' }];
        component.hasOnlyOneTerminalPassengerTypeAvailable = jest.fn().mockReturnValue(true);
        const mockResp: ILocationDataSubject = { field: 'terminalPassengerType', value: '' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['terminalPassengerType'].disabled).toBe(false);
    });

    it('should handle "locationBrand" case correctly', () => {
        component.fields = [{ field: 'locationBrand' }];
        const mockResp: ILocationDataSubject = { field: 'locationBrand', value: '' };
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['locationBrand'].disabled).toBe(false);
    });

    it('"locationBrand" case should preselect, if there is only one option available', () => {
        component.fields = [{ field: 'locationBrand' }];
        component.locationManagementFormDataService.locationBrands = [NOT_APPLICABLE];
        const mockResp: ILocationDataSubject = { field: 'locationBrand', value: '' };
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['locationBrand'].value).toBe(NOT_APPLICABLE);
    });

    it('should handle "subregion-company" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'subregion-company', value: 'Subregion1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['subregion'].value).toBe('Subregion1');
    });

    it('should handle "cluster-company" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'cluster-company', value: 'Cluster1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['cluster'].value).toBe('Cluster1');
        expect(component.loadCountries).toHaveBeenCalled();
    });

    it('should handle "division-company" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'division-company', value: 'Division1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['division'].value).toBe('Division1');
    });

    it('should handle "backOffice" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'backOffice', value: '' };

        component.listenToDataChanges(mockResp);

        expect(component.preselectBackOffice).toHaveBeenCalled();
    });

    it('should handle "securityZone" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'securityZone', value: 'Zone1' };
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['securityZone'].value).toBe('');
    });

    it('"securityZone" should preselect, if only one option available', () => {
        component.fields = [{ field: 'securityZone' }];
        const mockResp: ILocationDataSubject = { field: 'securityZone', value: '' };
        const option: ILookup[] = [{ code: '1', description: 'Test' }];
        component.locationManagementFormDataService.securityZones = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['securityZone'].value).toBe(option[0]);
    });

    it('"securityZone" should preselect given value', () => {
        component.fields = [{ field: 'securityZone' }];
        const option: ILookup[] = [{ code: '1', description: 'Test' }];
        const mockResp: ILocationDataSubject = { field: 'securityZone', value: option[0] };
        component.locationManagementFormDataService.securityZones = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['securityZone'].value).toBe(option[0]);
    });

    it('should handle "schengen" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'schengen', value: 'Yes' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['schengen'].value).toBe('Yes');
    });

    it('should handle "multiBrand" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'multiBrand', value: ['Brand1', 'Brand2'] };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['multiBrand'].value).toEqual(['Brand1', 'Brand2']);
    });

    it('should handle "totalBrands" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'totalBrands', value: 10 };

        component.listenToDataChanges(mockResp);

        expect(component.numberOfTotalBrands).toBe(10);
    });

    it('should handle totalFbBrands case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'totalFbBrands', value: 10 };

        component.listenToDataChanges(mockResp);

        expect(component.numberOfTotalFbBrands).toBe(10);
    });

    it('should handle "salesType" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'salesType', value: 'Sales1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['salesType'].value).toBe('Sales1');
    });

    it('should handle "terminal" case correctly', () => {
        component.fields = [{ field: 'terminal' }];
        const mockResp: ILocationDataSubject = { field: 'terminal', value: '' };
        const option: ITerminal[] = [{ id: 1, name: 'Test' }];
        component.locationManagementFormDataService.terminals = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['terminal'].value).toBe(option[0]);
    });

    it('should handle "businessTypeLvl2" case correctly', () => {
        component.fields = [{ field: 'businessTypeLvl2' }];
        const mockResp: ILocationDataSubject = { field: 'businessTypeLvl2', value: '' };
        const option: ILookup[] = [{ id: 1, code: 'Test' }];
        component.locationManagementFormDataService.businessTypesLevel2 = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['businessTypeLvl2'].value).toBe(option[0]);
    });

    it('should handle "airport" case correctly', () => {
        component.fields = [{ field: 'airport' }];
        const mockResp: ILocationDataSubject = { field: 'airport', value: '' };
        const option: IAirport[] = [{ id: 1, name: 'Test' }];
        component.locationManagementFormDataService.airports = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['airport'].value).toBe(option[0]);
    });

    it('should handle "locationStatus" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'locationStatus', value: 'Status1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['locationStatus'].value).toBe('');
    });

    it('should handle "shopType" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'shopType', value: 'Shop1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['shopType'].value).toBe('');
    });

    it('should handle "financialShopType" case correctly', () => {
        const mockResp: ILocationDataSubject = { field: 'financialShopType', value: 'Finance1' };

        component.listenToDataChanges(mockResp);

        expect(component.addEditForm.controls['financialShopType'].value).toBe('');
    });

    it('should set the value of fbMultiBrand control when field is fbMultiBrand', () => {
        const fbMultiBrandValue = ['Brand1', 'Brand2'];
        const mockResp: ILocationDataSubject = { field: 'fbMultiBrand', value: fbMultiBrandValue };
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['fbMultiBrand'].value).toEqual(fbMultiBrandValue);
    });
    it('should set the value of taxationType control when field is taxationType', () => {
        const taxationTypeValue = 'TaxType1';
        const mockResp: ILocationDataSubject = { field: 'taxationType', value: taxationTypeValue };
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['taxationType'].value).toEqual(taxationTypeValue);
    });
    it('"taxationType" should preselect, if only one option available', () => {
        const mockResp: ILocationDataSubject = { field: 'taxationType', value: '' };
        const option: string[] = ['Test'];
        component.locationManagementFormDataService.taxationTypes = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['taxationType'].value).toEqual(option[0]);
    });
    it('should set the value of channel control and resolve the correct option when field is channel', () => {
        const mockOptions = [
            { code: 'CH1', label: 'Channel1' },
            { code: 'CH2', label: 'Channel2' },
        ];
        jest.spyOn(component.locationManagementFormDataService, 'getOptions').mockReturnValue(mockOptions);
        const channelValue = 'CH1';
        const mockResp: ILocationDataSubject = { field: 'channel', value: channelValue };
        component.addEditForm.controls['channel'].setValue(channelValue);
        component.listenToDataChanges(mockResp);
        const expectedOption = mockOptions.find(opt => opt.code === channelValue);
        expect(component.addEditForm.controls['channel'].value).toEqual(expectedOption);
    });

    it('should handle "shopGrade" case correctly', () => {
        component.fields = [{ field: 'shopGrade' }];
        const mockResp: ILocationDataSubject = { field: 'shopGrade', value: 'Grade1' };
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['shopGrade'].value).toBe('');
    });

    it('"shopGrade" should preselect, if only one option available', () => {
        component.fields = [{ field: 'shopGrade' }];
        const mockResp: ILocationDataSubject = { field: 'shopGrade', value: '' };
        const option: ILookup[] = [{ code: '1', description: 'Test' }];
        component.locationManagementFormDataService.shopGrades = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['shopGrade'].value).toBe(option[0]);
    });


    it('"shopGrade" should preselect given value', () => {
        component.fields = [{ field: 'shopGrade' }];
        const option: ILookup[] = [{ code: '1', description: 'Test' }];
        const mockResp: ILocationDataSubject = { field: 'shopGrade', value: option[0] };
        component.locationManagementFormDataService.shopGrades = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['shopGrade'].value).toBe(option[0]);
    });

    it('"terminalPassengerType" should preselect, if only 1 option available', () => {
        component.fields = [{ field: 'terminalPassengerType' }];
        const mockResp: ILocationDataSubject = { field: 'terminalPassengerType', value: '' };
        const option: ILookup[] = [{ code: '1', description: 'Test' }];
        component.locationManagementFormDataService.terminalPassengerTypes = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.get('terminalPassengerType').value).toBe(option[0]);
    });

    it('should handle "operation" case correctly', () => {
        component.fields = [{ field: 'operation' }];
        const mockResp: ILocationDataSubject = { field: 'operation', value: '' };
        const option: IOperation[] = [{ code: '1', name: 'Test' }];
        component.locationManagementFormDataService.operations = option;
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['operation'].value).toBe(option[0]);
    });

    it('should handle "city" case correctly', () => {
        component.fields = [{ field: 'city' }];
        const mockResp: ILocationDataSubject = { field: 'city', value: '' };
        const option = [{ code: 1, description: 'Test' }];
        component.locationManagementFormDataService.cities = [{
            groupLetter: 'T',
            options: option
        }];
        component.listenToDataChanges(mockResp);
        expect(component.addEditForm.controls['city'].value).toBe(option[0]);
    });
});