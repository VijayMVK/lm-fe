import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelEditModeComponent } from './location-loyalty-panel-edit-mode.component';
import { LocationLoyaltyPanelService } from '../location-loyalty-panel.service';
import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { ILoyalty, ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { ILookup } from 'app/location-management/utils/models/lookup.model';
import { MatCheckboxChange } from '@angular/material/checkbox';

describe('LocationLoyaltyPanelEditModeComponent', () => {
  let component: LocationLoyaltyPanelEditModeComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelEditModeComponent>;
  let locationLoyaltyPanelService: jest.Mocked<LocationLoyaltyPanelService>;

  beforeEach(async () => {
    const locationLoyaltyPanelServiceMock = {
      getDietaryTypes: jest.fn().mockReturnValue(of([
        { id: 1, code: "Vegetarian" },
        { id: 2, code: "Non-Vegetarian" }
      ]))
    };

    await TestBed.configureTestingModule({
      declarations: [LocationLoyaltyPanelEditModeComponent],
      providers: [
        FormBuilder,
        { provide: LocationLoyaltyPanelService, useValue: locationLoyaltyPanelServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLoyaltyPanelEditModeComponent);
    component = fixture.componentInstance;
    locationLoyaltyPanelService = TestBed.inject(LocationLoyaltyPanelService) as jest.Mocked<LocationLoyaltyPanelService>;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should correctly initialize the form fields', () => {
    const mockRightPanelData: ILoyaltyRightPanelResponse = {
      loyalty: {
        loyaltyParticipation: true,
        insertDateClubAvolta: new Date('2024-03-17'),
        locationLongDescription: 'Test Location',
        locationPhone: '123456789',
        dietaryTypes: [{ id: 1, code: 'Vegetarian' }],
        preOrder: true,
        openTableId: 'OT123',
        menuUrl: 'https://menu.com',
        id: 0,
        locationId: 0
      },
      location: undefined
    };
    component.rightPanelInfo = mockRightPanelData;
    (component as any).initForm();
    expect(component.loyaltyForm.value).toStrictEqual({
      loyaltyParticipation: true,
      insertDateClubAvolta: new Date('2024-03-17'),
      locationLongDescription: 'Test Location',
      locationPhone: '123456789',
      dietaryTypes: [{ id: 1, code: 'Vegetarian' }],
      preOrder: true,
      openTableId: 'OT123',
      menuUrl: 'https://menu.com'
    });
  });

  it('should fetch dietary types and update the component state', () => {
    const mockDietaryTypes: ILookup[] = [
      { id: 1, code: "Vegetarian" },
      { id: 2, code: "Non-Vegetarian" }
    ];
    const mockLoyaltyData: ILoyalty = {
      dietaryTypes: [
        { code: "Vegetarian" }
      ],
      id: 1,
      locationId: 11
    };
    component.rightPanelData = { loyalty: mockLoyaltyData, location: undefined };
    jest.spyOn(locationLoyaltyPanelService, 'getDietaryTypes').mockReturnValue(of(mockDietaryTypes));
    (component as any).initForm();
    component.getDietaryTypes();
    expect(locationLoyaltyPanelService.getDietaryTypes).toHaveBeenCalled();
    expect(component.dietaryTypes).toEqual(mockDietaryTypes);
  });

  it('should toggle select all dietary types correctly', () => {
    const mockDietaryTypes: ILookup[] = [
      { id: 1, code: "Vegetarian" },
      { id: 2, code: "Non-Vegetarian" }
    ];
    component.dietaryTypes = mockDietaryTypes;
    (component as any).initForm();
    component.loyaltyForm.controls['dietaryTypes'].setValue([1]);
    const event: MatCheckboxChange = { checked: true } as MatCheckboxChange;
    component.toggleSelectAll(event);
    expect(component.loyaltyForm.controls['dietaryTypes'].value).toEqual([{ id: 1, code: "Vegetarian" },
      { id: 2, code: "Non-Vegetarian" }]);
  });

  it('should detect if all dietary types are selected', () => {
    const mockDietaryTypes: ILookup[] = [
      { id: 1, code: "Vegetarian" },
      { id: 2, code: "Non-Vegetarian" }
    ];
    component.dietaryTypes = mockDietaryTypes;
    (component as any).initForm();
    component.loyaltyForm.controls['dietaryTypes'].setValue([1, 2]);
    expect(component.isAllSelected).toBe(true);

    component.loyaltyForm.controls['dietaryTypes'].setValue([1]);
    expect(component.isAllSelected).toBe(false);
  });

  it('should detect if a specific dietary type is selected', () => {
    const mockDietaryTypes: ILookup[] = [
      { id: 1, code: "Vegetarian" },
      { id: 2, code: "Non-Vegetarian" }
    ];
    component.dietaryTypes = mockDietaryTypes;
    (component as any).initForm();
    component.loyaltyForm.controls['dietaryTypes'].setValue([{ id: 1, code: "Vegetarian" }]);
    expect(component.isSelected(mockDietaryTypes[0])).toBe(true);
    expect(component.isSelected(mockDietaryTypes[1])).toBe(false);
  });
});