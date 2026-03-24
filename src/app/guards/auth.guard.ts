import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanLoad, CanMatch, CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { ManagerService } from '../services/manager.service';
import { CommonUtilitiesService } from '../shared/services/common-utilities.service';
import { tap, map, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

export const authGuardFn: CanMatchFn = (route: Route, segments: UrlSegment[]): boolean | Observable<boolean> => {

  const managerService = inject(ManagerService); 
  const utilities = inject(CommonUtilitiesService); 
  const router = inject(Router); 
  let plantInfo!: any;

  const userInfo = utilities.getUserInfo(); 
  utilities.plantSubject$.subscribe(result => { 
    plantInfo = result;
  })

  if(userInfo){
    if(route.path !== 'home' && !plantInfo){
      router.navigate(['/home']);
      return false;
    } else {
      return true;
    }
  } else {
    return managerService.getUserDetails().pipe(
      map((userDetails) => {
        utilities.setUserInfo(userDetails);
        utilities.userInfoSubject.next({'userInfo': userDetails});
        if(route.path !== 'home' && !plantInfo){
          router.navigate(['/home']);
          return false;
        } else {
          return true;
        }
      }),
      catchError(() => {
        router.navigate(['/login']);
        return of(false); 
      })
    );
  }
    
};

