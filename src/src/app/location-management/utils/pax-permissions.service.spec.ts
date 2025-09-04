import { TestBed } from "@angular/core/testing";
import { PaxPermissionsService } from "./pax-permissions.service";
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';

describe('Pax Permissions Service', () => {
    let service: PaxPermissionsService;

    beforeEach(() => {
        service = TestBed.inject(PaxPermissionsService);
    });


    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('mostPermissiveRoleAvailable should be pax supervisor', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.PAX_SUPERVISOR]};

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole.value).toBe(USER_ROLE_TYPES.PAX_SUPERVISOR)
    });

    it('mostPermissiveRoleAvailable should be pax contributor', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.PAX_CONTRIBUTOR]};

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole.value).toBe(USER_ROLE_TYPES.PAX_CONTRIBUTOR)
    });

    it('mostPermissiveRoleAvailable should be pax manager', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.PAX_MANAGER]};

        const mostPermissiveRole = service.getMostPermissiveRoleAvailable();

        expect(mostPermissiveRole.value).toBe(USER_ROLE_TYPES.PAX_MANAGER);
    });

    it('should be supervisor', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.PAX_SUPERVISOR]};

        const isSupervisor: boolean = service.isPaxSupervisor();

        expect(isSupervisor).toBe(true);
    });

    it('should be contributor', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.PAX_CONTRIBUTOR]};

        const isContributor: boolean = service.isPaxContributor();

        expect(isContributor).toBe(true);
    });

    it('should be manager', () => {
        service.accountDetails = {authorities: [USER_ROLE_TYPES.PAX_MANAGER]};

        const isManager: boolean = service.isPaxManager();

        expect(isManager).toBe(true);
    });
});