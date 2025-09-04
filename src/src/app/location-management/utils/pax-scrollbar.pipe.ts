import { Pipe, PipeTransform } from '@angular/core';
import { Table } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { HelperService } from 'app/location-management/utils/services/helper.service';

@Pipe({
    name: 'paxScrollbar'
})
export class PaxScrollbarPipe implements PipeTransform {
    constructor(private helperService: HelperService) { }

    transform(mainStoreTable: Table | TreeTable, checkHorizontalScrollbar: boolean): boolean {
        if (!mainStoreTable) {
            return false;
        }
        if (checkHorizontalScrollbar) {
            return this.helperService.gridHasHorizontalScrollbar(mainStoreTable);
        } else {
            return this.helperService.gridHasVerticalScrollbar(mainStoreTable);
        }
    }
}
