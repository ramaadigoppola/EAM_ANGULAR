import { MetaData } from "./types";

export interface TCauseCodeSet {
    results?: CauseCodeSet[] | null;
  }
  
  export interface CauseCodeSet {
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
  