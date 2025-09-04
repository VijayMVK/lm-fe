import { Injectable } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { LocationManagementFormDataService } from './location-management-form-data.service';
import { MatDialog } from '@angular/material/dialog';
import { LocationManagementTooltipDialogComponent } from './location-management-tooltip-dialog/location-management-tooltip-dialog.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ILookup } from '../utils/models/lookup.model';


@Injectable({
  providedIn: 'root'
})
export class LocationManagementTooltipService {
  field: LocationAddEditFormField;
  dialogWidth: string ='700px';

  constructor(
    public dialog: MatDialog,
    readonly locationManagementFormDataService: LocationManagementFormDataService
  ) {
    this.listenToDataCompleteEvent();
  }

  private listenToDataCompleteEvent(): void {
    this.locationManagementFormDataService.dataCompleteSubject.pipe(takeUntilDestroyed()).subscribe(resp => {
      if (resp === 'serviceFormat') {
        this.openDialog(this.locationManagementFormDataService.serviceFormats);
      }
      if (resp === 'kitchenConcept') {
        this.openDialog(this.locationManagementFormDataService.kitchenConcepts);
      }
    });
  }

  private openDialog(tooltips: ILookup[]): void {
    this.dialog.open(LocationManagementTooltipDialogComponent, {
      data: {
        tooltips,
        field: this.field
      },
      width: this.dialogWidth,
      autoFocus: false,
      restoreFocus: false
    })?.afterClosed()?.subscribe((code: string) => {
      if (code) {
        const selectedTooltip = tooltips?.find(tooltip => tooltip?.code === code);
        if (selectedTooltip) {
          this.field?.formControl?.setValue(selectedTooltip);
        }
      }
    });
  }

  fetchTooltipOptions(addEditForm: UntypedFormGroup, field: LocationAddEditFormField): void {
    this.field = field;
    if (field.field === 'serviceFormat') {
      this.locationManagementFormDataService.loadServiceFormats(addEditForm, '', true);
    }

    if (field.field === 'kitchenConcept') {
      this.locationManagementFormDataService.loadKitchenConcepts(addEditForm, '', true);
    }
}
}
