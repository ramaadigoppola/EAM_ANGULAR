import { MetaData } from "./types";

export interface TRequestTypeSet {
    results?: RequestTypeSet[] | null;
  }
  
  export interface RequestTypeSet {
    __metadata: MetaData;
    Katalogart: string;
    Codegruppe: string;
    Code: string;
    Sprache: string;
    Kurztext: string;
    Inaktiv: string;
    Status: string;
    selected: boolean;
  }