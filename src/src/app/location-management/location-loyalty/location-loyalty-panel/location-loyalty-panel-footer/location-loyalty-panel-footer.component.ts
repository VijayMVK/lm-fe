import { Component, EventEmitter, Input, Output, OnInit, inject, DestroyRef } from '@angular/core';
import { ILoyalty, ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { FormGroup } from '@angular/forms';
import { LocationLoyaltyDataService } from '../../location-loyalty-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLoyaltyPanelService } from '../location-loyalty-panel.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'jhi-location-loyalty-panel-footer',
  templateUrl: './location-loyalty-panel-footer.component.html',
  styleUrls: ['./../../../location-loyalty.scss']
})
export class LocationLoyaltyPanelFooterComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  @Input() rightPanelData: ILoyaltyRightPanelResponse;
  @Input() isView: boolean;
  @Output() saveSuccess = new EventEmitter<void>();

  loyaltyForm: FormGroup;

  constructor(
    private readonly alertService: AlertService,
    private readonly locationLoyaltyDataService: LocationLoyaltyDataService,
    private readonly locationLoyaltyPanelService: LocationLoyaltyPanelService
  ) { }

  ngOnInit(): void {
    this.listenToFormChanges();
  }

  private listenToFormChanges(): void {
    this.locationLoyaltyDataService.getLoyaltyForm().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
      this.loyaltyForm = resp;
    });
  }

  save(): void {
    if (this.loyaltyForm?.valid) {
      this.saveLoyaltyProperties();
    }
  }

  saveLoyaltyProperties(): void {
    this.locationLoyaltyPanelService.saveLoyalty(this.mapLocationLoyaltyOnSave())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.onSuccess();
        },
        error: (error) => {
          this.onError(error?.error?.message);
        },
      });
  }

  mapLocationLoyaltyOnSave(): ILoyalty {
    const data: ILoyalty = this.loyaltyForm.getRawValue();
    const loyaltyData = this.rightPanelData?.loyalty || <ILoyalty>{};
    const selectedDate: Date = this.loyaltyForm?.value?.insertDateClubAvolta;
    const formattedDate = selectedDate ? `${selectedDate.getFullYear()}-${(selectedDate.getMonth() + 1).toString().padStart(2, '0')}-${selectedDate.getDate()?.toString()?.padStart(2, '0')}` : '';
    data.id = loyaltyData.id;
    data.locationId = this.rightPanelData?.location?.locationId;
    data.insertDateClubAvolta = formattedDate;
    return data;
  }

  private onSuccess(): void {
    this.saveSuccess.emit();
    this.locationLoyaltyDataService.setTableRowsRefresh('refreshFromToggle');
    this.alertService.success('Loyalty data updated successfully!');
    this.close();
  }

  private onError(message: string): void {
    const errorMessage = 'The loyalty properties could not be saved.';
    this.alertService.error(message || errorMessage, null, null);
  }

  close() {
    this.locationLoyaltyDataService.setRightPanelSelection(null);
  }
}
