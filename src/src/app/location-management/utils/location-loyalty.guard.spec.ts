import { LocationLoyaltyGuard } from './location-loyalty.guard';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LOYALTY_ROLES } from './constants/user-types.constants';

describe('LocationLoyaltyGuard', () => {
    let guard: LocationLoyaltyGuard;
    let mockAccountService: jest.Mocked<AccountService>;

    beforeEach(() => {
        mockAccountService = {
            identity: jest.fn(),
            hasAnyAuthority: jest.fn(),
        } as unknown as jest.Mocked<AccountService>;
        guard = new LocationLoyaltyGuard(mockAccountService);
    });

    it('should return true if the user has the required authority', async () => {
        mockAccountService.identity.mockResolvedValue(true);
        mockAccountService.hasAnyAuthority.mockReturnValue(true);
        const result = await guard.canActivate();
        expect(result).toBe(true);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(LOYALTY_ROLES);
    });

    it('should return false if the user does not have the required authority', async () => {
        mockAccountService.identity.mockResolvedValue(true);
        mockAccountService.hasAnyAuthority.mockReturnValue(false);
        const result = await guard.canActivate();
        expect(result).toBe(false);
        expect(mockAccountService.identity).toHaveBeenCalled();
        expect(mockAccountService.hasAnyAuthority).toHaveBeenCalledWith(LOYALTY_ROLES);
    });
});
