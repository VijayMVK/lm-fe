import { CompanyManagementOverviewComponent } from './company-management-overview.component';
import { CompanyManagementPermissionsService } from '../utils/company-management-permissions.service';

describe('CompanyManagementOverviewComponent', () => {
    let component: CompanyManagementOverviewComponent;
    let permissionsService: jest.Mocked<CompanyManagementPermissionsService>;

    beforeEach(() => {
        permissionsService = {
            isLocationSizeManagerOnly: jest.fn(),
        } as unknown as jest.Mocked<CompanyManagementPermissionsService>;

        component = new CompanyManagementOverviewComponent(permissionsService);
    });

    it('should call checkIfUserIsLocationSizeManagerOnly on ngOnInit', () => {
        const spy = jest.spyOn(component, 'checkIfUserIsLocationSizeManagerOnly');
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
    });

    it('should set isLocationSizeManagerOnly based on permissions service', () => {
        permissionsService.isLocationSizeManagerOnly.mockReturnValue(true);
        component.checkIfUserIsLocationSizeManagerOnly();
        expect(component.isLocationSizeManagerOnly).toBe(true);

        permissionsService.isLocationSizeManagerOnly.mockReturnValue(false);
        component.checkIfUserIsLocationSizeManagerOnly();
        expect(component.isLocationSizeManagerOnly).toBe(false);
    });
});