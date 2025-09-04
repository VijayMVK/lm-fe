import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelViewModeComponent } from './location-loyalty-panel-view-mode.component';
import { MatDialog } from '@angular/material/dialog';
import { LoyaltyBrandsDialogComponent } from 'app/location-management/location-loyalty/location-loyalty-overview/loyalty-overview-table/loyalty-brands-dialog/loyalty-brands-dialog.component';
import { ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';

describe('LocationLoyaltyPanelViewModeComponent', () => {
  let component: LocationLoyaltyPanelViewModeComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelViewModeComponent>;
  let dialog: MatDialog;
  let dialogOpenSpy: jest.SpyInstance;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LocationLoyaltyPanelViewModeComponent, LoyaltyBrandsDialogComponent],
      providers: [
        { provide: MatDialog, useValue: { open: jest.fn() } }
      ],
      schemas: [NO_ERRORS_SCHEMA],
      imports: [YesNoPipe]
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLoyaltyPanelViewModeComponent);
    component = fixture.componentInstance;
    dialog = TestBed.inject(MatDialog);
    dialogOpenSpy = jest.spyOn(dialog, 'open');
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should update rightPanelData when rightPanelInfo is set', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = { location: 'Test Location' } as any;
    component.rightPanelInfo = mockPanelData;
    expect(component.rightPanelData).toEqual(mockPanelData);
  });

  it('should open the dialog with correct data when openBrandsDialog is called', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = { location: {brands : 10} } as any;
    component.rightPanelInfo = mockPanelData;
    component.openBrandsDialog();
    expect(dialogOpenSpy).toHaveBeenCalledWith(LoyaltyBrandsDialogComponent, {
      data: mockPanelData.location,
      width: component.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true
    });
  });

  it('should not open the loyalty brands dialog, if brands are empty', () => {
    const mockPanelData: ILoyaltyRightPanelResponse = { location: {brands : 0} } as any;
    component.rightPanelInfo = mockPanelData;
    component.openBrandsDialog();
    expect(dialogOpenSpy).not.toHaveBeenCalled();
  });
});
