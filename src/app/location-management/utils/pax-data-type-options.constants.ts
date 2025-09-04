import { IPaxData } from "./pax-configuration-selection.model";

export const PAX_BY_TERMINAL: IPaxData = {
    id: 0,
    value: 'TERMINAL_STORE',
    label: 'By Terminal/Store'
};

export const PAX_BY_DESTINATION: IPaxData = {
    id: 1,
    value: 'DESTINATION',
    label: 'By Destination'
};

export const PAX_DATA_TYPE_OPTIONS: IPaxData[] = [PAX_BY_TERMINAL, PAX_BY_DESTINATION];
