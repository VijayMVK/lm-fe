import { Component, Input, OnInit } from '@angular/core';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { ILoyaltyRightPanelSelection } from 'app/location-management/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { LOCATION_MANAGEMENT_ROLES } from 'app/location-management/utils/constants/user-types.constants';
import { LocationLoyaltyDataService } from '../../location-loyalty-data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'jhi-location-loyalty-panel-header',
  templateUrl: './location-loyalty-panel-header.component.html',
  styleUrls: ['./../../../location-loyalty.scss']
})
export class LocationLoyaltyPanelHeaderComponent implements OnInit {
  @Input() rightPanelData: ILoyaltyRightPanelResponse;
  @Input() isView: boolean;
  hasLocationAccess: boolean;

  constructor(
    private readonly router: Router,
    private readonly accountService: AccountService,
    private readonly stateStorageService: StateStorageService,
    private readonly locationLoyaltyDataService: LocationLoyaltyDataService
  ) { }

  ngOnInit(): void {
    this.hasLocationAccess = this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES);
  }

  openInEditMode() {
    const rightPanelSelection: ILoyaltyRightPanelSelection = { id: this.rightPanelData?.location?.locationId, openingMode: RIGHT_PANEL_OPENING_MODS.EDIT };
    this.locationLoyaltyDataService.setRightPanelSelection(rightPanelSelection);
  }

  navigateToLocation() {
    this.stateStorageService.storePreviousState(this.router.url, this.rightPanelData?.location?.locationId);
    this.router.navigate([`/locations/view/${this.rightPanelData?.location?.locationId}`]);
  }

}
