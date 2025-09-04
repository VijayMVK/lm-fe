import { DestroyRef, inject, Injectable } from '@angular/core';
import { IOrganicGrowthPeriod } from '../models/organic-growth.model';
import { Router } from '@angular/router';
import { IPanel } from '../models/organic-growth-general-info.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { OrganicGrowthOverviewService } from './organic-growth-overview.service';
import { Subscription } from 'rxjs';
import { RIGHT_PANEL_OPENING_MODS } from '../utils/right-panel-opening-mods.constants';
import { LOCATION_NOT_AVAILABLE_ORGANIC_GROWTH, OPERATION_NOT_AVAILABLE } from '../utils/organic-growth-messages.constants';
import { moment } from '../utils/moment-util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root'
})
export class OrganicGrowthUtilsService {
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
    private readonly helperService: HelperService,
    public router: Router
  ) { }

  isAfterCutOffDate(period: IOrganicGrowthPeriod): boolean {
    return moment().isAfter(new Date(period?.cutOffDate));
  }

  isAfterHardCutOffDate(period: IOrganicGrowthPeriod): boolean {
    return moment().isAfter(new Date(period?.hardCutOffDate));
  }

  sortPeriods(resp: IOrganicGrowthPeriod[]): IOrganicGrowthPeriod[] {
    return resp.sort((accumulator, currentValue) => (accumulator.id < currentValue.id ? 1 : -1));
  }

  navigateToOrganicGrowth(organicGrowthPanelData: IPanel): void {
    this.router.navigate(['organic-growth/overview'], {
      state: { organicGrowthPanelData }
    });
  }

  getOrganicGrowthDataForNavigation(locationId: number): Subscription {
    return this.organicGrowthOverviewService
            .getOrganicGrowthIdByLocation({locationId})
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
            next: (resp) => {
                if(!resp) {
                    this.helperService.triggerSnackBar(LOCATION_NOT_AVAILABLE_ORGANIC_GROWTH, 5, 'dismissable');
                } else {
                    const rightPanelData: IPanel = {
                        id: resp,
                        mode: RIGHT_PANEL_OPENING_MODS.VIEW
                    };
                    this.navigateToOrganicGrowth(rightPanelData);
                }
            },
            error: () => {
                this.helperService.triggerSnackBar(OPERATION_NOT_AVAILABLE, 5, 'dismissable');
            }
        });
  }
}
