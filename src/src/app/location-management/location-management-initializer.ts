import { concatMap, lastValueFrom } from "rxjs";
import { Account } from "./utils/models/account.model";
import { AccountService } from './utils/services/account.service';

export function getAccountDetails(accountService: AccountService) {
    return async () => {
        await lastValueFrom(accountService.getUserToken().pipe(concatMap(resp => {
            accountService.setToken(resp.id_token);
            return accountService.identity();
        }))).then((acc: Account) => {
            sessionStorage.setItem('account', JSON.stringify(acc));
        });

    };
}