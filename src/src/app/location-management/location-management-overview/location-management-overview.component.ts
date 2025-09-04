import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { LocationManagementPermissionsService } from '../utils/location-management-permissions.service';
import { UnitsOfMeasureBroadcastService } from '../units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from '../units-of-measure/units-of-measure.service';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-overview',
    templateUrl: './location-management-overview.component.html',
    styleUrls: ['../location-management.scss']
})
export class LocationManagementOverviewComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    isLocationSizeManagerOnly: boolean;
    unitOfMeasure: string;

    constructor(
        private locationManagementPermissionsService: LocationManagementPermissionsService,
        private unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService,
        private unitsOfMeasureService: UnitsOfMeasureService,
        private stateStorageService: StateStorageService
    ) {}

    ngOnInit() {
        this.checkIfUserIsLocationSizeManagerOnly();
        this.getUnitOfMeasure();
        this.listenToUnitOfMeasureChanges();
        this.stateStorageService.resetLayoutState();
    }

    checkIfUserIsLocationSizeManagerOnly(): void {
        this.isLocationSizeManagerOnly = this.locationManagementPermissionsService.isLocationSizeManagerOnly();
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
        this.unitsOfMeasureService.getUnitOfMeasure().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.unitOfMeasure = resp.body;
        });
    }
}
