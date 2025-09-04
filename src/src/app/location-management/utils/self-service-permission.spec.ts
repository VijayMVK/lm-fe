import { TestBed } from "@angular/core/testing";
import { SelfServicePermissionsService } from "./self-service-permissions.service";
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

describe('Pax Permissions Service', () => {
    let service: SelfServicePermissionsService;

    beforeEach(() => {
        service = TestBed.inject(SelfServicePermissionsService);
    });


    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('mostPermissiveRoleAvailable should be location reporting', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.LM_REPORTING]};

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole.value).toBe(USER_ROLE_TYPES.LM_REPORTING)
    });
});