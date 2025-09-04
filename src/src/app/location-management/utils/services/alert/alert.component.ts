import {Component, OnDestroy, OnInit} from '@angular/core';
import { AlertService } from '../alert.service';

@Component({
    selector: 'lm-jhi-alert',
    template: `
        <div class="alerts" role="alert">
            <div *ngFor="let alert of alerts" [ngClass]="setClasses(alert)">
                <ngb-alert *ngIf="alert && alert.type && alert.msg" [type]="alert.type" (close)="alert.close(alerts)">
                    <pre [innerHTML]="alert.msg"></pre>
                </ngb-alert>
            </div>
        </div>
    `,
    styleUrls: ['alert.component.scss']
})
export class JhiAlertComponent implements OnInit, OnDestroy {
    alerts: any[];

    constructor(private readonly alertService: AlertService) {}

    ngOnInit() {
        this.alerts = this.alertService.get();
    }

    setClasses(alert) {
        return {
            toast: !!alert.toast,
            [alert.position]: true
        };
    }

    ngOnDestroy() {
        this.alerts = [];
    }
}
