import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { PaxOverviewParamsService } from '../../pax-overview-params.service';
import { PaxOverviewService } from '../../pax-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-rule-visualization-dialog',
    templateUrl: './pax-rule-visualization-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss']
})
export class PaxRuleVisualizationDialogComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    configuration: IPaxOverviewSelection;
    period: IPaxPeriod;
    granularity;
    rule: string;

    constructor(
        @Inject(MAT_DIALOG_DATA)
        public data: { configuration: IPaxOverviewSelection; period: IPaxPeriod; granularity },
        public readonly dialogRef: MatDialogRef<PaxRuleVisualizationDialogComponent>,
        public paxOverviewService: PaxOverviewService,
        public datePipe: DatePipe,
        public paxOverviewParamsService: PaxOverviewParamsService
    ) {
        this.configuration = this.data.configuration;
        this.period = this.data.period;
        this.granularity = this.data.granularity;
    }

    ngOnInit() {
        this.getRule();
    }

    getRule(): void {
        const params = {
            subregionId: this.configuration.subregions[0].id,
            countryId: this.configuration.countries[0].id,
            companyId: this.configuration.companies.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getRule(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.setAggregationRule(resp.body);
        });
    }

    setAggregationRule(body: any): void {
        const nbsp = '&nbsp;';
        const cssClass = 'text-dark';
        const tag = 'span';
        const separator = `<${tag} class="${cssClass}">${nbsp}+${nbsp}</${tag}>`;
        this.rule = body
            .map(row => `${row.airportTerminalDescription}/${row.terminalPassengerType}`)
            .join(separator);
    }

    close(): void {
        this.dialogRef.close();
    }
}
