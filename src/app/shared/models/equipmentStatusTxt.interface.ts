import { MetaData } from "./types";

export interface TEqpStatusTxtSet {
    results?: EqpStatusTxtSet[];
  }
  
  export interface EqpStatusTxtSet {
    __metadata: MetaData;
    CATEGORY: string;
    STATUS: string;
    STATUSTXT: string;
  }