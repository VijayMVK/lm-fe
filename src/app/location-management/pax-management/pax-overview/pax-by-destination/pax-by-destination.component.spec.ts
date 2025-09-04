import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxByDestinationComponent } from './pax-by-destination.component';
import { PaxByDestinationGridComponent } from './pax-by-destination-grid/pax-by-destination-grid.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { PAX_BY_DESTINATION } from 'app/location-management/utils/pax-data-type-options.constants';

describe('PaxByDestinationComponent', () => {
    let component: PaxByDestinationComponent;
    let fixture: ComponentFixture<PaxByDestinationComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [PaxByDestinationComponent, PaxByDestinationGridComponent],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxByDestinationComponent);
        component = fixture.componentInstance;
        component.paxByDestinationGrid = { refreshGrid: jest.fn() } as any;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
        expect(component.paxByDestination).toEqual(PAX_BY_DESTINATION);
        expect(component.period).toBeUndefined();
        expect(component.updateInProgress).toBeFalsy();
        expect(component.granularity).toBeUndefined();
    });

    it('should update period and toggle updateInProgress flag', (done) => {
        const period: IPaxPeriod = { startDate: new Date(), endDate: new Date() };
        component.updatePeriod(period);
        expect(component.updateInProgress).toBe(true);
        setTimeout(() => {
            expect(component.period).toEqual(period);
            expect(component.updateInProgress).toBe(false);
            done();
        }, 0);
    });

    it('should update granularity', () => {
        const granularity = 'daily';
        component.updateGranularity(granularity);
        expect(component.granularity).toEqual(granularity);
    });

    it('should call refreshGrid on child grid component', () => {
        component.refreshGrid();
        expect(component.paxByDestinationGrid.refreshGrid).toHaveBeenCalled();
    });
});
