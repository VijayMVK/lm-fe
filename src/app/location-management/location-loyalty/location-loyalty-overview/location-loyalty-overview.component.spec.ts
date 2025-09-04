import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationLoyaltyOverviewComponent } from './location-loyalty-overview.component';
import { LocationLoyaltyDataService } from '../location-loyalty-data.service';
import { of } from 'rxjs';
import { ILoyaltyRightPanelSelection } from 'app/location-management/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from '../../utils/right-panel-opening-mods.constants';

describe('LocationLoyaltyOverviewComponent', () => {
  let component: LocationLoyaltyOverviewComponent;
  let fixture: ComponentFixture<LocationLoyaltyOverviewComponent>;
  let locationLoyaltyDataService: LocationLoyaltyDataService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LocationLoyaltyOverviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LocationLoyaltyOverviewComponent);
    component = fixture.componentInstance;
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update right panel selection when receiving a selection', () => {
    const select: ILoyaltyRightPanelSelection = {
      id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };
    const getRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'getRightPanelSelection').mockReturnValue(of(select));

    component.ngOnInit();

    expect(getRightPanelSelectionSpy).toHaveBeenCalledTimes(1);
    expect(component.rightPanelSelection).toStrictEqual(select);
  });
});
