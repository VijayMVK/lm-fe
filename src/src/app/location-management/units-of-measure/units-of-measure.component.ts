import { Component, OnDestroy, OnInit } from '@angular/core';
import { UNITS_OF_MEASURE } from './units-of-measure.constants';
import { IUnitOfMeasure } from '../utils/unit-of-measure.model';
import { UnitsOfMeasureBroadcastService } from './units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from './units-of-measure.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
    selector: 'jhi-units-of-measure',
    templateUrl: './units-of-measure.component.html',
    styleUrls: ['../location-management.scss']
})
export class UnitOfMeasureComponent implements OnInit, OnDestroy {
    forbidUnitOfMeasureChange: boolean;
    UNITS_OF_MEASURE = UNITS_OF_MEASURE;
    selectedValue: IUnitOfMeasure;
    unsubscribe$ = new Subject<void>();

    constructor(
        private unitsOfMeasureBroadcastService: UnitsOfMeasureBroadcastService,
        private unitsOfMeasureService: UnitsOfMeasureService
    ) {}

    ngOnInit() {
        this.getUnitOfMeasure();
        this.listenToForbidUniOfMeasureChanges();
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(resp => {
            this.selectedValue = UNITS_OF_MEASURE.find(unit => unit.value === resp.body);
        });
    }

    listenToForbidUniOfMeasureChanges(): void {
        this.unitsOfMeasureBroadcastService
            .onForbidUnitOfMeasureChange()
            .pipe(takeUntil(this.unsubscribe$))
            .subscribe(resp => {
                this.forbidUnitOfMeasureChange = resp;
            });
    }

    onSelectionChange(): void {
        const params = {
            uom: this.selectedValue.value
        };

        this.unitsOfMeasureService.saveUnitOfMeasure(params).subscribe(() => {
            this.unitsOfMeasureBroadcastService.emitUnitOfMeasureChanged();
        });
    }

    ngOnDestroy(): void {
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }
}
