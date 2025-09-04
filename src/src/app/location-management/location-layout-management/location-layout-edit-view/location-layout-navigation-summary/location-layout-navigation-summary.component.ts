import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { MenuItem } from 'primeng/api';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { LOCATION_MANAGEMENT_ROLES, LOCATION_SIZE_ROLES } from 'app/location-management/utils/constants/user-types.constants';

@Component({
    selector: 'jhi-location-layout-navigation-summary',
    templateUrl: './location-layout-navigation-summary.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutNavigationSummaryComponent implements OnInit {
    @Input() locationDetails: ILocationDetails;

    items: MenuItem[];

    constructor(private readonly router: Router, private readonly stateStorageService: StateStorageService, private readonly accountService: AccountService) {}

    ngOnInit() {
        this.instantiateMenuItems();
    }

    private instantiateMenuItems(): void {
        this.items = [
            {
                id: '1',
                label: 'View Location Details',
                visible: this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES),
                command: () => {
                    this.stateStorageService.storeLayoutState(this.router.url);
                    this.router.navigate([`locations/view/${this.locationDetails.id}`]);
                }
            },
            {
                id: '2',
                label: 'View Location Size Details',
                visible: this.accountService.hasAnyAuthority(LOCATION_SIZE_ROLES),
                command: () => {
                    this.router.navigate(['location-size/overview'], {
                        state: { location: this.locationDetails, period: new Date() }
                    });
                }
            }
        ];
    }
}
