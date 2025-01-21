/**
 * Deal data templateAddress link remover.
 *
 * usageJS: import { linkRemover } from "./data-link-remover"; // ...
 */

import * as fs from "fs";
import * as path from "path";

export async function linkRemover(INPUT_NAME, OUTPUT_NAME) {
  const getPath = (n) => {
    return n.indexOf("/") > -1 ? n : path.join(process.cwd(), "template/", n);
  }

  if (!INPUT_NAME || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(getPath(INPUT_NAME))) {
    console.log(getPath(INPUT_NAME));
    console.log("ERROR:InputFileDoesNotExist");
    throw new Error("ERROR:InputFileDoesNotExist");
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(getPath(INPUT_NAME), "utf8"));
  } catch (e) {
    console.log("ErrorParseDataObj");
    throw new Error("ErrorParseDataObj");
  }

  delete data.grammarAndCtoAddress;

  const dataStr = JSON.stringify(data, null, "  ");

  fs.writeFileSync(getPath(OUTPUT_NAME), dataStr + "\n");

  return OUTPUT_NAME;
}
