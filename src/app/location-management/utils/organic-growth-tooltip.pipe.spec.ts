import { TestBed } from '@angular/core/testing';
import { OrganicGrowthTooltipPipe } from './organic-growth-tooltip.pipe';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { HttpClientModule } from '@angular/common/http';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { of } from 'rxjs';
import { IOrganicGrowthGeneralInfo } from '../models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_STATUSES, ORGANIC_GROWTH_PERIOD_STATUS } from './organic-growth-general.constants';
import { CURRENT_MONTH_CLOSED_TOOLTIP, EDIT_DISABLED_GENERAL_TOOLTIP, EDIT_TOOLTIP, OG_EXCLUDED } from '../utils/organic-growth-messages.constants';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from './organic-growth-permissions.service';


describe('OrganicGrowthTooltipPipe', () => {
  let locationManagementPermissionsService: LocationManagementPermissionsService;
  let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
  let organicGrowthUtilsService: OrganicGrowthUtilsService;
  let pipe: OrganicGrowthTooltipPipe;
  const AccountServiceMock = {
    identity: jest.fn().mockImplementation(() => Promise.resolve()),
    getAuthenticationState: jest.fn().mockImplementation(() => of())
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LocationManagementPermissionsService, OrganicGrowthUtilsService,
        { provide: AccountService, useValue: AccountServiceMock },
      ],
      imports: [HttpClientModule]
    });
    locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
    organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
    organicGrowthUtilsService = TestBed.inject(OrganicGrowthUtilsService);
  });

  beforeEach(() => {
    pipe = new OrganicGrowthTooltipPipe(locationManagementPermissionsService, organicGrowthPermissionsService, organicGrowthUtilsService);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should get excluded tooltip for organic growth not included', () =>{
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
      isIncluded: false
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(OG_EXCLUDED);
  });

  it('should get editable disabled tooltip for organic growth guest', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
      isIncluded: true
    };
    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(EDIT_DISABLED_GENERAL_TOOLTIP);
  });

  it('should get current month closed tooltip for ogStatus closed', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
      isIncluded: true
    };
    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(CURRENT_MONTH_CLOSED_TOOLTIP);
  });

  it('should get edit disabled general tooltip when no period provided', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: null,
      isIncluded: true
    };
    const tooltip = pipe.transform(organicGrowth);
    expect(tooltip).toBe(EDIT_DISABLED_GENERAL_TOOLTIP);
  });

  it('should get edit tooltip when user supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: {
        id: 1,
        period: 202401,
        startDate: "2024-01-15",
        cutOffDate: "2024-02-15",
        hardCutOffDate: "2024-04-15",
        status: ORGANIC_GROWTH_PERIOD_STATUS.REOPENED
      },
      isIncluded: true
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(locationManagementPermissionsService.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
    expect(tooltip).toBe(EDIT_TOOLTIP);
  });


  it('should get edit disabled tooltip when afterCutOffDate and user not supervisor', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(organicGrowthUtilsService, 'isAfterCutOffDate').mockReturnValue(true);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: {
        id: 1,
        period: 202401,
        startDate: "2024-01-15",
        cutOffDate: "2024-02-15",
        hardCutOffDate: "2024-04-15",
        status: ORGANIC_GROWTH_PERIOD_STATUS.REOPENED
      },
      isIncluded: true
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(locationManagementPermissionsService.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
    expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
    expect(tooltip).toBe(EDIT_DISABLED_GENERAL_TOOLTIP);
  });

  it('should get edit tooltip when before cutOff date', () => {
    jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
    jest.spyOn(organicGrowthUtilsService, 'isAfterCutOffDate').mockReturnValue(false);

    const organicGrowth: IOrganicGrowthGeneralInfo = {
      ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW,
      period: {
        id: 1,
        period: 202401,
        startDate: "2024-01-15",
        cutOffDate: "2024-02-15",
        hardCutOffDate: "2024-04-15",
        status: ORGANIC_GROWTH_PERIOD_STATUS.CLOSED
      },
      isIncluded: true
    };

    const tooltip = pipe.transform(organicGrowth);
    expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
    expect(tooltip).toBe(EDIT_TOOLTIP);
  });

});
