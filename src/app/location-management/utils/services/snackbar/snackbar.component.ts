import { Component, OnInit, Inject } from '@angular/core';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
import { SnackbarService } from '../snackbar.service';


@Component({
    selector: 'jhi-snackbar.messages',
    templateUrl: './snackbar.component.html'
})
export class SnackbarMessagesComponent implements OnInit {
    messageType: string;

    constructor(
        public _snackbarService: SnackbarService,
        private _snackRef: MatSnackBarRef<SnackbarMessagesComponent>,
        @Inject(MAT_SNACK_BAR_DATA) public data: any
    ) {
        this.messageType = this.data.type;
    }

    ngOnInit() {}

    close(): void {
        this._snackRef.dismiss();
    }
}
