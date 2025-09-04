import { Injectable } from '@angular/core';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { SQM_VALUE } from 'app/location-management/units-of-measure/units-of-measure.constants';
import { IBohSqm } from 'app/location-management/utils/boh-sqm.model';
import { ILocationSqmCategory } from 'app/location-management/utils/location-sqm-category.model';
import { ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';
import { IOtherFohSqm } from 'app/location-management/utils/other-foh-sqm.model';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { HelperService } from 'app/location-management/utils/services/helper.service';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeDataMappingService {
    constructor(private unitConversionPipe: UnitConversionPipe, private helperService: HelperService) {}

    mapLocationCategoriesOnReceive(locationSqmCategories: ILocationSqmCategory[], unitOfMeasure: string): ILocationSqmCategory[] {
        if (!locationSqmCategories) {
            return [];
        }
        const sortedCategories = [...locationSqmCategories]?.sort((c1, c2) => {
            const firstCategoryCode = parseInt(c1.category.code, 10);
            const secondCategory2Code = parseInt(c2.category.code, 10);
            return firstCategoryCode > secondCategory2Code ? 1 : -1;
        });

        const labeledCategories = sortedCategories.map(category => ({
            ...category,
            area: this.unitConversionPipe.transform(category.area, SQM_VALUE, unitOfMeasure),
            displayedArea: this.unitConversionPipe.transform(category.area, SQM_VALUE, unitOfMeasure),
            category: {
                ...category.category,
                label: this.helperService.setLabelOnEntity(category.category, ['code', 'description'])
            }
        }));

        return labeledCategories;
    }

    mapOtherFohSqmOnReceive(otherFohSqm: IOtherFohSqm, unitOfMeasure: string): IOtherFohSqm {
        return {
            ...otherFohSqm,
            marketingPromotions: otherFohSqm
                ? this.unitConversionPipe.transform(otherFohSqm?.marketingPromotions, SQM_VALUE, unitOfMeasure)
                : null,
            marketingPromotionsDisplayed: otherFohSqm
                ? this.unitConversionPipe.transform(otherFohSqm?.marketingPromotions, SQM_VALUE, unitOfMeasure)
                : null,
            cashPos: otherFohSqm ? this.unitConversionPipe.transform(otherFohSqm.cashPos, SQM_VALUE, unitOfMeasure) : null,
            cashPosDisplayed: otherFohSqm ? this.unitConversionPipe.transform(otherFohSqm.cashPos, SQM_VALUE, unitOfMeasure) : null,
            walkway: otherFohSqm ? this.unitConversionPipe.transform(otherFohSqm.walkway, SQM_VALUE, unitOfMeasure) : null,
            walkwayDisplayed: otherFohSqm ? this.unitConversionPipe.transform(otherFohSqm.walkway, SQM_VALUE, unitOfMeasure) : null
        };
    }

    mapBohSqmOnReceive(bohSqm: IBohSqm, unitOfMeasure: string): IBohSqm {
        return {
            ...bohSqm,
            storage: this.unitConversionPipe.transform(bohSqm?.storage, SQM_VALUE, unitOfMeasure),
            storageDisplayed: this.unitConversionPipe.transform(bohSqm?.storage, SQM_VALUE, unitOfMeasure)
        };
    }

    mapUnmappedSpaceOnReceive(unmappedSpace: number, unitOfMeasure: string): number {
        return this.unitConversionPipe.transform(unmappedSpace || 0, SQM_VALUE, unitOfMeasure);
    }

    mapLocationSqmCategoriesOnSave(categories: ILocationSqmCategory[], unitOfMeasure: string): ILocationSqmCategory[] {
        return categories.map(c => {
            const areaValue = this.unitConversionPipe.transform(c.area, unitOfMeasure, SQM_VALUE);
            c.area = Number(areaValue.toFixed(2));
            return c;
        });
    }

    mapOtherFohSqmOnSave(otherFohSqm: IOtherFohSqm, unitOfMeasure: string): IOtherFohSqm {
        const marketingPromotionsValue = this.unitConversionPipe.transform(otherFohSqm?.marketingPromotions, unitOfMeasure, SQM_VALUE);
        const cashPosValue = this.unitConversionPipe.transform(otherFohSqm.cashPos, unitOfMeasure, SQM_VALUE);
        const walkwayValue = this.unitConversionPipe.transform(otherFohSqm.walkway, unitOfMeasure, SQM_VALUE);

        return {
            ...otherFohSqm,
            marketingPromotions: Number(marketingPromotionsValue?.toFixed(2)),
            cashPos: Number(cashPosValue?.toFixed(2)),
            walkway: Number(walkwayValue?.toFixed(2))
        };
    }

    mapBohSqmOnSave(bohSqm: IBohSqm, unitOfMeasure: string): IBohSqm {
        const storageValue = this.unitConversionPipe.transform(bohSqm?.storage, unitOfMeasure, SQM_VALUE);
        return {
            ...bohSqm,
            storage: Number(storageValue?.toFixed(2))
        };
    }

    mapUnmappedSpaceOnSave(unmappedSpace: number, unitOfMeasure: string): number {
        const unmappedSpaceValue = this.unitConversionPipe.transform(unmappedSpace, unitOfMeasure, SQM_VALUE);
        return Number(unmappedSpaceValue.toFixed(2));
    }

    getTotalSqm(locationSqmData: ILocationSqmInfo): number {
        const totalCategories = this.getTotalCategories(locationSqmData);

        const totalFoh = this.getOtherFoh(locationSqmData);

        const totalBoh = this.getTotalBoh(locationSqmData);

        const unmappedSpace = this.getTotalUnmappedSpace(locationSqmData);

        return totalCategories + totalFoh + totalBoh + unmappedSpace;
    }

    getTotalCategories(locationSqmData: ILocationSqmInfo): number {
        return locationSqmData.locationSqmCategories.reduce((sum, category: ILocationSqmCategory) => sum + Number(category.area), 0);
    }

    getOtherFoh(locationSqmData: ILocationSqmInfo): number {
        const otherFohValues = ['cashPos', 'marketingPromotions', 'walkway'];
        let totalFoh = 0;
        if (locationSqmData.otherFohSqm) {
            otherFohValues.forEach(otherFohValue => {
                totalFoh += Number(locationSqmData.otherFohSqm[otherFohValue]);
            });
        }
        return totalFoh || 0;
    }

    getTotalBoh(locationSqmData: ILocationSqmInfo): number {
        return Number(locationSqmData?.bohSqm?.storage) || 0;
    }

    getTotalUnmappedSpace(locationSqmData: ILocationSqmInfo): number {
        return Number(locationSqmData.unmappedSpace) || 0;
    }

    mapLocationDetailsOnReceive(locationSqmData: ILocationDetails, unitOfMeasure: string): ILocationDetails {
        if (!locationSqmData.shopSize) {
            locationSqmData.shopSize = {
                totalCommercialSpace: locationSqmData?.locationOperationalSize?.totalOperationalSpace,
                totalContractualSpace: locationSqmData['totalContractualSpace']
            };
        }
        if (locationSqmData?.locationOperationalSize) {
            locationSqmData.locationOperationalSize.totalOperationalSpace = this.unitConversionPipe.transform(
                locationSqmData.locationOperationalSize.totalOperationalSpace,
                SQM_VALUE,
                unitOfMeasure
            );
        }
        return {
            ...locationSqmData,
            shopSize: {
                totalCommercialSpace: this.unitConversionPipe.transform(
                    locationSqmData.shopSize.totalCommercialSpace,
                    SQM_VALUE,
                    unitOfMeasure
                ),
                totalContractualSpace: this.unitConversionPipe.transform(
                    locationSqmData.shopSize.totalContractualSpace,
                    SQM_VALUE,
                    unitOfMeasure
                )
            }
        };
    }

    mapLocationDetailsOnSave(locationSqmData: ILocationDetails, unitOfMeasure: string): ILocationDetails {
        if (!locationSqmData.shopSize) {
            locationSqmData.shopSize = {
                totalCommercialSpace: locationSqmData?.locationOperationalSize?.totalOperationalSpace,
                totalContractualSpace: locationSqmData['totalContractualSpace']
            };
        }
        if (locationSqmData?.locationOperationalSize) {
            locationSqmData.locationOperationalSize.totalOperationalSpace = this.unitConversionPipe.transform(
                locationSqmData.locationOperationalSize.totalOperationalSpace,
                unitOfMeasure,
                SQM_VALUE
            );
        }
        return {
            ...locationSqmData,
            shopSize: {
                totalCommercialSpace: this.unitConversionPipe.transform(
                    locationSqmData.shopSize.totalCommercialSpace,
                    unitOfMeasure,
                    SQM_VALUE
                ),
                totalContractualSpace: this.unitConversionPipe.transform(
                    locationSqmData.shopSize.totalContractualSpace,
                    unitOfMeasure,
                    SQM_VALUE
                )
            }
        };
    }

    getLastDayOfCurrentMonth(period): Date {
        return new Date(period.getFullYear(), period.getMonth() + 1, 0);
    }
}
