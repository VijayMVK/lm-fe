import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SELF_SERVICE_SUBMODULE_ROUTES } from '../routes/self-service-submodule.routes';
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
        if (!this.attemptsToAccessSelfServiceSpecificPage()) {
            this.routeToDefault();
        }
    }

    attemptsToAccessSelfServiceSpecificPage(): boolean {
        const mainRoute = `/${SELF_SERVICE_SUBMODULE_ROUTES[0].path}`;
        const specificRoutes = SELF_SERVICE_SUBMODULE_ROUTES[0].children.map(child => `${mainRoute}/${child.path}`);
        return specificRoutes.includes(this.router.url);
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
