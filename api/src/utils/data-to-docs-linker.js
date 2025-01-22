/**
 * Data to rest linker.
 *
 * usageJS: import { linkData } from "./data-to-docs-linker"; // ...
 */

import * as fs from "fs";
import * as path from "path";

export async function linkData(GRAMMAR_N_CTO_ADDR, DATA) {
  if (!GRAMMAR_N_CTO_ADDR || !DATA) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(path.resolve(DATA))) {
    console.log("ERROR:InputFileDoesNotExist");
    throw new Error("ERROR:InputFileDoesNotExist");
  }
  let dataStr;
  try {
    dataStr = fs.readFileSync(path.resolve(DATA), "utf8");
  } catch (e) {
    console.log("Error reading file: " + e);
    throw new Error("Error reading file: " + e);
  }

  let data;
  try {
    data = JSON.parse(dataStr);
  } catch (e) {
    console.log("Error parse data obj: " + e);
    throw new Error("Error parse data obj: " + e);
  }

  data["grammarAndCtoAddress"] = GRAMMAR_N_CTO_ADDR;

  const output = `${JSON.stringify(data, "", "  ")}\n`;

  return output; // Returns a string
}
