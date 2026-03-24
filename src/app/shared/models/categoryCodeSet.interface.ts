import { MetaData } from "./types";

export interface TCategoryCodeSet {
    results?: CategoryCodeSet[] | null;
  }
  
  export interface CategoryCodeSet {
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
  