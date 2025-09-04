import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'paxPageSelected'
})
export class PaxPageSelectedPipe implements PipeTransform {

  transform(pageName: string, routerUrl: string): unknown {
    return routerUrl.includes(pageName);
  }

}
