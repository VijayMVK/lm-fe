import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganicGrowthOverviewComponent } from './organic-growth-overview.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IPanel } from '../models/organic-growth-general-info.model';
import { RIGHT_PANEL_OPENING_MODS } from '../utils/right-panel-opening-mods.constants';
import { OrganicGrowthModule } from './organic-growth.module';

describe('OrganicGrowthOverviewComponent', () => {
    let component: OrganicGrowthOverviewComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewComponent>;
    const panelData: IPanel = { id: 1, mode: RIGHT_PANEL_OPENING_MODS.EDIT };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [OrganicGrowthModule],
            schemas: [CUSTOM_ELEMENTS_SCHEMA]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should have an initial panelData value of null', () => {
        expect(component.panelData).toBeUndefined();
    });

    it('should toggle the panelData value when togglePanel is called', () => {
        component.togglePanel(panelData);
        expect(component.panelData).toEqual(panelData);

        component.togglePanel(null);
        expect(component.panelData).toBeNull();
    });
});