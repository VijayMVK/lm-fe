import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';


import { ITransitLocation } from 'app/location-management/models/transit-location.model';
import { TRANSIT_LOCATIONS_FORM_FIELDS } from '../transit-locations-add-edit/transit-locations-form-field.constants';
import { TransitLocationsFormService } from '../transit-locations-form.service';
import { TransitLocationsService } from '../transit-locations.service';
import { TransitLocationFormField } from 'app/location-management/utils/models/form-field.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-transit-locations-view',
    templateUrl: './transit-locations-view.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class TransitLocationsViewComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    fields: TransitLocationFormField[];
    transitLocationDescription: string;
    transitLocationId: number;
    requestData: ITransitLocation;

    constructor(
        public transitLocationsFormService: TransitLocationsFormService,
        public transitLocationsService: TransitLocationsService,
        public activatedRoute: ActivatedRoute,
        public helperService: HelperService,
        public router: Router
    ) {}

    ngOnInit() {
        this.fields = _cloneDeep(TRANSIT_LOCATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.transitLocationId = data.id;
                this.getTransitLocationDetails();
            }
        });
    }

    getTransitLocationDetails(): void {
        this.transitLocationsService.getTransitLocationDetails(this.transitLocationId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.requestData = this.transitLocationsFormService.mapTransitLocationToForm(resp);
            this.transitLocationsFormService.updateName(this.requestData);
            this.transitLocationDescription = `View Transit Location: ${this.requestData.description}`;
        });
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/transit-locations']);
    }
}
