import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterModule } from '@angular/router';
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

describe('LocationManagementAddEditComponent Fields Editability', () => {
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

    it('should disable taxationType control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setTaxationTypeEditability();

        expect(component.addEditForm.controls['taxationType'].disabled).toBe(true);
    });

    it('should enable taxationType control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isTaxationTypeApplicable').mockReturnValue(true);

        component.setTaxationTypeEditability();

        expect(component.addEditForm.controls['taxationType'].enabled).toBe(true);
    });

    it('should disable sapSiteGroupingRequired control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setSapSiteGroupingRequiredEditability();

        expect(component.addEditForm.controls['sapSiteGroupingRequired'].disabled).toBe(true);
    });

    it('should enable sapSiteGroupingRequired control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isSapSiteGroupingRequiredApplicable').mockReturnValue(true);

        component.setSapSiteGroupingRequiredEditability();

        expect(component.addEditForm.controls['sapSiteGroupingRequired'].enabled).toBe(true);
    });

    it('should disable serviceFormat control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setServiceFormatEditability();

        expect(component.addEditForm.controls['serviceFormat'].disabled).toBe(true);
    });

    it('should enable serviceFormat control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isServiceFormatApplicable').mockReturnValue(true);

        component.setServiceFormatEditability();

        expect(component.addEditForm.controls['serviceFormat'].enabled).toBe(true);
    });

    it('should disable kitchenConcept control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setKitchenConceptEditability();

        expect(component.addEditForm.controls['kitchenConcept'].disabled).toBe(true);
    });

    it('should enable kitchenConcept control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isKitchenConceptApplicable').mockReturnValue(true);

        component.setKitchenConceptEditability();

        expect(component.addEditForm.controls['kitchenConcept'].enabled).toBe(true);
    });

    it('should disable locationBrand control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setLocationBrandEditability();

        expect(component.addEditForm.controls['locationBrand'].disabled).toBe(true);
    });

    it('should enable locationBrand control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isLocationBrandApplicable').mockReturnValue(true);

        component.setLocationBrandEditability();

        expect(component.addEditForm.controls['locationBrand'].enabled).toBe(true);
    });

    it('should disable avoltaBrand control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setAvoltaBrandEditability();

        expect(component.addEditForm.controls['avoltaBrand'].disabled).toBe(true);
    });

    it('should enable avoltaBrand control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isAvoltaBrandApplicable').mockReturnValue(true);

        component.setAvoltaBrandEditability();

        expect(component.addEditForm.controls['avoltaBrand'].enabled).toBe(true);
    });

    it('should disable avoltaFbBrand control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setAvoltaFbBrandEditability();

        expect(component.addEditForm.controls['avoltaFbBrand'].disabled).toBe(true);
    });

    it('should enable avoltaFbBrand control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isAvoltaFbBrandApplicable').mockReturnValue(true);

        component.setAvoltaFbBrandEditability();

        expect(component.addEditForm.controls['avoltaFbBrand'].enabled).toBe(true);
    });

    it('should disable avoltaHybridBrand control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setAvoltaHybridBrandEditability();

        expect(component.addEditForm.controls['avoltaHybridBrand'].disabled).toBe(true);
    });

    it('should enable avoltaHybridBrand control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isAvoltaHybridBrandApplicable').mockReturnValue(true);

        component.setAvoltaHybridBrandEditability();

        expect(component.addEditForm.controls['avoltaHybridBrand'].enabled).toBe(true);
    });

    it('should disable retailMonoBrand control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setRetailMonoBrandEditability();

        expect(component.addEditForm.controls['retailMonoBrand'].disabled).toBe(true);
    });

    it('should enable retailMonoBrand control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isRetailMonoBrandApplicable').mockReturnValue(true);

        component.setRetailMonoBrandEditability();

        expect(component.addEditForm.controls['retailMonoBrand'].enabled).toBe(true);
    });

    it('should disable fbMonoBrand control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setFbMonoBrandEditability();

        expect(component.addEditForm.controls['fbMonoBrand'].disabled).toBe(true);
    });

    it('should enable fbMonoBrand control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isFbMonoBrandApplicable').mockReturnValue(true);

        component.setFbMonoBrandEditability();

        expect(component.addEditForm.controls['fbMonoBrand'].enabled).toBe(true);
    });

    it('should disable contractEndDate control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setContractEndDateEditability();

        expect(component.addEditForm.controls['contractEndDate'].disabled).toBe(true);
    });

    it('should enable contractEndDate control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isContractEndDateApplicable').mockReturnValue(true);

        component.setContractEndDateEditability();

        expect(component.addEditForm.controls['contractEndDate'].enabled).toBe(true);
    });

    it('should enable branch control if applicable', () => {
        jest.spyOn(component.locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(true);

        component.setBranchEditability();

        expect(component.addEditForm.controls['contractEndDate'].enabled).toBe(true);
    });

    it('should disable wsrl1 control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setWsrl1Editability();

        expect(component.addEditForm.get('wsrl1').disabled).toBe(true);
    });

    it('should enable wsrl1 control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl1Applicable').mockReturnValue(true);

        component.setWsrl1Editability();

        expect(component.addEditForm.get('wsrl1').enabled).toBe(true);
    });

    it('should disable wsrl2 control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setWsrl2Editability();

        expect(component.addEditForm.get('wsrl2').disabled).toBe(true);
    });

    it('should enable wsrl2 control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isWsrl2Applicable').mockReturnValue(true);

        component.setWsrl1Editability();

        expect(component.addEditForm.get('wsrl2').enabled).toBe(true);
    });

    it('should disable securityZone control if marked as disabled in profile', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setSecurityZoneEditability();

        expect(component.addEditForm.get('securityZone').disabled).toBe(true);
    });

    it('should enable securityZone control if not marked as disabled in profile and applicable', () => {
        jest.spyOn(component, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn(component.locationManagementApplicabilityService, 'isSecurityZoneApplicable').mockReturnValue(true);

        component.setSecurityZoneEditability();

        expect(component.addEditForm.get('securityZone').enabled).toBe(true);
    });
});