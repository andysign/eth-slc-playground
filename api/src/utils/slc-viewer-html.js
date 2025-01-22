/**
 * Generates a HTML file from the template folder provided
 *
 * usageJS: import { viewerHtml } from "./slc-viewer-html"; // ...
 */

import * as fs from "fs";
import * as path from "path";
import * as Transform from "@accordproject/markdown-transform";
import { Template, Clause } from "@accordproject/cicero-core";

export async function viewerHtml(INPUT_PATH, OUTPUT_NAME) {
  if (!INPUT_PATH || !OUTPUT_NAME) throw new Error(`InvalidArgs`);

  const getPath = (n) => n.includes("/") ? n : path.join(INPUT_PATH, "./text", n);
  const pathFull = getPath(OUTPUT_NAME);

  const l = [
    "package.json", "data.json", "model/model.cto", "text/grammar.tem.md",
    "model/@models.accordproject.org.accordproject.contract.cto",
    "model/@models.accordproject.org.accordproject.runtime.cto",
    "model/@models.accordproject.org.money@0.2.0.cto",
    "model/@models.accordproject.org.time@0.2.0.cto",
  ];
  for await (const f of l) {
    if ((await fs.promises.access(path.join(INPUT_PATH, f)) !== undefined)) {
      console.error("File not found:", f);
      throw new Error("File not found: " + f);
    }
  }

  const template = await Template.fromDirectory(INPUT_PATH);
  const clause = new Clause(template);

  const dataStr = await fs.promises.readFile(path.join(INPUT_PATH, "data.json"));
  clause.setData(await JSON.parse(dataStr.toString()));

  const html = await Transform.transform(clause.draft(), "markdown", ["html"]);

  try {
    await fs.promises.writeFile(pathFull, html);
  } catch (error) {
    console.error("ErrorWritingFile", JSON.stringify(error));
    throw new Error("ErrorWritingFile " + JSON.stringify(error));
  }

  return pathFull;
}
