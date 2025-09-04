import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { of } from 'rxjs';
import { IPanel, IOrganicGrowthGeneralInfo } from '../../models/organic-growth-general-info.model';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { OrganicGrowthOverviewRightPanelComponent } from './organic-growth-overview-right-panel.component';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { ScopePipe } from 'app/location-management/utils/organic-growth-scope.pipe';

describe('OrganicGrowthOverviewRightPanel Wrapper Component', () => {
    @Component({
        selector: 'test-component-wrapper',
        template: '<jhi-organic-growth-overview-right-panel  [panelData]="panelData"></jhi-organic-growth-overview-right-panel>'
      })
      class TestWrapperComponent {
        panelData: IPanel = {id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW};
      }
    let component: TestWrapperComponent;
    let fixture: ComponentFixture<TestWrapperComponent>;
    let organicGrowthOverviewService: OrganicGrowthOverviewService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
          declarations: [OrganicGrowthOverviewRightPanelComponent, TestWrapperComponent, ScopePipe],
          imports: [HttpClientModule, MatTooltipModule, MatIconModule]
        }).compileComponents();
      });

    beforeEach(() => {
        fixture = TestBed.createComponent(TestWrapperComponent);
        component = fixture.componentInstance;
        organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);
      });

    it('should not set adjustment reason in edit mode', () => {
        const rightPanelComponent: OrganicGrowthOverviewRightPanelComponent = fixture.debugElement.children[0].componentInstance;
        rightPanelComponent.ngOnInit();

        const ogGeneralInfo: IOrganicGrowthGeneralInfo = {id: 1, reason: null};
        component.panelData = {id: 1, mode: RIGHT_PANEL_OPENING_MODS.EDIT};
        jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthById').mockReturnValue(of(ogGeneralInfo));

        fixture.detectChanges();

        expect(rightPanelComponent.adjustmentReason).toBeUndefined();
    });


    it('should set adjustment reason as code only when description is missing', () => {
        const rightPanelComponent: OrganicGrowthOverviewRightPanelComponent = fixture.debugElement.children[0].componentInstance;
        rightPanelComponent.ngOnInit();

        const adjustmentReasonCode = 'code';
        const ogGeneralInfo: IOrganicGrowthGeneralInfo = {id: 1, reason: {id: 1, adjustmentReasonCode , adjustmentReasonDescription: null}};
        component.panelData = {id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW};
        jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthById').mockReturnValue(of(ogGeneralInfo));

        fixture.detectChanges();

        expect(rightPanelComponent.adjustmentReason).toEqual(adjustmentReasonCode);
    });

    it('should set adjustment reason as code - description only when code nad description are present', () => {
        const rightPanelComponent: OrganicGrowthOverviewRightPanelComponent = fixture.debugElement.children[0].componentInstance;
        rightPanelComponent.ngOnInit();

        const adjustmentReasonCode = 'code';
        const adjustmentReasonDescription = 'description'
        const ogGeneralInfo: IOrganicGrowthGeneralInfo = {id: 1, reason: {id: 1, adjustmentReasonCode , adjustmentReasonDescription}};
        component.panelData = {id: 1, mode: RIGHT_PANEL_OPENING_MODS.VIEW};
        jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthById').mockReturnValue(of(ogGeneralInfo));

        fixture.detectChanges();

        expect(rightPanelComponent.adjustmentReason).toEqual(`${adjustmentReasonCode} - ${adjustmentReasonDescription}`);
    });
})