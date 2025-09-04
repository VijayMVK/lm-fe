import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { OrganicGrowthHistoryDialogComponent } from './organic-growth-history-dialog.component';

@Injectable({
    providedIn: 'root'
})
export class OrganicGrowthHistoryDialogService {

    openHistoryPopUp(selectedField: string, label: string, dialog: MatDialog, ogId: number, dialogWidth: string): void {
        dialog.open(OrganicGrowthHistoryDialogComponent, {
            data: { selectedField, label, ogId },
            width: dialogWidth
        });
    }
}
