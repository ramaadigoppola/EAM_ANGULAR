import { MetaData } from "./types";

export interface TActivitycodeSet {
    results?: ActivitycodeSet[] | null;
  }
  
  export interface ActivitycodeSet {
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
  