import { Pipe, PipeTransform } from '@angular/core';
import { IPaxByTerminalGridColumn } from 'app/location-management/utils/pax-by-terminal-column.model';

@Pipe({
    name: 'paxTooltip'
})
export class PaxTooltipPipe implements PipeTransform {

    transform(rowData, col: IPaxByTerminalGridColumn): string {
        if (rowData?.hfmShopCode && rowData?.localStoreName && col?.field === 'globalCode') {
            return `HFM: ${rowData.hfmShopCode} - Name: ${rowData.localStoreName}`;
        }
        return rowData[col.field];
    }
}
