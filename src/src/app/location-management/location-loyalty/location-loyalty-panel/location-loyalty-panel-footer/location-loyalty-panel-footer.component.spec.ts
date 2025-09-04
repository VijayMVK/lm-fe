import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelFooterComponent } from './location-loyalty-panel-footer.component';
import { of, throwError } from 'rxjs';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLoyaltyDataService } from '../../location-loyalty-data.service';
import { LocationLoyaltyPanelService } from '../location-loyalty-panel.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';

describe('LocationLoyaltyPanelFooterComponent', () => {
  let component: LocationLoyaltyPanelFooterComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelFooterComponent>;
  let alertService: any;
  let locationLoyaltyDataService: LocationLoyaltyDataService;
  let locationLoyaltyPanelService: any;

  beforeEach(async () => {
    alertService = {
      success: jest.fn(),
      error: jest.fn(),
    } as unknown as AlertService;

    locationLoyaltyPanelService = {
      saveLoyalty: jest.fn(),
    } as unknown as LocationLoyaltyPanelService;

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [LocationLoyaltyPanelFooterComponent],
      providers: [
        { provide: AlertService, useValue: alertService },
        { provide: LocationLoyaltyDataService },
        { provide: LocationLoyaltyPanelService, useValue: locationLoyaltyPanelService },
        FormBuilder,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    fixture = TestBed.createComponent(LocationLoyaltyPanelFooterComponent);
    component = fixture.componentInstance;
    component.rightPanelData = {
      loyalty: { id: 1, locationId: 100 },
    } as ILoyaltyRightPanelResponse;

    component.isView = false;
    component.loyaltyForm = new FormBuilder().group({
      loyaltyParticipation: [true],
      insertDateClubAvolta: [null],
      locationLongDescription: [''],
      locationPhone: [''],
      dietaryTypes: [],
      preOrder: [false],
      openTableId: [''],
      menuUrl: [''],
    });

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call saveLoyaltyProperties when save is triggered with valid form', () => {
    const spy = jest.spyOn(component, 'saveLoyaltyProperties');
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    component.save();
    expect(spy).toHaveBeenCalled();
    expect(locationLoyaltyPanelService.saveLoyalty).toHaveBeenCalled();
  });

  it('should emit saveSuccess and show success alert when save is successful', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const saveSuccessSpy = jest.spyOn(component.saveSuccess, 'emit');
    component.save();
    expect(saveSuccessSpy).toHaveBeenCalled();
    expect(alertService.success).toHaveBeenCalledWith('Loyalty data updated successfully!');
  });

  it('should show error alert when save fails', () => {
    const errorMessage = 'The loyalty properties could not be saved.';
    const err = {
      error: {
        message: errorMessage,
      },
    };
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(throwError(() => err));
    component.save();
    expect(alertService.error).toHaveBeenCalledWith(errorMessage, null, null);
  });

  it('should call close method when save is successful', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const closeSpy = jest.spyOn(component, 'close');
    component.save();
    expect(closeSpy).toHaveBeenCalled();
  });

  it('should call setRightPanelSelection with null when close is triggered', () => {
    const setRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'setRightPanelSelection');

    component.close();

    expect(setRightPanelSelectionSpy).toHaveBeenCalledWith(null);
  });

  it('should call onSuccess when save is successful', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const saveSuccessSpy = jest.spyOn(component.saveSuccess, 'emit');
    const closeSpy = jest.spyOn(component, 'close');
    const successMessageSpy = jest.spyOn(alertService, 'success');
    component.save();
    expect(saveSuccessSpy).toHaveBeenCalled();
    expect(successMessageSpy).toHaveBeenCalledWith('Loyalty data updated successfully!');
    expect(closeSpy).toHaveBeenCalled();
  });
});