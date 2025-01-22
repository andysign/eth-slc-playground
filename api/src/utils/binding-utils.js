/**
 * Creates links between the data and the documents
 * Remove links between the data and the documents
 *
 * usageJS: import { linkData, unlinkData } from "./binding-utils"; // ...
 */

import * as fs from "fs";
import * as path from "path";

export async function linkData(GRAMMAR_N_CTO_ADDR, DATA_FILE) {
  if (!GRAMMAR_N_CTO_ADDR || !DATA_FILE) throw new Error(`InvalidArgs`);

  let data;
  try {
    if (!fs.existsSync(path.resolve(DATA_FILE))) {
      console.log("ERROR:InputFileDoesNotExist");
      throw new Error("ERROR:InputFileDoesNotExist");
    } else {
      const dataStr = fs.readFileSync(path.resolve(DATA_FILE), "utf8");
      data = JSON.parse(dataStr);
    }
  } catch (error) { 
    console.log("ErrorLoadingDataFile:", JSON.stringify(error));
    throw new Error("ErrorLoadingDataFile:", JSON.stringify(error));
  }

  data["grammarAndCtoAddress"] = GRAMMAR_N_CTO_ADDR;
  const output = `${JSON.stringify(data, "", "  ")}\n`;

  return output;
}
