import { Component } from '@angular/core';
import { IPanel } from '../models/organic-growth-general-info.model';

@Component({
    selector: 'jhi-organic-growth-overview',
    templateUrl: './organic-growth-overview.component.html',
    styleUrls: ['../organic-growth.scss']
})
export class OrganicGrowthOverviewComponent {
    panelData: IPanel;

    togglePanel(panelData: IPanel | null) {
        this.panelData = panelData;
    }
}
