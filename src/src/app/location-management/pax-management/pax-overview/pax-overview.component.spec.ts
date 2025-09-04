import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxOverviewComponent } from './pax-overview.component';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { MatTabsModule } from '@angular/material/tabs';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('PaxOverviewComponent', () => {
    let component: PaxOverviewComponent;
    let fixture: ComponentFixture<PaxOverviewComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [PaxOverviewComponent],
            imports: [MatTabsModule],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxOverviewComponent);
        component = fixture.componentInstance;
    });

    it('should initialize tabIndex to 0', () => {
        component.ngOnInit();
        expect(component.tabIndex).toBe(0);
    });

    it('should update selected configuration', () => {
        const configuration: IPaxOverviewSelection = {
            subregions: [],
            companies: [],
            countries: []
        };

        component.updateSelectedConfiguration(configuration);
        expect(component.configuration).toEqual(configuration);
    });

    it('should emit configuration on emitConfiguration call', (done) => {
        const configuration: IPaxOverviewSelection = {
            subregions: [],
            companies: [],
            countries: []
        };

        component.onViewConfiguration.subscribe((emittedConfiguration) => {
            expect(emittedConfiguration).toEqual(configuration);
            done();
        });

        component.emitConfiguration(configuration);
    });
});
