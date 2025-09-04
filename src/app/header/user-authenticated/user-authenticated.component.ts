import { Component } from '@angular/core';
import { Account } from 'app/location-management/utils/models/account.model';
import { AccountService } from '../../location-management/utils/services/account.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { UserOptions } from 'app/location-management/utils/models/user-selection.model';
import { LocationManagementPermissionsService } from 'app/location-management/utils/location-management-permissions.service';
import { CompanyManagementPermissionsService } from 'app/location-management/utils/company-management-permissions.service';
import { LocationSizePermissionsService } from 'app/location-management/utils/location-size-permissions.service';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { ConfigurationPermissionsService } from 'app/location-management/utils/configuration-permissions.service';
import { SelfServicePermissionsService } from 'app/location-management/utils/self-service-permissions.service';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { OrganicGrowthPermissionsService } from 'app/location-management/utils/organic-growth-permissions.service';
import { LocationLoyaltyPermissionsService } from 'app/location-management/utils/location-loyalty-permissions.service';

@Component({
  selector: 'app-user-authenticated',
  templateUrl: './user-authenticated.component.html',
  styleUrl: './user-authenticated.component.scss'
})
export class UserAuthenticatedComponent {
  account: Account;
  selectedCredentials;

  constructor(
    private readonly router: Router,
    private readonly accountService: AccountService,
    private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
    private readonly companyManagementPermissionsService: CompanyManagementPermissionsService,
    private readonly locationSizePermissionsService: LocationSizePermissionsService,
    private readonly paxPermissionsService: PaxPermissionsService,
    private readonly configurationPermissionsService: ConfigurationPermissionsService,
    private readonly selfServicePermissionsService: SelfServicePermissionsService,
    private readonly locationLayoutPermissionsService: LocationLayoutPermissionsService,
    private readonly organicGrowthPermissionsService: OrganicGrowthPermissionsService,
    private readonly locationLoyaltyPermissionsService: LocationLoyaltyPermissionsService
  ) {
    this.getUserIdentity();
  }



  getUserIdentity(): void {
    this.accountService.identity().then((account: Account) => {
      this.account = account;
      this.listenToRouterEvents();
    });
  }

  listenToRouterEvents(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((resp: NavigationEnd )=> {
      this.selectedCredentials = {
        selectedUserRole: this.getLocationManagementRoleBySubModule(resp.url)
      };
    });
  }

  getLocationManagementRoleBySubModule(url: string): UserOptions {
    if (url.includes('/locations/')) {
      return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/companies/')) {
      return this.companyManagementPermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/location-size')) {
      return this.locationSizePermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/pax')) {
      return this.paxPermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/configuration')) {
      return this.configurationPermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/self-service')) {
      return this.selfServicePermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/location-layout')) {
      return this.locationLayoutPermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/organic-growth')) {
      return this.organicGrowthPermissionsService.getMostPermissiveRoleAvailable();
    }
    if (url.includes('/loyalty')) {
      return this.locationLoyaltyPermissionsService.getMostPermissiveRoleAvailable();
    }
    return null;
  }

}
