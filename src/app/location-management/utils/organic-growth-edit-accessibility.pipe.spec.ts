import { HttpClientModule } from '@angular/common/http';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { OGEditablePipe } from './organic-growth-edit-accessibility.pipe';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { IOrganicGrowthGeneralInfo } from '../models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_STATUSES, ORGANIC_GROWTH_PERIOD_STATUS } from './organic-growth-general.constants';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { OrganicGrowthUtilsService } from '../organic-growth/organic-growth-utils.service';
import { OrganicGrowthPermissionsService } from './organic-growth-permissions.service';

describe('OrganicGrowthTooltipPipe', () => {
    let locationManagementPermissionsService: LocationManagementPermissionsService;
    let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
    let organicGrowthUtilsService: OrganicGrowthUtilsService;
    let pipe: OGEditablePipe;
    const AccountServiceMock = {
        identity: jest.fn().mockImplementation(() => Promise.resolve()),
        getAuthenticationState: jest.fn().mockImplementation(() => of())
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationManagementPermissionsService, OrganicGrowthUtilsService, OrganicGrowthPermissionsService,
                { provide: AccountService, useValue: AccountServiceMock },
            ],
            imports: [HttpClientModule]
        });
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
        organicGrowthUtilsService = TestBed.inject(OrganicGrowthUtilsService);
    });

    beforeEach(() => {
        pipe = new OGEditablePipe(locationManagementPermissionsService, organicGrowthPermissionsService, organicGrowthUtilsService);
    });

    it('create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it ('should get editable false for organic growth included no', () => {
        jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
        const organicGrowth: IOrganicGrowthGeneralInfo = { 
            ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE,
            isIncluded: false
        };
        const result: boolean = pipe.transform(organicGrowth);

        expect(result).toBe(false);

    });

    it('should get editable false for organic growth guest', () => {
        jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(true);
        jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

        const organicGrowth: IOrganicGrowthGeneralInfo = { ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE };
        const result: boolean = pipe.transform(organicGrowth);

        expect(result).toBe(false);
    });

    it('should get editable false for ogStatus closed', () => {
        jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
        jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

        const organicGrowth: IOrganicGrowthGeneralInfo = { ogStatus: ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE };
        const result: boolean = pipe.transform(organicGrowth);

        expect(result).toBe(false);
    });


    it('should get editable false when no period provided', () => {
        jest.spyOn(organicGrowthPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);
        jest.spyOn(locationManagementPermissionsService, 'mostPermissiveRoleIs').mockReturnValue(false);

        const organicGrowth: IOrganicGrowthGeneralInfo = { ogStatus: ORGANIC_GROWTH_STATUSES.READY_FOR_REVIEW, period: null };
        const result: boolean = pipe.transform(organicGrowth);
        expect(result).toBe(false);
    });

    it('should get editable true when user supervisor', () => {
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

        const result: boolean = pipe.transform(organicGrowth);
        expect(locationManagementPermissionsService.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        expect(result).toBe(true);
    });


    it('should get editable false when afterCutOffDate and user not supervisor', () => {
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

        const result: boolean = pipe.transform(organicGrowth);
        expect(locationManagementPermissionsService.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
        expect(result).toBe(false);
    });

    it('should get editable true when before cutOff date', () => {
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

        const result: boolean = pipe.transform(organicGrowth);
        expect(organicGrowthUtilsService.isAfterCutOffDate).toHaveBeenCalled();
        expect(result).toBe(true);
    });
});