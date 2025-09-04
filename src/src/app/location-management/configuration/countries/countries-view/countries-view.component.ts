import { Component, DestroyRef, inject, OnInit} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CountryFormField } from 'app/location-management/utils/models/form-field.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { COUNTRIES_FORM_FIELDS } from '../countries-add-edit/countries-form-fields.constants';
import { CountriesService } from '../countries.service';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-countries-view',
    templateUrl: './countries-view.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class CountriesViewComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    fields: CountryFormField[];
    requestData: IManagementCountry;
    countryDescription: string;
    countryId: number;

    constructor(public countriesService: CountriesService, public activatedRoute: ActivatedRoute, public router: Router) {}

    ngOnInit() {
        this.fields = _cloneDeep(COUNTRIES_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.countryId = data.id;
                this.getCountryDetails();
            }
        });
    }

    getCountryDetails(): void {
        this.countriesService
            .getCountryDetails(this.countryId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = resp.body;
                this.countryDescription = `View Country: ${this.requestData.name}`;
            });
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/countries']);
    }
}
