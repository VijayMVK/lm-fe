import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PAX_SUBMODULE_ROUTES } from '../routes/pax-submodule.routes';

@Component({
    selector: 'jhi-pax-overview',
    templateUrl: './pax-management.component.html',
    styleUrls: ['../pax-management.scss']
})
export class PaxManagementComponent implements OnInit {
    defaultPaxPage = 'overview';
    isOverviewPageSelected: boolean;

    constructor(private readonly route: ActivatedRoute, public router: Router) {}

    ngOnInit() {
        if (!this.attemptsToAccessPaxSpecificPage()) {
            this.routeToPaxPage();
        } else {
            this.isOverviewPageSelected = this.router.url.includes(this.defaultPaxPage);
        }
    }

    attemptsToAccessPaxSpecificPage(): boolean {
        const mainRoute = `/${PAX_SUBMODULE_ROUTES[0].path}`;
        const specificRoutes = PAX_SUBMODULE_ROUTES[0].children.map(child => `${mainRoute}/${child.path}`);
        return specificRoutes.includes(this.router.url);
    }

    routeToPaxPage(paxPage: string = this.defaultPaxPage): void {
        this.isOverviewPageSelected = paxPage.includes(this.defaultPaxPage);
        this.router.navigate([paxPage], { relativeTo: this.route });
    }
}
