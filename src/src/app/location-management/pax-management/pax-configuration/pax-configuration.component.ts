import { Component, ViewChild } from '@angular/core';
import { IPaxConfigurationSelection } from 'app/location-management/utils/pax-configuration-selection.model';
import { IVersion } from 'app/location-management/utils/version.model';
import { PaxConfigurationVersionsOverviewComponent } from './pax-configuration-versions-overview/pax-configuration-versions-overview.component';
import { AlertService } from 'app/location-management/utils/services/alert.service';

@Component({
    selector: 'jhi-pax-configuration',
    templateUrl: './pax-configuration.component.html',
    styleUrls: ['../../pax-management.scss']
})
export class PaxConfigurationComponent {
    @ViewChild('versionsOverview') versionsOverview: PaxConfigurationVersionsOverviewComponent;
    successMessage = 'Configuration version has been successfully saved!';
    paxConfiguration: IPaxConfigurationSelection;
    version: IVersion;
    previousVersion: IVersion;

    constructor(private readonly alertService: AlertService) {}

    updateConfiguration($event: IPaxConfigurationSelection): void {
        this.paxConfiguration = $event;
        if (!$event) {
            this.closeEditor();
        }
    }

    updateVersion($event: IVersion): void {
        this.version = $event;
    }

    updatePreviousVersion($event: IVersion): void {
        this.previousVersion = $event;
    }

    closeEditor(shouldRefreshVersions?: boolean): void {
        this.updateVersion(null);
        delete this.versionsOverview.selectedVersion;
        this.versionsOverview.isEditorOpen = false;

        if (shouldRefreshVersions) {
            this.refreshVersions();
            this.onSuccess();
        }
    }

    refreshVersions(): void {
        if (this.versionsOverview.hasVersions) {
            this.versionsOverview.versionsTable.reset();
        } else {
            this.versionsOverview.hasVersions = true;
        }
    }

    onSuccess(): void {
        this.alertService.success(this.successMessage, null, null);
    }
}
