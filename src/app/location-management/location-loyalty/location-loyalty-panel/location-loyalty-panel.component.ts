import { Component, DestroyRef, inject, Input } from '@angular/core';
import { ILoyaltyRightPanelSelection } from '../../models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from '../../utils/right-panel-opening-mods.constants';
import { LocationLoyaltyPanelService } from './location-loyalty-panel.service';
import { ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { WORKING_DAYS_DEFAULT_VALUES } from 'app/location-management/utils/location-management-form-sections/location-management-form-fields.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-location-loyalty-panel',
  templateUrl: './location-loyalty-panel.component.html',
  styleUrls: ['../../location-loyalty.scss']
})
export class LocationLoyaltyPanelComponent {
  private readonly destroyRef = inject(DestroyRef);

  selection: ILoyaltyRightPanelSelection;
  isEditMode: boolean;
  rightPanelInfo: ILoyaltyRightPanelResponse;

  @Input('rightPanelSelection') set rightPanelSelection(newValue: ILoyaltyRightPanelSelection) {
    this.selection = newValue;
    this.isEditMode = this.selection?.openingMode === RIGHT_PANEL_OPENING_MODS.EDIT;
    this.getRightPanelInfo();
  }

  constructor(private readonly locationLoyaltyPanelService: LocationLoyaltyPanelService) { }

  private getRightPanelInfo(): void {
    this.locationLoyaltyPanelService
      .getRightPanelInfo(this.selection?.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.rightPanelInfo = resp;
        this.sortDaysByWeekOrder();
      });
  }

  private sortDaysByWeekOrder(): void {
    if (!this?.rightPanelInfo?.location?.openingHours?.length) {
      this.rightPanelInfo.location.openingHours = WORKING_DAYS_DEFAULT_VALUES;
    }
    this.rightPanelInfo.location.openingHours.sort((a, b) => {
      const dayA = WORKING_DAYS_DEFAULT_VALUES.find(d => d.workingDay === a.workingDay);
      const dayB = WORKING_DAYS_DEFAULT_VALUES.find(d => d.workingDay === b.workingDay);
      return dayA.id - dayB.id;
    });
  }
}
