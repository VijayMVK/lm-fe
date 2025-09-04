import { Pipe, PipeTransform } from '@angular/core';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model';
import { ICountry } from 'app/location-management/utils/models/country.model';

@Pipe({
    name: 'paxCheck'
})
export class PaxCheckPipe implements PipeTransform {

    transform(item: IRegion | ICountry | ICompany, selectedItems: IRegion[] | ICountry[] | ICompany[]): boolean {
        if (!item) {
            return false;
        }
        return selectedItems?.some(data => data?.id === item?.id) ?? false;
    }
}
