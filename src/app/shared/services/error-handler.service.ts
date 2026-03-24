import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlerService {
  
  constructor(private toastr: ToastrService) { }

  // Common error message function
  public handleError(error: any): void {
    let oMessage = '';

    // Handle specific timeout error (status 504)
    if (error.status === 504) {
      oMessage = "The data for the selected date range is too large to retrieve at this time. The request timed out due to the volume of data. Please try selecting a shorter date range.";
    } else {
      // General error handling
      try {
        const parsedError = JSON.parse(error?.responseText);
        const errorDetails = parsedError?.error?.innererror?.errordetails || [];

        // Collect relevant error messages
        const messages = errorDetails.map((ele: any) => {
          // Skip empty or generic messages
          if (!ele.message || ele.message === "An exception was raised" || ele.message === "Exception raised without specific error") {
            return null;
          }
          return ele.message;
        }).filter((message: string | null) => message !== null);

        if (messages.length > 0) {
          oMessage = messages.join('\n');
        } else {
          oMessage = "Something went wrong while fetching data, Please try again later.";
        }
      } catch (e) {
        // In case of parsing failure or missing details, default to a generic error message
        oMessage = "Something went wrong while fetching data, Please try again later.";
      }
    }

    // Show the common error message using Toastr
    this.toastr.error(oMessage, 'Error');
  }
}