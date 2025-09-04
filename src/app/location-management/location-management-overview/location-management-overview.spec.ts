import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementOverviewComponent } from './location-management-overview.component';
import { LocationManagementPermissionsService } from '../utils/location-management-permissions.service';
import { UnitsOfMeasureBroadcastService } from '../units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from '../units-of-measure/units-of-measure.service';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { of } from 'rxjs';

describe('LocationManagementOverviewComponent', () => {
    let component: LocationManagementOverviewComponent;
    let fixture: ComponentFixture<LocationManagementOverviewComponent>;

    const permissionsServiceMock = {
        isLocationSizeManagerOnly: jest.fn().mockReturnValue(true)
    };

    const uomServiceMock = {
        getUnitOfMeasure: jest.fn().mockReturnValue(of({ body: 'sqm' }))
    };

    const uomBroadcastServiceMock = {
        onUnitOfMeasureChanged: jest.fn().mockReturnValue(of(null))
    };

    const stateStorageServiceMock = {
        resetLayoutState: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [LocationManagementOverviewComponent],
            providers: [
                { provide: LocationManagementPermissionsService, useValue: permissionsServiceMock },
                { provide: UnitsOfMeasureService, useValue: uomServiceMock },
                { provide: UnitsOfMeasureBroadcastService, useValue: uomBroadcastServiceMock },
                { provide: StateStorageService, useValue: stateStorageServiceMock }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should set unitOfMeasure on init', () => {
        expect(component.unitOfMeasure).toBe('sqm');
    });

    it('should reset layout state', () => {
        expect(stateStorageServiceMock.resetLayoutState).toHaveBeenCalled();
    });

    it('should check if user is location size manager only', () => {
        expect(component.isLocationSizeManagerOnly).toBe(true);
    });
});