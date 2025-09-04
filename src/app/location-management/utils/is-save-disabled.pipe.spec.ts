import { IsSaveDisabledPipe } from './is-save-disabled.pipe';
import { FormGroup, FormControl, Validators } from '@angular/forms';

describe('IsSaveDisabledPipe', () => {
    let pipe: IsSaveDisabledPipe;

    beforeEach(() => {
        pipe = new IsSaveDisabledPipe();
    });

    it('should return false when all mandatory fields are valid', () => {
        const form = new FormGroup({
            name: new FormControl('Company'),
            email: new FormControl('test@example.com')
        });
        const mandatoryFields = ['name', 'email'];

        const result = pipe.transform(form, mandatoryFields);
        expect(result).toBe(false);
    });

    it('should return true when one field is invalid', () => {
        const form = new FormGroup({
            name: new FormControl('', Validators.required),
            email: new FormControl('test@example.com')
        });
        const mandatoryFields = ['name', 'email'];

        const result = pipe.transform(form, mandatoryFields);
        expect(result).toBe(true);
    });

    it('should return true when a field is missing from the form', () => {
        const form = new FormGroup({
            email: new FormControl('test@example.com')
        });
        const mandatoryFields = ['name', 'email'];

        const result = pipe.transform(form, mandatoryFields);
        expect(result).toBe(true);
    });

    it('should return false when mandatoryFields is empty', () => {
        const form = new FormGroup({
            name: new FormControl('')
        });

        const result = pipe.transform(form, []);
        expect(result).toBe(false);
    });
});
