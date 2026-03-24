import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';
import { ACTIONS } from '../enums/common.enums';
import { from, map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SweetAlertService {

  constructor() { }

  openConfirmationDialog(title: string, message: string, confirmButton: string = ACTIONS.OK, cancelButton: string = ACTIONS.CANCEL): Observable<any>{
    const swalPromise = Swal.fire({
      icon: this.getDialogIcon(title),
      title: title,
      html: message,
      showCancelButton: true,
      confirmButtonText: confirmButton,
      cancelButtonText: cancelButton,
      customClass: {
        confirmButton: 'swal2-confirm-button',
        cancelButton: 'swal2-cancel-button',
      },
    })
    return from(swalPromise).pipe(
      map(result => result.isConfirmed ? ACTIONS.OK: ACTIONS.CANCEL) 
    );
  }

  openSuccessDialog(title: string, message: string): Observable<any>{
    const swalPromise = Swal.fire({
      icon: this.getDialogIcon(title),
      title: title,
      html: message,
      showCancelButton: false,
      timer:3000
    })
    return from(swalPromise).pipe();
  }

  openAttachErrorDialog(title: string, message: string, confirmButton: string = ACTIONS.PROCEED, cancelButton: string = ACTIONS.RETRY): Observable<any>{
    const swalPromise = Swal.fire({
      icon: this.getDialogIcon(title),
      title: title,
      html: message,
      showCancelButton: true,
      confirmButtonText: confirmButton,
      cancelButtonText: cancelButton
    })
    return from(swalPromise).pipe(
      map(result => result.isConfirmed ? ACTIONS.PROCEED: ACTIONS.RETRY) 
    );
  }

  openInputDialog(title: string, message: string): Observable<any>{
    const swalPromise = Swal.fire({
      title: title,
      html: `${message}`,
      input: "textarea",
      inputPlaceholder: "Remove Reason Description",
      showCancelButton: true,
      confirmButtonText: ACTIONS.YES,
      cancelButtonText: ACTIONS.CANCEL,
      customClass: {
        confirmButton: 'swal2-confirm-button',
        cancelButton: 'swal2-cancel-button',
      },
      didOpen: () => {
        const textarea = Swal.getInput();
        if(textarea){
          textarea.style.resize = 'none';
          textarea.maxLength = 1024;
        }
      },
      preConfirm: () => {
        const value = Swal.getInput()?.value;  
        if (!value) {  
          Swal.showValidationMessage('Please provide a reason');
          return null;
        }
        return value;
      }
    })
    return from(swalPromise).pipe(
      map(result => {
        if (result.isConfirmed) {
          return result.value;  
        } else {
          return null;  
        }
      }) 
    );
  }

  public getDialogIcon(title: string){
    const iconName = title?.toLowerCase();
    switch(iconName){
      case 'confirmation':
        return 'question';
      case 'warning':
        return 'warning'
      case 'success':
        return 'success'
      default:
        return 'info';
    }
  }

}
