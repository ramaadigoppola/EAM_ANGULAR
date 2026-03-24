import { MetaData } from "./types";

export interface TEqpLongTxtSet {
    d: EqpLongTxtSet;
  }
  
  export interface EqpLongTxtSet {
    __metadata: MetaData;
    WERKS: string;
    EQUNR: string;
    NEWLONGTXT: string;
  }

  export interface  requestEqpLongTxtSet {
    WERKS: string;
    EQUNR: string;
  };