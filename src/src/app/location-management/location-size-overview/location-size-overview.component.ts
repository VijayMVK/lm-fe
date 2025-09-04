import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ILocationGeneralInfo } from '../models/location-general-info.model';
import { LocationSizeOverviewService } from './location-size-overview.service';
import { UnitsOfMeasureBroadcastService } from '../units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from '../units-of-measure/units-of-measure.service';
import { RIGHT_PANEL_OPENING_MODS } from '../utils/right-panel-opening-mods.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-overview',
    templateUrl: './location-size-overview.component.html',
    styleUrls: ['../location-management.scss']
})
export class LocationSizeOverviewComponent implements OnInit, OnDestroy {
    private readonly destroyRef = inject(DestroyRef);
    
    location: ILocationGeneralInfo;
    openingMode: string;
    period: Date;
    dialogWidth = '500px';
    unitOfMeasure: string;

    constructor(
        private unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService,
        public locationSizeOverviewService: LocationSizeOverviewService,
        private unitsOfMeasureService: UnitsOfMeasureService,
        public dialog: MatDialog,
        public datepipe: DatePipe
    ) {}

    ngOnInit() {
        this.getUnitOfMeasure();
        this.listenToUnitOfMeasureChanges();
    }

    listenToUnitOfMeasureChanges(): void {
        this.unitsOfMeasureBroadcastService
            .onUnitOfMeasureChanged()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getUnitOfMeasure();
            });
    }

    getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(resp => {
            this.unitOfMeasure = resp.body;
        });
    }

    setRightPanelParams(event: any): void {
        this.period = event ? event.period : null;
        this.openingMode = event ? event.openingMode : null;
        this.location = event ? event.location : null;
        if (this.openingMode === RIGHT_PANEL_OPENING_MODS.EDIT) {
            this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(true);
        } else {
            this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(false);
        }
    }

    deactivateLock(): void {
        const params = {
            locationId: this.location.locationId,
            period: this.datepipe.transform(this.period, 'dd/MM/yyyy')
        };
        this.locationSizeOverviewService.deactivateLock(params).subscribe();
    }

    ngOnDestroy(): void {
        this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(false);
    }
}
