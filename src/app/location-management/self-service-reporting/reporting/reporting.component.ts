import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ReportingDataService } from './reporting-data.service';
import { IReportingRow } from 'app/location-management/models/reporting-table-row.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-reporting',
    templateUrl: './reporting.component.html',
    styleUrls: ['../../self-service-reporting.scss']
})
export class ReportingComponent implements OnInit {
    destroyRef = inject(DestroyRef);
    showPanel = false;
    panelData: IReportingRow = <IReportingRow>{};

    constructor(public reportingDataService: ReportingDataService) {}

    ngOnInit() {
        this.listenToDownloadChanges();
    }

    listenToDownloadChanges() {
        this.reportingDataService
            .getDownloadData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((resp: IReportingRow) => {
                this.panelData = resp;
                this.openPanel();
            });
    }

    openPanel() {
        this.showPanel = true;
    }

    closePanel() {
        this.showPanel = false;
    }
}
