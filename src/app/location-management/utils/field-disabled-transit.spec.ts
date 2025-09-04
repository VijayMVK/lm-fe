import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { IsFieldDisabledTransit } from './field-disabled-transit.pipe';

describe('IsFieldDisabledTransit', () => {
    let pipe: IsFieldDisabledTransit;

    beforeEach(() => {
        pipe = new IsFieldDisabledTransit();
    });

    it('should return true if field is "cities" and control is disabled', () => {
        const form = new UntypedFormGroup({
            cities: new UntypedFormControl({ value: '', disabled: true }),
            country: new UntypedFormControl('AB'),
        });

        const result = pipe.transform('cities', form, null);
        expect(result).toBe(true);
    });

    it('should return true if field is "cities" and "country" has no value', () => {
        const form = new UntypedFormGroup({
            cities: new UntypedFormControl({ value: '', disabled: false }),
            country: new UntypedFormControl(''),
        });

        const result = pipe.transform('cities', form, null);
        expect(result).toBe(true);
    });

    it('should return false if field is "cities" is enabled and "country" has value', () => {
        const form = new UntypedFormGroup({
            cities: new UntypedFormControl({ value: '', disabled: false }),
            country: new UntypedFormControl('value'),
        });

        const result = pipe.transform('cities', form, 'value');
        expect(result).toBe(false);
    });

    it('should return false if field is "terminals"', () => {
        const form = new UntypedFormGroup({
            terminals: new UntypedFormControl({ value: '', disabled: true }),
        });

        const result = pipe.transform('terminals', form, null);
        expect(result).toBe(false);
    });

    it('should return true if control for given field is disabled (default case)', () => {
        const form = new UntypedFormGroup({
            name: new UntypedFormControl({ value: '', disabled: true }),
        });

        const result = pipe.transform('name', form, null);
        expect(result).toBe(true);
    });

    it('should return false if control for given field is enabled (default case)', () => {
        const form = new UntypedFormGroup({
            name: new UntypedFormControl({ value: '', disabled: false }),
        });

        const result = pipe.transform('name', form, null);
        expect(result).toBe(false);
    });

    it('should return false if control does not exist', () => {
        const form = new UntypedFormGroup({});

        const result = pipe.transform('unknown', form, null);
        expect(result).toBe(false);
    });

    it('should return false if field is undefined', () => {
        const form = new UntypedFormGroup({
            test: new UntypedFormControl({ value: '', disabled: true }),
        });

        const result = pipe.transform(undefined, form, null);
        expect(result).toBe(false);
    });
});
