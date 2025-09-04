import { TestBed } from '@angular/core/testing';

import { OrganicGrowthUtilsService } from './organic-growth-utils.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { IOrganicGrowthPeriod } from '../models/organic-growth.model';
import { IPanel } from '../models/organic-growth-general-info.model';
import { RIGHT_PANEL_OPENING_MODS } from '../utils/right-panel-opening-mods.constants';
import { OrganicGrowthOverviewService } from './organic-growth-overview.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { of, throwError } from 'rxjs';

describe('OrganicGrowthUtilsService', () => {
  const LOCATION_ID = 1;
  const ORGANIC_GROWTH_ID = 123;
  const PERIODS: IOrganicGrowthPeriod[] = [
    { id: 2, period: 202402 },
    { id: 1, period: 202401 },
    { id: 3, period: 202403 }
  ];
  const ORGANIC_GROWTH_PANEL_DATA: IPanel = {
    id: ORGANIC_GROWTH_ID,
    mode: RIGHT_PANEL_OPENING_MODS.VIEW,
  };
  let service: OrganicGrowthUtilsService;
  let httpMock: HttpTestingController;
  let helperService: HelperService;
  let organicGrowthOverviewService: OrganicGrowthOverviewService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(OrganicGrowthUtilsService);
    httpMock = TestBed.inject(HttpTestingController);
    helperService = TestBed.inject(HelperService);
    organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should sort periods', () => {
    const sortedPeriods = service.sortPeriods(PERIODS);

    expect(sortedPeriods.every(period => sortedPeriods[0].id >= period.id)).toBe(true);
  });

  it('should navigate to organic growth page with correct panel data', () => {
    jest.spyOn(service.router, 'navigate');

    service.navigateToOrganicGrowth(ORGANIC_GROWTH_PANEL_DATA);

    expect(service.router.navigate).toHaveBeenCalledWith(['organic-growth/overview'], {
      state: { organicGrowthPanelData: ORGANIC_GROWTH_PANEL_DATA }
    });
  });

  it('should trigger snack bar if response is null', () => {
    jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthIdByLocation').mockReturnValue(of(null));
    jest.spyOn(helperService, 'triggerSnackBar');

    service.getOrganicGrowthDataForNavigation(LOCATION_ID);

    expect(helperService.triggerSnackBar).toHaveBeenCalledWith('This location is not available for Organic Growth.', 5, 'dismissable');
  });

  it('should trigger snack bar on error', () => {
    jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthIdByLocation').mockReturnValue(throwError(() => 'ERROR'));
    jest.spyOn(helperService, 'triggerSnackBar');

    service.getOrganicGrowthDataForNavigation(LOCATION_ID);

    expect(helperService.triggerSnackBar).toHaveBeenCalledWith('This operation is not available!', 5, 'dismissable');
  });

  it('should navigate on success', () => {
    jest.spyOn(organicGrowthOverviewService, 'getOrganicGrowthIdByLocation').mockReturnValue(of(ORGANIC_GROWTH_ID));
    jest.spyOn(service, 'navigateToOrganicGrowth');

    service.getOrganicGrowthDataForNavigation(LOCATION_ID);

    expect(service.navigateToOrganicGrowth).toHaveBeenCalledWith(ORGANIC_GROWTH_PANEL_DATA);
  });

  it('should return true if the current date is after the hardCutOffDate', () => {
    const period = PERIODS[0];
    period.hardCutOffDate = '2024-08-25T12:00:00Z';
    expect(service.isAfterHardCutOffDate(period)).toBe(true);
  });

  it('should return false if the current date is before the hardCutOffDate', () => {
    const period = PERIODS[0];
    const today = new Date();
    const tomorrow = today.setDate(today.getDate() + 1);
    period.hardCutOffDate = tomorrow.toString();
    expect(service.isAfterHardCutOffDate(period)).toBe(false);
  });

});
