import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { UnitsOfMeasureBroadcastService } from 'app/location-management/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/location-management/units-of-measure/units-of-measure.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-overview',
    templateUrl: './location-layout-overview.component.html',
    styleUrls: ['../../location-layout.scss']
})
export class LocationLayoutOverviewComponent implements OnInit {
    isLocationLayoutMember: boolean;
    unitOfMeasure: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService,
        private readonly unitsOfMeasureService: UnitsOfMeasureService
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
        this.unitsOfMeasureService.getUnitOfMeasure()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.unitOfMeasure = resp.body;
        });
    }
}
