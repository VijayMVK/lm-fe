export interface ILookup {
    id?: number;
    code?: string;
    description?: string;
    label?: string;
    definition?: string;
    value?: string;
}

export class Lookup implements ILookup {
    constructor(public id?: number, public code?: string, public description?: string) {}
}
