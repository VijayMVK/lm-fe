import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserAuthenticatedComponent } from './user-authenticated.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ApplicationInsightsService } from '../../location-management/utils/services/application-insights.service';
import { LocationManagementPermissionsService } from '../../location-management/utils/location-management-permissions.service';
import { CompanyManagementPermissionsService } from '../../location-management/utils/company-management-permissions.service';
import { LocationSizePermissionsService } from '../../location-management/utils/location-size-permissions.service';
import { LocationLoyaltyPermissionsService } from '../../location-management/utils/location-loyalty-permissions.service';
import { PaxPermissionsService } from '../../location-management/utils/pax-permissions.service';
import { ConfigurationPermissionsService } from '../../location-management/utils/configuration-permissions.service';
import { SelfServicePermissionsService } from '../../location-management/utils/self-service-permissions.service';
import { LocationLayoutPermissionsService } from '../../location-management/utils/location-layout-permissions.service';
import { OrganicGrowthPermissionsService } from '../../location-management/utils/organic-growth-permissions.service';

describe('UserAuthenticatedComponent', () => {
  let component: UserAuthenticatedComponent;
  let fixture: ComponentFixture<UserAuthenticatedComponent>;
  let locationManagementPermissionsService: LocationManagementPermissionsService;
  let companyManagementPermissionsService: CompanyManagementPermissionsService;
  let locationSizePermissionsService: LocationSizePermissionsService;
  let locationLoyaltyPermissionsService: LocationLoyaltyPermissionsService;
  let paxPermissionsService: PaxPermissionsService;
  let configurationPermissionsService: ConfigurationPermissionsService;
  let selfServicePermissionsService: SelfServicePermissionsService;
  let locationLayoutPermissionsService: LocationLayoutPermissionsService;
  let organicGrowthPermissionsService: OrganicGrowthPermissionsService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserAuthenticatedComponent],
      imports: [HttpClientTestingModule],
      providers: [ApplicationInsightsService]
    })
      .compileComponents();

    fixture = TestBed.createComponent(UserAuthenticatedComponent);
    locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
    companyManagementPermissionsService = TestBed.inject(CompanyManagementPermissionsService);
    locationSizePermissionsService = TestBed.inject(LocationSizePermissionsService);
    locationLoyaltyPermissionsService = TestBed.inject(LocationLoyaltyPermissionsService);
    paxPermissionsService = TestBed.inject(PaxPermissionsService);
    configurationPermissionsService = TestBed.inject(ConfigurationPermissionsService);
    selfServicePermissionsService = TestBed.inject(SelfServicePermissionsService);
    locationLayoutPermissionsService = TestBed.inject(LocationLayoutPermissionsService);
    organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getMostPermissiveRoleAvailable for locations', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/locations/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for companies', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(companyManagementPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/companies/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for loyalty', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(locationLoyaltyPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/loyalty/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for size', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(locationSizePermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/location-size/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for pax', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(paxPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/pax/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for configuration', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(configurationPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/configuration/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for self-service', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(selfServicePermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/self-service/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for layout', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(locationLayoutPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/location-layout/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should call getMostPermissiveRoleAvailable for organic-growth', () => {
    const mostPermissiveRoleAvailableSpy = jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable');
    component.getLocationManagementRoleBySubModule('/organic-growth/');
    expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
  });

  it('should return null if route is invalid', () => {
    const result = component.getLocationManagementRoleBySubModule('/dummy/');
    expect(result).toBeNull();
  });
});
