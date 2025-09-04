import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { PaxOverviewService } from '../../../pax-overview.service';
import { BehaviorSubject } from 'rxjs';
import { FormGroup } from '@angular/forms';
import { IPaxData, IPaxQuarterIndicator, IPaxUploadIndicatorParameter } from 'app/location-management/utils/pax-configuration-selection.model';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { CONFIRMATION_OPTIONS } from 'app/location-management/utils/constants/binary-options.constants';
import { PAX_QUARTER_VALIDATION_NO_TOOLTIP, PAX_QUARTER_VALIDATION_TITLE, PAX_QUARTER_VALIDATION_TOOLTIP } from 'app/location-management/utils/pax-data-upload-indicator-options.constants';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { MONTH_NAMES_LONG } from 'app/location-management/utils/calendar-data.constants';
import { _uniqBy } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-pax-data-quarter-validation',
    templateUrl: 'pax-data-quarter-validation.component.html',
    styleUrls: ['../../../../../pax-management.scss']
})
export class PaxDataQuaterValidationComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    @Input() formGroup: FormGroup;
    @Input() public data: { configuration: IPaxOverviewSelection; paxDataType: IPaxData; dataGranularity: IPaxData };
    @Output() onIndicatorUpdate: EventEmitter<IPaxQuarterIndicator[]> = new EventEmitter();
    title = PAX_QUARTER_VALIDATION_TITLE;
    tooltip = PAX_QUARTER_VALIDATION_TOOLTIP;
    updatedIndicators: IPaxQuarterIndicator[] = [];
    companies: IPaxQuarterIndicator[] = [];
    periods: IPaxQuarterIndicator[] = [];
    paxIndicators: IPaxQuarterIndicator[] = [];
    isPaxSupervisor = false;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(private readonly paxOverviewService: PaxOverviewService, private readonly paxPermissionsService: PaxPermissionsService) { }

    ngOnInit(): void {
        this.isPaxSupervisor = this.paxPermissionsService.isPaxSupervisor();
        this.onIndicatorUpdate.emit(this.updatedIndicators);
        this.getPaxUploadIndicators();
    }

    get paxFormControl() {
        return this.formGroup.controls;
    }

    getPaxIndicator(period: IPaxQuarterIndicator, company: IPaxQuarterIndicator): IPaxQuarterIndicator {
        return this.paxIndicators.find(paxIndicator => paxIndicator?.month === period?.month && paxIndicator?.company?.id === company?.company?.id);
    }

    onIndicatorChange(period: IPaxQuarterIndicator, company: IPaxQuarterIndicator) {
        const index = this.updatedIndicators.findIndex(paxIndicator => paxIndicator?.month === period?.month && paxIndicator?.company?.id === company?.company?.id);
        if (index === -1) {
            this.updatedIndicators.push(this.getPaxIndicator(period, company));
        } else {
            this.updatedIndicators.splice(index, 1);
        }
        this.onIndicatorUpdate.emit(this.updatedIndicators);
    }

    getPaxUploadIndicators(): void {
        const parameter: IPaxUploadIndicatorParameter = {
            type: this.data.paxDataType.value,
            companyIds: this.formGroup.controls.selectedCompanies.value.map(comp => comp.id)
        }
        this.paxOverviewService.getPaxUploadIndicators(parameter).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((response: IPaxQuarterIndicator[]) => {
            this.paxIndicators = response;
            this.mapAdditionalData();
        });
    }

    private mapAdditionalData(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.paxIndicators.forEach((paxIndicator: IPaxQuarterIndicator) => {
            const disable = !this.isPaxSupervisor && paxIndicator.indicator;
            paxIndicator.period = MONTH_NAMES_LONG[paxIndicator.month - 1];
            paxIndicator.tooltip = disable ? PAX_QUARTER_VALIDATION_NO_TOOLTIP : null;
            paxIndicator.indicators = [
                { id: 1, label: CONFIRMATION_OPTIONS.YES, value: true, disable: false },
                { id: 2, label: CONFIRMATION_OPTIONS.NO, value: false, disable: disable }
            ];
        });
        this.companies = _uniqBy(this.paxIndicators, 'company.id').filter(paxIndicator => !!paxIndicator?.company?.id);
        this.periods = _uniqBy(this.paxIndicators, 'month');
        this.loading$.next(false);
    }
}
