import { Component, DestroyRef, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ILoyalty, ILoyaltyRightPanelResponse } from 'app/location-management/models/loyalty-right-panel-response.model';
import { ILookup } from '../../../utils/models/lookup.model';
import { LocationLoyaltyPanelService } from '../location-loyalty-panel.service';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { LocationLoyaltyDataService } from '../../location-loyalty-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-location-loyalty-panel-edit-mode',
  templateUrl: './location-loyalty-panel-edit-mode.component.html',
  styleUrls: ['./../../../location-loyalty.scss']
})
export class LocationLoyaltyPanelEditModeComponent { 
   private readonly destroyRef = inject(DestroyRef);
  
  rightPanelData: ILoyaltyRightPanelResponse;
  @Input('rightPanelInfo') set rightPanelInfo(newValue: ILoyaltyRightPanelResponse) {
    this.rightPanelData = newValue;
    this.initForm();
    this.getDietaryTypes();
    this.listenToFormChanges();
  }
  loyaltyForm: FormGroup;
  dietaryTypes: ILookup[] = [];

  constructor(
    private readonly fb: FormBuilder,
    private readonly locationLoyaltyPanelService: LocationLoyaltyPanelService,
    private readonly locationLoyaltyDataService: LocationLoyaltyDataService
  ) { }

  private initForm(): void {
    const loyaltyData = this.rightPanelData?.loyalty || <ILoyalty>{};
    this.loyaltyForm = this.fb.group({
      loyaltyParticipation: [loyaltyData.loyaltyParticipation || false],
      insertDateClubAvolta: [loyaltyData.insertDateClubAvolta ? new Date(loyaltyData.insertDateClubAvolta) : null],
      locationLongDescription: [loyaltyData.locationLongDescription || '', [Validators.maxLength(1000)]],
      locationPhone: [loyaltyData.locationPhone || ''],
      dietaryTypes: [loyaltyData.dietaryTypes],
      preOrder: [loyaltyData.preOrder || false],
      openTableId: [loyaltyData.openTableId || ''],
      menuUrl: [loyaltyData.menuUrl || '', [Validators.maxLength(1000)]]
    });
    this.locationLoyaltyDataService.setLoyaltyForm(this.loyaltyForm);
  }

  getDietaryTypes(): void {
    this.locationLoyaltyPanelService.getDietaryTypes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.dietaryTypes = data;
        }
      });
  }

  private listenToFormChanges(): void {
    this.loyaltyForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.locationLoyaltyDataService.setLoyaltyForm(this.loyaltyForm);
    });
  }

  get isAllSelected(): boolean {
    const selectedValues: ILookup[] = this.loyaltyForm.controls['dietaryTypes']?.value;
    return selectedValues?.length === this.dietaryTypes?.length;
  }

  isSelected(item: ILookup): boolean {
    const selectedValues: ILookup[] = this.loyaltyForm.get('dietaryTypes')?.value;
    return !!selectedValues?.map(dietary => dietary?.id)?.includes(item?.id);
  }

  toggleSelectAll(event: MatCheckboxChange): void {
    if (event.checked) {
      this.loyaltyForm.get('dietaryTypes').setValue(this.dietaryTypes);
    } else {
      this.loyaltyForm.get('dietaryTypes').setValue([]);
    }
  }
}
