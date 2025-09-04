import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BackOfficeAddEditComponent } from './back-office-add-edit.component';
import { BackOfficeService } from '../back-office.service';
import { ConfigurationFormService } from '../../configuration-form.service';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ActivatedRoute, Router } from '@angular/router';
import { IsConfigurationFieldDisabledPipe } from 'app/location-management/utils/is-configuration-field-disabled.pipe';
import { HasCellErrorPipe } from 'app/location-management/utils/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/location-management/utils/get-field-error.pipe';
import { BACK_OFFICE_FORM_FIELDS } from './back-office-form-fields.constants';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';

jest.mock('../back-office.service');
jest.mock('../../configuration-form.service');
jest.mock('app/location-management/utils/services/alert.service');
jest.mock('app/location-management/utils/services/helper.service');

describe('BackOfficeAddEditComponent', () => {
    let component: BackOfficeAddEditComponent;
    let fixture: ComponentFixture<BackOfficeAddEditComponent>;
    let backOfficeService: any;
    let formBuilder: FormBuilder;
    let alertService: AlertService;
    let router: Router;
    let configurationFormService: ConfigurationFormService;

    beforeEach(async () => {
        backOfficeService = {
            saveNewBackOffice: jest.fn(),
            saveExistingBackOffice: jest.fn(),
            getBackOfficeCode: jest.fn(() => of({})),
            getBackOfficeDetails: jest.fn(() => of({}))
        };
        await TestBed.configureTestingModule({
            imports: [HttpClientTestingModule, ReactiveFormsModule],
            declarations: [BackOfficeAddEditComponent, IsConfigurationFieldDisabledPipe, HasCellErrorPipe, GetFieldErrorPipe],
            providers: [
                FormBuilder,
                MatDialog,
                ConfigurationFormService,
                { provide: ActivatedRoute, useValue: { params: of({ id: '123' }) } },
                { provide: BackOfficeService, useValue: backOfficeService },
                AlertService,
                HelperService
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(BackOfficeAddEditComponent);
        component = fixture.componentInstance;
        backOfficeService = TestBed.inject(BackOfficeService);
        alertService = TestBed.inject(AlertService);
        formBuilder = TestBed.inject(FormBuilder);
        router = TestBed.inject(Router);
        configurationFormService = TestBed.inject(ConfigurationFormService);
        component.addEditForm = formBuilder.group({
            backOffice: formBuilder.group({
                code: ['123']
            }),
            company: [null],
            country: [null],
            branch: [null]
        });
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call saveNewBackOffice and handle success', () => {
        component.requestData = {
            backOffice: { code: '123', name: 'Test Back Office' }
        };
        backOfficeService.saveNewBackOffice.mockReturnValue(of({}));
        component.saveNewBackOffice();
        expect(component.formErrors).toEqual([]);
    });

    it('should call saveNewBackOffice and handle error (400)', () => {
        component.requestData = {
            backOffice: {
                code: 'code',
                name: 'name'
            }
        };
        const errorResponse = new HttpErrorResponse({ error: { code: 400, message: 'Error' } });
        backOfficeService.saveNewBackOffice.mockReturnValue(throwError(() => errorResponse));
        component.saveNewBackOffice();
        expect(component.formErrors.length).toEqual(0);
    });

    it('should call saveExistingBackOffice and handle success', () => {
        component.requestData = {
            backOffice: { code: '123', name: 'Existing Back Office' },
            company: { id: 1 },
            country: { id: 1 },
            branch: { id: 1 }
        };
        component.backOfficeId = 1;
        backOfficeService.saveExistingBackOffice.mockReturnValue(of({}));
        component.updateExistingBackOffice();
        expect(component.formErrors).toEqual([]);
    });

    it('should call saveExistingBackOffice and handle error (400)', () => {
        component.requestData = {
            backOffice: { code: '123', name: 'Existing Back Office' },
            company: { id: 1 },
            country: { id: 1 },
            branch: { id: 1 }
        };
        const errorResponse = new HttpErrorResponse({ error: { code: 400, message: 'Error' } });
        backOfficeService.saveExistingBackOffice.mockReturnValue(throwError(() => errorResponse));
        component.updateExistingBackOffice();
        expect(component.formErrors.length).toEqual(0);
    });

    it('should call updateAfterError and handle error (no 400 code)', () => {
        const errorResponse = new HttpErrorResponse({ error: { code: 500, message: 'Internal Server Error' } });
        jest.spyOn(component, 'onError');
        component.updateAfterError(errorResponse);
        expect(component.onError).toHaveBeenCalled();
    });

    it('should disable entity existent fields', () => {
        const mockFields = [
            { subFields: [{ field: 'test' }] },
            { subFields: [] }
        ];
        jest.spyOn(component, 'disableEntityExistentFields');
        component.disableEntityExistentFields(mockFields);
        expect(component.disableEntityExistentFields).toHaveBeenCalledWith(mockFields);
    });

    it('should call alertService on error (message provided)', () => {
        const errorMessage = 'Error message';
        jest.spyOn(alertService, 'error');
        component.onError(errorMessage);
        expect(alertService.error).toHaveBeenCalled();
    });

    it('should call alertService on error (default)', () => {
        jest.spyOn(alertService, 'error');
        component.onError();
        expect(alertService.error).toHaveBeenCalled();
    });

    it('should navigate back', () => {
        const navigateSpy: jest.SpyInstance = jest.spyOn(router, 'navigate');

        component.navigateBack();

        expect(navigateSpy).toHaveBeenCalledWith(['/configuration/back-office']);
    });

    it('onBranchChange should trigger getBackOfficeCode', () => {
        const getBackOfficeCodeSpy = jest.spyOn(backOfficeService, 'getBackOfficeCode');
        const event = { source: null, option: null };
        component.addEditForm.get('company').setValue({id: 1});
        component.addEditForm.get('branch').setValue({id: 1});

        component.onBranchChange(event,{});

        expect(getBackOfficeCodeSpy).toHaveBeenCalled();
    });

    it('getBackOfficeDetails should set description', () => {
        const resp: any = of(new HttpResponse({body: {
            name: 'name',
            country: {},
            company: {},
            branch: {},
            backOffice: {}
        }}));
        const getBackOfficeDetailsSpy = jest.spyOn(backOfficeService, 'getBackOfficeDetails').mockReturnValue(resp);
        jest.spyOn(configurationFormService, 'initFormControls').mockReturnValue(new UntypedFormGroup({
            backOffice: new FormGroup({
                code: new FormControl()
            }),
            country: new FormControl(),
            company: new FormControl(),
            branch: new FormControl()
        }));

        component.getBackOfficeDetails();

        expect(getBackOfficeDetailsSpy).toHaveBeenCalled();
        expect(component.backOfficeDescription).toEqual(`Edit BackOffice: name`);
    });

    it('should early return if field has no onChange', () => {
        const countryField = BACK_OFFICE_FORM_FIELDS.find(f =>f.field === 'country');
        delete countryField.onChange;
        const event: MatAutocompleteSelectedEvent = {
            source: null,
            option: null
        };
        const countryChangeSpy = jest.spyOn(component, 'onCountryChange');

        component.onFieldChange(event, countryField);

        expect(countryChangeSpy).not.toHaveBeenCalled();
    });

    it('should trigger OnBlur from onFieldBlur method', () => {
        const onAutocompleteBlurSpy = jest.spyOn(component, 'onAutocompleteBlur');
        const field = BACK_OFFICE_FORM_FIELDS.find(f => f.field === 'country');
        const event = {
            source: null,
            option: null
        };
        field.formControl = new FormControl();

        component.onFieldBlur(field, event, {});

        expect(onAutocompleteBlurSpy).toHaveBeenCalled();
    });
});

describe('On Search', () => {
    let component: BackOfficeAddEditComponent;
    let fixture: ComponentFixture<BackOfficeAddEditComponent>;
    let formBuilder: UntypedFormBuilder;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [HttpClientTestingModule, ReactiveFormsModule],
            declarations: [BackOfficeAddEditComponent],
            providers: [
                UntypedFormBuilder,
                { provide: BackOfficeService, useValue: { getCountries: jest.fn(() => of({ body: { content: [] } })), getCompaniesByCountry: jest.fn(() => of({ body: [] })), getBranchesCompany: jest.fn(() => of({ content: [] })), getBackOfficeCode: jest.fn(() => of({ body: 'CODE' })) } },
                { provide: ConfigurationFormService, useValue: { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } },
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn() } },
                { provide: Router, useValue: { navigate: jest.fn() } },
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                { provide: MatDialog, useValue: {} },
                { provide: HelperService, useValue: { addLabelAndSortByCode: jest.fn(() => []), setLabelOnEntity: jest.fn(() => 'label') } }
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(BackOfficeAddEditComponent);
        component = fixture.componentInstance;
        formBuilder = TestBed.inject(UntypedFormBuilder);
        component.addEditForm = formBuilder.group({
            backOffice: formBuilder.group({ code: ['123'] }),
            company: [null],
            country: [null],
            branch: [null]
        });
    });

    it('should call onAutocompleteSearch and early return', () => {
        const field = {};
        expect(() => component.onAutocompleteSearch(field, {})).not.toThrow();
    });
    it('should call onAutocompleteSearch and call search', () => {
        const field = { onSearch: 'onCountrySearch' };
        const spy = jest.spyOn(component, 'onCountrySearch').mockImplementation();
        component.onAutocompleteSearch(field, {});
        expect(spy).toHaveBeenCalled();
    });
    it('should call onCompanyChange and setBackOfficeCode', () => {
        const spy = jest.spyOn(component as any, 'setBackOfficeCode').mockImplementation();
        component.onCompanyChange({});
        expect(spy).toHaveBeenCalled();
    });
    it('should enable and disable fields', () => {
        component.addEditForm.addControl('test', formBuilder.control(''));
        const field = { formControlName: 'test' };
        component.enableField(field);
        component.disableField(field);
        expect(component.addEditForm.controls['test'].enabled).toBe(false);
    });
    it('should clearField with event.target.value empty', () => {
        const field = { formControl: formBuilder.control('') };
        component.clearField(field, { target: { value: '' } });
        expect(field.formControl.value).toBe('');
    });
    it('should clearField for country', () => {
        const field = { field: 'country', formControl: formBuilder.control(''), formControlName: 'country' };
        component.fields = [
            { field: 'company', formControl: formBuilder.control(''), formControlName: 'company' },
            { field: 'branch', formControl: formBuilder.control(''), formControlName: 'branch' }
        ];
        component.addEditForm.addControl('company', formBuilder.control(''));
        component.addEditForm.addControl('branch', formBuilder.control(''));
        component.clearField(field);
        expect(component.fields[0].formControl.value).toBe(null);
    });
    it('should call onCountrySearch and update countries', () => {
        component.helperService = { addLabelAndSortByCode: jest.fn(() => [{ id: 1 }]) } as any;
        component.backOfficeService = { getCountries: jest.fn(() => of({ body: { content: [{ id: 1 }] } })) } as any;
        component.onCountrySearch({ target: { value: 'test' } });
        expect(component.countries).toBeDefined();
    });
    it('should call onCompanySearch and update companies', () => {
        component.helperService = { addLabelAndSortByCode: jest.fn(() => [{ id: 1 }]) } as any;
        component.backOfficeService = { getCompaniesByCountry: jest.fn(() => of({ body: [{ id: 1 }] })) } as any;
        component.addEditForm.controls['country'].setValue({ id: 1 });
        component.onCompanySearch({ target: { value: 'test' } });
        expect(component.companies).toBeDefined();
    });
    it('should call onBranchSearch and update branches', () => {
        component.helperService = { addLabelAndSortByCode: jest.fn(() => [{ id: 1 }]) } as any;
        component.backOfficeService = { getBranchesCompany: jest.fn(() => of({ content: [{ id: 1 }] })) } as any;
        component.addEditForm.controls['country'].setValue({ id: 1 });
        component.onBranchSearch({ target: { value: 'test' } });
        expect(component.branches).toBeDefined();
    });
    it('should call onAutocompleteBlur and clearField if value is string', () => {
        const field = { formControl: formBuilder.control('') };
        const spy = jest.spyOn(component, 'clearField').mockImplementation();
        component.onAutocompleteBlur(field, {}, 'string');
        expect(spy).toHaveBeenCalled();
    });
    it('should call isBackOfficeExistent', () => {
        component.backOfficeId = 1;
        expect(component.isBackOfficeExistent()).toBe(true);
    });
});
