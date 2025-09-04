import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { ActionVisibilityPipe } from './organic-growth-visibility.pipe';
import { OrganicGrowthPermissionsService } from '../utils/organic-growth-permissions.service';
import { CLOSE_ACTION, REOPEN_ACTION } from './organic-growth-general.constants';
import { IOrganicGrowthPeriod } from '../models/organic-growth.model';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationInsightsService } from '../utils/services/application-insights.service';


describe('ActionVisibilityPipe', () => {

  let locationManagementPermissionsService: LocationManagementPermissionsService;
  let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
  let organicGrowthUtilsService: OrganicGrowthUtilsService;
  let pipe: ActionVisibilityPipe;
  const period: IOrganicGrowthPeriod = {
    id: 1,
    period: 202410,
    cutOffDate: '2024-11-15'
  };


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LocationManagementPermissionsService, OrganicGrowthPermissionsService,
        ApplicationInsightsService,
        provideHttpClient(),
        provideHttpClientTesting()
      ],
    });
    locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
    organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
    organicGrowthUtilsService = TestBed.inject(OrganicGrowthUtilsService);
  });

  beforeEach(() => {
    pipe = new ActionVisibilityPipe(locationManagementPermissionsService, organicGrowthPermissionsService, organicGrowthUtilsService);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return false on guest role', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);

    const actionsVisibleAsGuest = pipe.transform(CLOSE_ACTION, period);

    expect(actionsVisibleAsGuest).toBe(false);
  });

  it('should return true on close action when before cutOffDate', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

    const periodCutOffDateFuture: IOrganicGrowthPeriod = {
      id:2,
      period: 209912,
      cutOffDate: '2099-12-31'
    };
    const closedWithOpenStatus = pipe.transform(CLOSE_ACTION, periodCutOffDateFuture);

    expect(closedWithOpenStatus).toBe(true);
  });

  it('should return true on close action when supervisor and after cutOffDate', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);

    const closedWithReopenStatus = pipe.transform(CLOSE_ACTION, period);

    expect(closedWithReopenStatus).toBe(true);
  });

  it('should return true on reopen action when supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);

    const reopenWithClosedStatus = pipe.transform(REOPEN_ACTION, period);

    expect(reopenWithClosedStatus).toBe(true);
  });

  it('should return false on reopen action when non supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

    const reopenNonSupervisor = pipe.transform(REOPEN_ACTION, period);

    expect(reopenNonSupervisor).toBe(false);
  });

  it('should return false on dummy action', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

    const dummyAction = pipe.transform({ action: 'dummy', status: 'dummy' }, period);

    expect(dummyAction).toBe(false);
  });
});