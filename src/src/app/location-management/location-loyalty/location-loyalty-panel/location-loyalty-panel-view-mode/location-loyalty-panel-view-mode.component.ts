import { Component, Input } from '@angular/core';
import { ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { LoyaltyBrandsDialogComponent } from 'app/location-management/location-loyalty/location-loyalty-overview/loyalty-overview-table/loyalty-brands-dialog/loyalty-brands-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-location-loyalty-panel-view-mode',
  templateUrl: './location-loyalty-panel-view-mode.component.html',
  styleUrls: ['./../../../location-loyalty.scss']
})
export class LocationLoyaltyPanelViewModeComponent {
  rightPanelData: ILoyaltyRightPanelResponse;
  brandsDialogWidth = '800px';

  @Input('rightPanelInfo') set rightPanelInfo(newValue: ILoyaltyRightPanelResponse) {
    this.rightPanelData = newValue;
  }

  constructor(private readonly dialog: MatDialog) { }

  openBrandsDialog() {
    if (!this.rightPanelData?.location?.brands) {
      return;
    }
    this.dialog.open(LoyaltyBrandsDialogComponent, {
      data: this.rightPanelData.location,
      width: this.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true
    });
  }
}
