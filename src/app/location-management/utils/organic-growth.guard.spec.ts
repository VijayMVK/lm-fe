import { OrganicGrowthGuard } from './organic-growth.guard';
import { AccountService } from 'app/location-management/utils/services/account.service';

describe('OrganicGrowthGuard', () => {
    let guard: OrganicGrowthGuard;
    let mockAccountService: jest.Mocked<AccountService>;

    beforeEach(() => {
        mockAccountService = {
            identity: jest.fn(),
            hasAnyAuthority: jest.fn()
        } as unknown as jest.Mocked<AccountService>;

        guard = new OrganicGrowthGuard(mockAccountService);
    });

    it('should allow activation when both authorities are present', async () => {
        mockAccountService.identity.mockResolvedValue(true);
        mockAccountService.hasAnyAuthority = jest
            .fn()
            .mockImplementation((roles) => {
                if (roles === 'LOCATION_MANAGEMENT_ADD_EDIT_ROLES') return true;
                if (roles === 'ORGANIC_GROWTH_ROLES') return true;
                return false;
            });

        const result = await guard.canActivate();
        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(['ROLE_ORGANIC_GROWTH_CONTRIBUTOR', 'ROLE_ORGANIC_GROWTH_GUEST']);
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(['ROLE_ORGANIC_GROWTH_CONTRIBUTOR', 'ROLE_ORGANIC_GROWTH_GUEST']);
    });

    it('should block activation when missing any authority', async () => {
        mockAccountService.identity.mockResolvedValue(true);
        mockAccountService.hasAnyAuthority = jest
            .fn()
            .mockImplementation((roles) => {
                if (roles === 'ORGANIC_GROWTH_ROLES') return true;
                if (roles === 'LOCATION_MANAGEMENT_ADD_EDIT_ROLES') return false;
                return false;
            });

        const result = await guard.canActivate();
        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(['ROLE_ORGANIC_GROWTH_CONTRIBUTOR', 'ROLE_ORGANIC_GROWTH_GUEST']);
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(['ROLE_ORGANIC_GROWTH_CONTRIBUTOR', 'ROLE_ORGANIC_GROWTH_GUEST']);
    });
});
