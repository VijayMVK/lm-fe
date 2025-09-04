import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SelfServiceReportingService } from './self-service-reporting.service';

@Component({
    selector: 'jhi-self-service-reporting',
    templateUrl: './self-service-reporting.component.html',
    styleUrls: ['../self-service-reporting.scss']
})
export class SelfServiceReportingComponent implements OnInit {
    defaultSsrPage = 'reporting';

    constructor(private route: ActivatedRoute, public router: Router, public selfService: SelfServiceReportingService) {}

    ngOnInit() {
        // Since this component is now loaded via lazy loading, 
        // we don't need to check routing - just initialize
    }

    routeToDefault(): void {
        this.router.navigate([this.defaultSsrPage], { relativeTo: this.route });
    }

    routeToReporting(): void {
        this.router.navigate(['reporting'], { relativeTo: this.route });
    }

    routeToDownloadableReports(): void {
        this.clearNotification();
        this.router.navigate(['downloadable-reports'], { relativeTo: this.route });
    }

    clearNotification() {
        this.selfService.isNotification = false;
    }
}
