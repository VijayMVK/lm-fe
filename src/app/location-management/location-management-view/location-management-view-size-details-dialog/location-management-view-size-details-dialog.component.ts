import { DatePipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LocationSizeDataMappingService } from 'app/location-management/location-size-overview/components/location-size-overview-right-panel/location-size-data-mapping.service';
import { LocationSizePanelService } from 'app/location-management/location-size-overview/components/location-size-overview-right-panel/location-size-panel.service';
import { LocationSizeOverviewService } from 'app/location-management/location-size-overview/location-size-overview.service';
import { UnitsOfMeasureService } from 'app/location-management/units-of-measure/units-of-measure.service';
import { TOTAL_OPERATIONAL_SIZE_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { Observable } from 'rxjs';

@Component({
    selector: 'jhi-location-management-view-size-details-dialog',
    templateUrl: './location-management-view-size-details-dialog.component.html',
    styleUrls: ['../../location-management.scss']
})
export class LocationManagementViewSizeDetailsDialogComponent implements OnInit {
    locationId: number;
    locationSqmData: ILocationSqmInfo;
    TOTAL_OPERATIONAL_SIZE_TOOLTIP = TOTAL_OPERATIONAL_SIZE_TOOLTIP;
    displayedDifference: string;
    displayedDifferenceClass: string;
    unitOfMeasure: string;

    constructor(
        private dialogRef: MatDialogRef<LocationManagementViewSizeDetailsDialogComponent>,
        public locationSizeOverviewService: LocationSizeOverviewService,
        @Inject(MAT_DIALOG_DATA) public data: { locationId: number; unitOfMeasure: string },
        public unitsOfMeasureService: UnitsOfMeasureService,
        public locationSizeDataMappingService: LocationSizeDataMappingService,
        public unitConversionPipe: UnitConversionPipe,
        public helperService: HelperService,
        public datePipe: DatePipe,
        private locationSizePanelService: LocationSizePanelService
    ) {
        this.locationId = data.locationId;
        this.unitOfMeasure = data.unitOfMeasure;
    }

    ngOnInit() {
        this.getUnitOfMeasure();
    }

    private getLocationSizeData() {
        this.getCurrentPeriodLocationSizeData().subscribe(resp => {
            this.locationSqmData = {
                ...resp.body,
                locationSqmCategories: this.locationSizeDataMappingService.mapLocationCategoriesOnReceive(
                    resp.body.locationSqmCategories,
                    this.unitOfMeasure
                ),
                otherFohSqm: this.locationSizeDataMappingService.mapOtherFohSqmOnReceive(resp.body.otherFohSqm, this.unitOfMeasure),
                bohSqm: this.locationSizeDataMappingService.mapBohSqmOnReceive(resp.body.bohSqm, this.unitOfMeasure),
                unmappedSpace: this.locationSizeDataMappingService.mapUnmappedSpaceOnReceive(resp.body.unmappedSpace, this.unitOfMeasure),
                location: this.locationSizeDataMappingService.mapLocationDetailsOnReceive(resp.body.location, this.unitOfMeasure)
            };
            this.updateTotals();
            this.updateDifference();
        });
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(unitOfMeasureResponse => {
            this.unitOfMeasure = unitOfMeasureResponse.body;
            this.getLocationSizeData();
        });
    }

    private updateTotals(): void {
        this.locationSqmData.totalCategorySpace = Number(
            this.locationSizeDataMappingService.getTotalCategories(this.locationSqmData).toFixed(2)
        );
        this.locationSqmData.totalOtherSqm = Number(this.locationSizeDataMappingService.getOtherFoh(this.locationSqmData).toFixed(2));
        this.locationSqmData.totalBackOfHouseSqm = Number(this.locationSizeDataMappingService.getTotalBoh(this.locationSqmData).toFixed(2));
        this.locationSqmData.unmappedSpace = Number(
            this.locationSizeDataMappingService.getTotalUnmappedSpace(this.locationSqmData).toFixed(2)
        );
        this.locationSqmData.totalFrontOfHouseSqm = Number(
            (this.locationSqmData.totalCategorySpace + this.locationSqmData.totalOtherSqm).toFixed(2)
        );
        this.locationSqmData.totalSqm = Number(this.locationSizeDataMappingService.getTotalSqm(this.locationSqmData).toFixed(2));
        this.updateDifference();
    }

    private updateDifference(): void {
        this.displayedDifference = this.locationSizePanelService.computeDifference(
            this.locationSqmData.location.shopSize.totalCommercialSpace,
            this.locationSqmData.totalSqm
        );

        this.displayedDifferenceClass = this.locationSizePanelService.getDisplayClass(
            this.locationSqmData.location.shopSize.totalCommercialSpace,
            this.locationSqmData.totalSqm
        );
    }

    getCurrentPeriodLocationSizeData(): Observable<HttpResponse<ILocationSqmInfo>> {
        const id = this.locationId;
        const params = {
            period: this.datePipe.transform(new Date(), 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.getLocationSize(id, params);
    }

    close(): void {
        this.dialogRef.close();
    }
}
