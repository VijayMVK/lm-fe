import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationLoyaltyPanelComponent } from './location-loyalty-panel.component';
import { Component } from '@angular/core';
import { ILoyaltyRightPanelSelection } from '../../models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from '../../utils/right-panel-opening-mods.constants';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LocationLoyaltyPanelService } from './location-loyalty-panel.service';
import { ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { of } from 'rxjs';

describe('LocationLoyaltyPanelComponent', () => {
  @Component({
    selector: 'test-component-wrapper',
    template: '<app-location-loyalty-panel  [rightPanelSelection]="rightPanelSelection"></app-location-loyalty-panel>'
  })
  class TestWrapperComponent {
    rightPanelSelection: ILoyaltyRightPanelSelection = {id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW};
  }
  let component: TestWrapperComponent;
  let fixture: ComponentFixture<TestWrapperComponent>;
  let locationLoyaltyPanelService: LocationLoyaltyPanelService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LocationLoyaltyPanelComponent, TestWrapperComponent],
      imports: [HttpClientTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TestWrapperComponent);
    component = fixture.componentInstance;
    locationLoyaltyPanelService = TestBed.inject(LocationLoyaltyPanelService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update right panel selection', () => {
    const selection: ILoyaltyRightPanelSelection = { id: 2, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW };
    component.rightPanelSelection = selection;

    fixture.detectChanges();

    const rightPanelComponent: LocationLoyaltyPanelComponent = fixture.debugElement.children[0].componentInstance;
    expect(rightPanelComponent.isEditMode).toBe(false);
    expect(rightPanelComponent.selection).toStrictEqual(selection);
  });

  it('should set right panel info on selection', () => {
    const RIGHT_PANEL_RESPONSE: ILoyaltyRightPanelResponse = {
      location: {locationId: 1},
      loyalty: {id:2, locationId: 1}
    };
    const getRightPanelInfoSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyPanelService, 'getRightPanelInfo').mockReturnValue(of(RIGHT_PANEL_RESPONSE));
    const selection: ILoyaltyRightPanelSelection = { id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW };
    component.rightPanelSelection = selection;

    fixture.detectChanges();

    const rightPanelComponent: LocationLoyaltyPanelComponent = fixture.debugElement.children[0].componentInstance;

    expect(getRightPanelInfoSpy).toHaveBeenCalledWith(1);
    expect(rightPanelComponent.rightPanelInfo).toEqual(RIGHT_PANEL_RESPONSE);
  });
});
