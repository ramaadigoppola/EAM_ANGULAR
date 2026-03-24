import { MetaData } from "./types";

export interface TTerminalRepSetResponse {
  results: TerminalRepSetResponse[];
}

export interface TerminalRepSetResponse {
  __metadata: MetaData;
  Avlb: string;
  BDMT: string;
  CRMT: string;
  DMMT: string;
  FLIFT: string;
  Name1: string;
  PMMT: string;
  Plant: string;
  Total: string;
  UnAvlb: string;
}
