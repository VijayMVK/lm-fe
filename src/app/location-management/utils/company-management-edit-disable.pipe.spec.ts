import { DisableCompanyEditPipe } from './company-management-edit-disable.pipe';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { ICompanyGeneralInfo } from 'app/location-management/models/company-general-info.model';
jest.mock('./company-management-permissions.service');

describe('DisableCompanyEditPipe', () => {
    let pipe: DisableCompanyEditPipe;
    let companyManagementPermissionsService: jest.Mocked<CompanyManagementPermissionsService>;

    beforeEach(() => {
        companyManagementPermissionsService = {
            isContributorOnPendingApproval: jest.fn()
        } as unknown as jest.Mocked<CompanyManagementPermissionsService>;
        pipe = new DisableCompanyEditPipe(companyManagementPermissionsService);
    });

    it('should return true if contributor is on pending approval', () => {
        const company: ICompanyGeneralInfo = { id: 1, name: 'Test Company' } as ICompanyGeneralInfo;
        companyManagementPermissionsService.isContributorOnPendingApproval.mockReturnValue(true);
        expect(pipe.transform(company)).toBe(true);
    });

    it('should return false if contributor is not on pending approval', () => {
        const company: ICompanyGeneralInfo = { id: 2, name: 'Another Company' } as ICompanyGeneralInfo;
        companyManagementPermissionsService.isContributorOnPendingApproval.mockReturnValue(false);
        expect(pipe.transform(company)).toBe(false);
    });
});
