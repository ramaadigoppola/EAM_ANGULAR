import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'nameToInitials'
})
export class NameToInitialsPipe implements PipeTransform {

  transform(fullName: string): string {
    return fullName.split(' ')[0]?.charAt(0) + fullName.split(' ')[1]?.charAt(0);
  }

}
