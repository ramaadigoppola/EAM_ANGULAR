import { MetaData } from "./types";

export interface TUserStatusCodeSet {
    results?: UserStatusCodeSet[] | null;
  }
  
  export interface UserStatusCodeSet {
    __metadata: MetaData;
    Status: string;
    StatusTxt: string;
    selected: boolean;
  }