import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class ToasterService {

  constructor(readonly toastr: ToastrService) { }

  showSuccess(successMessage: string) {
    this.toastr.clear();
    this.toastr.success(successMessage);
  }

  showError(errorMessage: string) {
    this.toastr.clear();
    this.toastr.error(errorMessage);
  }

}
