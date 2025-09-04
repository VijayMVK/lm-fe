import { TestBed } from '@angular/core/testing';

import { LocationLoyaltyDataService } from './location-loyalty-data.service';
import { ILoyaltyRightPanelSelection } from '../models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from '../utils/right-panel-opening-mods.constants';
import { FormGroup } from '@angular/forms';

describe('LocationLoyaltyDataService', () => {
  let service: LocationLoyaltyDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocationLoyaltyDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set right panel selection', () => {
    const select: ILoyaltyRightPanelSelection = {
      id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };

    service.getRightPanelSelection().subscribe(resp => {
      expect(resp).toEqual(select);
    });

    service.setRightPanelSelection(select);
  });

  it('should emit the current search when setCurrentSearch is called', () => {
    const spy = jest.fn();
    service.getCurrentSearch().subscribe(spy);
    const searchTerm = 'New Search Term';
    service.setCurrentSearch(searchTerm);
    expect(spy).toHaveBeenCalledWith(searchTerm);
  });

  it('should not emit values initially', () => {
    const spy = jest.fn();
    service.getCurrentSearch().subscribe(spy);
    expect(spy).not.toHaveBeenCalled();
  });




    it('should emit the loyalty form when setLoyaltyForm is called', () => {
    const spy = jest.fn();
    service.getLoyaltyForm().subscribe(spy);
    const loyaltyForm = new FormGroup({});
    service.setLoyaltyForm(loyaltyForm);
    expect(spy).toHaveBeenCalledWith(loyaltyForm);
  });

  it('should not emit values initially', () => {
    const spy = jest.fn();
    service.getLoyaltyForm().subscribe(spy);
    expect(spy).not.toHaveBeenCalled();
  });
});
