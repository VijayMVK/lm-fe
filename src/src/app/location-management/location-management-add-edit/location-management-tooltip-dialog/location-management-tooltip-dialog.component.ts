import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { ITooltipDialogData } from '../../utils/models/tooltip-dialog-data.model';
import { ITooltipDialogRow } from '../../utils/models/tooltip-dialog-row.model';
import { NOT_APPLICABLE } from 'app/location-management/utils/location-management-general.constants';

@Component({
  selector: 'app-location-management-tooltip-dialog',
  templateUrl: './location-management-tooltip-dialog.component.html',
  styleUrls: ['../../location-management.scss']
})
export class LocationManagementTooltipDialogComponent {
  tooltips: ITooltipDialogRow[];
  field: LocationAddEditFormField;
  selectedCode: string = '';
  NOT_APPLICABLE = NOT_APPLICABLE;

  constructor(
    readonly dialogRef: MatDialogRef<LocationManagementTooltipDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ITooltipDialogData
  ) { }

  ngOnInit() {
    this.tooltips = this.data?.tooltips?.map(f => {
      return {
        code: f?.code,
        definitions: f?.definition?.split('\\n')
      };
    });

    this.field = this.data.field;
    this.selectedCode = this.field?.formControl?.getRawValue()?.code ?? '';
  }

  onSelectClick(event: MouseEvent, code: string): void {
    event?.stopPropagation();
    this.selectTooltip(code);
  }

  selectTooltip(code: string): void {
    this.dialogRef?.close(code);
  }

  trackByTitle(index, item) {
    return item.code;
  }

  close(): void {
    this.dialogRef.close();
  }
};
