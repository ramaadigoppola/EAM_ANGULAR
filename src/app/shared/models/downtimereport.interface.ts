import { MetaData } from "./types";

export interface TEqpLongTxtSetResponse {
  results: EqpLongTxtSetResponse[];  
}

export interface EqpLongTxtSetResponse {
  __metadata: MetaData;
  WERKS: string;
  NAME1: string;
  EQUNR: string;
  EQKTX: string;
  AUFNR: string;
  BEGDTTIME: string;  // Assuming this remains as a string due to OData date format
  EXRDTTIME: string;
  FLIFT: string;
  LONGTXT: string;
  NEWLONGTXT: string;
  REASON: string;
  REPTYPE: string;
  STATUS: string;
  STATUSTXT: string;
  SUBSTATUS: string;
  SUBTXT: string;
}

export interface RequestEqpLongTxtSet {
  WERKS: string;
  EQUNR: string;
}
