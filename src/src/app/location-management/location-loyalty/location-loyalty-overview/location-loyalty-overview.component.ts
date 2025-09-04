import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { LocationLoyaltyDataService } from '../location-loyalty-data.service';
import { ILoyaltyRightPanelSelection } from 'app/location-management/models/loyalty-right-panel-selection.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-location-loyalty-overview',
  templateUrl: './location-loyalty-overview.component.html',
  styleUrls: ['../../location-loyalty.scss']
})
export class LocationLoyaltyOverviewComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  
  rightPanelSelection: ILoyaltyRightPanelSelection;

  constructor(private readonly locationLoyaltyDataService: LocationLoyaltyDataService) {

  }

  ngOnInit(): void {
    this.listenToOpenRightPanelChanges();
  }

  private listenToOpenRightPanelChanges(): void {
    this.locationLoyaltyDataService
        .getRightPanelSelection()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
      this.rightPanelSelection = resp;
    });
  }
}
