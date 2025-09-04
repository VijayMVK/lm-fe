import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { SelfServiceReportingService } from 'app/location-management/self-service-reporting/self-service-reporting.service';
import { LOCATION_MANAGEMENT_MENU_TITLES, LOCATION_MANAGEMENT_MENUS } from 'app/location-management/utils/constants/menu-options.constants';
import { BRANCH_BACKOFFICE_ROLES, COMPANY_MANAGEMENT_ROLES, CONFIGURATION_ROLES, LOCATION_LAYOUT_ROLES, LOCATION_MANAGEMENT_ADD_EDIT_ROLES, LOCATION_MANAGEMENT_ROLES, LOCATION_SIZE_ROLES, LOYALTY_ROLES, ORGANIC_GROWTH_ROLES, PAX_ROLES, REPORT_ROLES } from 'app/location-management/utils/constants/user-types.constants';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LM_TAB_LINKS } from 'app/location-management/utils/tab-links.constants';
import { filter, map, Subscription, switchMap, timer } from 'rxjs';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent implements OnInit, OnDestroy {
  locationManagementLinks = LM_TAB_LINKS;
  alertSubscription$: Subscription;
  currentMenuItem: string;

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly accountService: AccountService,
    private readonly selfService: SelfServiceReportingService,
    private readonly overviewPageSessionStorageService: OverviewPageSessionStorageService) {

  }

  ngOnInit(): void {
    this.updateCurrentMenuItem();
    this.listenToNotificationAlert();
  }

  updateCurrentMenuItem() {
    this.router.events
      .pipe(
        filter(routeEvent => routeEvent instanceof NavigationEnd),
        map(() => this.route),
        map(activatedRoute => activatedRoute.firstChild),
        switchMap(firstChild => firstChild?.data)
      )
      .subscribe(response => {
        this.currentMenuItem = response.menuItem;
      });
  }

  hasLocationAuthority(link): boolean {
    switch (link.label) {
      case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT:
        return this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT:
        return this.accountService.hasAnyAuthority(COMPANY_MANAGEMENT_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE:
        return this.accountService.hasAnyAuthority(LOCATION_SIZE_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.PAX_MANAGEMENT:
        return this.accountService.hasAnyAuthority(PAX_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION:
        return (
          this.accountService.hasEveryAuthority(CONFIGURATION_ROLES) ||
          this.accountService.hasEveryAuthority(BRANCH_BACKOFFICE_ROLES)
        );
      case LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING:
        return this.accountService.hasAnyAuthority(REPORT_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.COUNTRIES:
        return this.accountService.hasAnyAuthority(CONFIGURATION_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.CITIES:
        return this.accountService.hasAnyAuthority(CONFIGURATION_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.TERMINALS:
        return this.accountService.hasAnyAuthority(CONFIGURATION_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.AVOLTA_OPERATIONS:
        return this.accountService.hasAnyAuthority(CONFIGURATION_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.BRANCH_MANAGEMENT:
        return this.accountService.hasEveryAuthority(BRANCH_BACKOFFICE_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.BACKOFFICE_MANAGEMENT:
        return this.accountService.hasEveryAuthority(BRANCH_BACKOFFICE_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT:
        return this.accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES);
      case LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH:
        return (
          this.accountService.hasAnyAuthority(ORGANIC_GROWTH_ROLES) &&
          this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ADD_EDIT_ROLES)
        );
      case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LOYALTY:
        return this.accountService.hasAnyAuthority(LOYALTY_ROLES);
    }
    return false;
  }

  showNotification(link): boolean {
    return link.label === LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING && this.selfService.isNotification;
  }

  listenToNotificationAlert(): void {
    // Every 30 second checks for notification
    const param = { timeInSeconds: 30 };
    this.alertSubscription$ = timer(0, 0.5 * 60 * 1000)
      .pipe(switchMap(() => this.selfService.getNotification(param)))
      .subscribe(res => {
        if (!this.selfService.isNotification) {
          this.selfService.isNotification = res.body;
        }
      });
  }

  openMail(): void {
    let locationArea, currentMenuItem: any = this.currentMenuItem.split('-');
    currentMenuItem.length = 2;
    currentMenuItem = currentMenuItem.join('-');
    switch (currentMenuItem) {
      case LOCATION_MANAGEMENT_MENUS.COMPANY_MANAGEMENT:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT;
        break;
      case LOCATION_MANAGEMENT_MENUS.LOCATION_MANAGEMENT:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT;
        break;
      case LOCATION_MANAGEMENT_MENUS.LOCATION_SIZE:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE;
        break;
      case LOCATION_MANAGEMENT_MENUS.PAX_OVERVIEW:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.PAX_MANAGEMENT;
        break;
      case LOCATION_MANAGEMENT_MENUS.CONFIGURATION:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION;
        break;
      case LOCATION_MANAGEMENT_MENUS.SELF_SERVICE:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING;
        break;
      case LOCATION_MANAGEMENT_MENUS.LOCATION_LAYOUT:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT;
        break;
      case LOCATION_MANAGEMENT_MENUS.ORGANIC_GROWTH:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH;
        break;
      case LOCATION_MANAGEMENT_MENUS.LOCATION_LOYALTY:
        locationArea = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LOYALTY;
        break;
      default:
        locationArea = '';
        break;
    }
    this.setSubjectAndTo(locationArea);
  }


  setSubjectAndTo(locationArea: string): void {
    window.location.href = `mailto:shopmanagement@dufry.com?subject=${locationArea} issue: `;
  }

  onTabClick() {
    this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
  }

  ngOnDestroy() {
    this.alertSubscription$?.unsubscribe();
  }
}
