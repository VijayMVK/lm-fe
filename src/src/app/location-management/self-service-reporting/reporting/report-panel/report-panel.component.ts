import { Component, DestroyRef, EventEmitter, inject, Input, Output } from '@angular/core';
import { IReportingRow } from 'src/app/location-management/models/reporting-table-row.model';
import {
    REPORT_DOWNLOAD_ERROR_MESSAGE,
    REPORT_DOWNLOAD_SUCCESS_MESSAGE
} from 'src/app/location-management/utils/location-management-messages.constants';
import { IReportConfiguration } from 'src/app/location-management/utils/report-configuration.model';
import { ReportingService } from '../reporting.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-report-panel',
    templateUrl: './report-panel.component.html',
    styleUrls: ['../../../self-service-reporting.scss']
})

export class ReportPanelComponent {
    @Input() panelData: IReportingRow;
    @Output() onClose = new EventEmitter<boolean>();
    reportConfiguration: IReportConfiguration = <IReportConfiguration>{};
    isFormValid: boolean;
    destroyRef = inject(DestroyRef);

    constructor(private readonly jhiAlertService: AlertService, public reportingService: ReportingService) {}

    updateConfiguration($event: { configuration: IReportConfiguration; isValid: boolean }): void {
        if ($event) {
            [this.reportConfiguration, this.isFormValid] = [$event.configuration, $event.isValid];
        } else {
            [this.reportConfiguration, this.isFormValid] = [null, false];
        }
    }

    download() {
        const request = this.reportingService.reportingConfiguration(
            this.reportConfiguration,
            this.panelData.reportType
        );

        request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (res) => {
                if (res?.status === 200) {
                    this.jhiAlertService.success(REPORT_DOWNLOAD_SUCCESS_MESSAGE, null, null);
                } else {
                    this.onError(REPORT_DOWNLOAD_ERROR_MESSAGE);
                }
            },
            error: (error) => this.onError(error.message)
        });
    }

    close() {
        this.onClose.emit(true);
    }

    protected onError(errorMessage: string) {
        this.jhiAlertService.error(errorMessage, null, null);
    }
}
