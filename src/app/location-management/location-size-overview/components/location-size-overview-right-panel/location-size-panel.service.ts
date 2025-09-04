import { DecimalPipe } from '@angular/common';
import { Injectable } from '@angular/core';
@Injectable({
    providedIn: 'root'
})
export class LocationSizePanelService {
    constructor(private decimalPipe: DecimalPipe) {}

    computeDifference(totalCommercialSpace: number, totalSqm: number): string {
        totalCommercialSpace = totalCommercialSpace || 0;
        totalSqm = totalSqm || 0;
        const difference = totalCommercialSpace - totalSqm;
        const displayedDifference = this.decimalPipe.transform(difference, '1.2-2');
        if (difference > 0) {
            return `(+${displayedDifference})`;
        }
        return `(${displayedDifference})`;
    }

    getDisplayClass(totalCommercialSpace: number, totalSqm: number): string {
        totalCommercialSpace = totalCommercialSpace || 0;
        totalSqm = totalSqm || 0;
        return totalCommercialSpace === totalSqm ? 'green' : 'red';
    }
}
