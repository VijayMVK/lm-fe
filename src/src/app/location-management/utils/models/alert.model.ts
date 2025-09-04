export interface IAlert {
    id?: number;
    type: AlertType;
    msg: string;
    params?: any;
    timeout?: number;
    toast?: boolean;
    position?: string;
    scoped?: boolean;
    close?: (alerts: IAlert[]) => void;
}

export type AlertType = 'success' | 'danger' | 'warning' | 'info';
