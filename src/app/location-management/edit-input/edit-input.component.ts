import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NO_CHANGES_TO_BE_SAVED_TOOLTIP } from '../utils/location-management-messages.constants';
import { TRANSIT_LOCATION_TYPES_WITH_IATA } from '../models/transit-location-type-options.constants';

@Component({
    selector: 'jhi-edit-input',
    templateUrl: './edit-input.component.html',
    styleUrls: ['../configuration/configuration-management.scss']
})
export class EditInputComponent implements OnInit {
    @Input() type: any;
    @Input() set value(val: string) {
        if (this.type && TRANSIT_LOCATION_TYPES_WITH_IATA.map(type => type.name).includes(this.type.name)) {
            if (val.split(' - ').length > 1) {
                const [iataCode, ...terminalNameAsArray] = val.split(' - ');
                const terminalName = terminalNameAsArray.join(' - ');
                this.iataCode = iataCode;
                this.initialValue = this.currentValue = terminalName;
            } else {
                this.iataCode = 'N/A';
                this.initialValue = this.currentValue = val;
            }
        } else {
            this.initialValue = this.currentValue = val;
        }

        this.checkChanges();
    }
    @Output() saveEvent: EventEmitter<any> = new EventEmitter<number>();

    iataCode: string;
    initialValue: string;
    currentValue: string;
    valueChanged: boolean;
    NO_CHANGES_TO_BE_SAVED_TOOLTIP = NO_CHANGES_TO_BE_SAVED_TOOLTIP;
    constructor() {}

    ngOnInit() {
        this.currentValue = this.initialValue;
    }

    checkChanges(): void {
        this.valueChanged = this.initialValue !== this.currentValue;
    }

    onSave(): void {
        let terminalName;
        if (this.type && TRANSIT_LOCATION_TYPES_WITH_IATA.map(type => type.name).includes(this.type.name)) {
            terminalName = `${this.iataCode} - ${this.currentValue}`;
        } else {
            terminalName = this.currentValue;
        }
        this.saveEvent.emit(terminalName);
    }
}
