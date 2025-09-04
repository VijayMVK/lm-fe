import { OrganicGrowthPermissionsService } from './organic-growth-permissions.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { Account } from "./../utils/models/account.model";
import { ApplicationInsightsService } from '../utils/services/application-insights.service';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UserOptions } from './models/user-selection.model';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

describe('OrganicGrowthPermissionsService', () => {
    let service: OrganicGrowthPermissionsService;

    const GUEST_ACCOUNT: Account = new Account(true,[USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST]);
    const CONTRIBUTOR_ACCOUNT: Account = new Account(true, [USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR]);

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [ApplicationInsightsService, AccountService]
        });

        service = TestBed.inject(OrganicGrowthPermissionsService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return true if guest', () => {
        jest.spyOn(service, 'isGuest');

        service.accountDetails = GUEST_ACCOUNT;
        const isGuest: boolean = service.isGuest();

        expect(isGuest).toBe(true);
    });

    it('should return true if contributor', () => {
        jest.spyOn(service, 'isGuest');

        service.accountDetails = CONTRIBUTOR_ACCOUNT;
        const isContributor: boolean = service.isContributor();

        expect(isContributor).toBe(true);
    });

    it('should have most permissive role guest', () => {
        jest.spyOn(service, 'mostPermissiveRoleIs');

        service.accountDetails = GUEST_ACCOUNT;
        const result: boolean = service.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST);

        expect(result).toBe(true);
    });

    it('should have most permissive role contributor', () => {
        jest.spyOn(service, 'mostPermissiveRoleIs');

        service.accountDetails = CONTRIBUTOR_ACCOUNT;
        const result: boolean = service.mostPermissiveRoleIs(USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR);

        expect(result).toBe(true);
    });

    it('should have most permissive role available guest', () => {
        jest.spyOn(service, 'getMostPermissiveRoleAvailable');

        service.accountDetails = GUEST_ACCOUNT;
        const userOptions: UserOptions = service.getMostPermissiveRoleAvailable();

        expect(userOptions).toEqual({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST,
            label: 'Organic Growth Guest'
        });
    });

    it('should have most permissive role available contributor', () => {
        jest.spyOn(service, 'getMostPermissiveRoleAvailable');

        service.accountDetails = CONTRIBUTOR_ACCOUNT;
        const userOptions: UserOptions = service.getMostPermissiveRoleAvailable();

        expect(userOptions).toEqual({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR,
            label: 'Organic Growth Contributor'
        });
    });
});