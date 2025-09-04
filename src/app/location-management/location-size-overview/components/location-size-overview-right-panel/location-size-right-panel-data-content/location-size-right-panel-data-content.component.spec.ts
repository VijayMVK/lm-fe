import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeRightPanelDataContentComponent } from './location-size-right-panel-data-content.component';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { BOH_FIELDS } from 'app/location-management/utils/boh-fields.constants';
import { OTHER_FOH_FIELDS } from 'app/location-management/utils/other-foh-sqm-fields.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/location-management/utils/unmapped-space-fields.constants';
import { LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { UnitSymbolPipe } from 'app/location-management/utils/unit-symbol.pipe';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeRightPanelDataContentComponent', () => {
    let component: LocationSizeRightPanelDataContentComponent;
    let fixture: ComponentFixture<LocationSizeRightPanelDataContentComponent>;
    let trackByService: LocationManagementTrackByService;

    beforeEach(async () => {
        trackByService = new LocationManagementTrackByService();

        await TestBed.configureTestingModule({
            imports: [MatTooltipModule, NoopAnimationsModule, MatIconModule],
            declarations: [LocationSizeRightPanelDataContentComponent, UnitSymbolPipe],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationManagementTrackByService, useValue: trackByService },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeRightPanelDataContentComponent);
        component = fixture.componentInstance;
        component.locationSqmData = {
            location: {
                locationType: LOCATION_TYPES.TRADING_AREA,
            },
        } as any;
        component.unitOfMeasure = 'sqm';
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize locationSizeOtherFohFields, locationSizeBohFields, and locationSizeUnmappedSpaceFields in ngOnInit', () => {
        expect(component.locationSizeOtherFohFields).toEqual(OTHER_FOH_FIELDS);
        expect(component.locationSizeBohFields).toEqual(BOH_FIELDS);
        expect(component.locationSizeUnmappedSpaceFields).toEqual(UNMAPPED_SPACE_FIELDS);
    });

    describe('isTradingOrNonTradingArea', () => {
        it('should return true if locationType is TRADING_AREA', () => {
            component.locationSqmData.location.locationType = LOCATION_TYPES.TRADING_AREA;
            expect(component.isTradingOrNonTradingArea()).toBe(true);
        });

        it('should return true if locationType is NON_TRADING_AREA', () => {
            component.locationSqmData.location.locationType = LOCATION_TYPES.NON_TRADING_AREA;
            expect(component.isTradingOrNonTradingArea()).toBe(true);
        });

        it('should return false if locationType is neither TRADING_AREA nor NON_TRADING_AREA', () => {
            component.locationSqmData.location.locationType = 'SOME_OTHER_TYPE';
            expect(component.isTradingOrNonTradingArea()).toBe(false);
        });

        it('should return false if locationSqmData or location is undefined', () => {
            component.locationSqmData = undefined;
            expect(component.isTradingOrNonTradingArea()).toBe(false);

            component.locationSqmData = { location: undefined } as any;
            expect(component.isTradingOrNonTradingArea()).toBe(false);
        });
    });
});
