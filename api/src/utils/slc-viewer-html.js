/**
 * Generates a HTML file from the template folder provided
 *
 * usageJS: import { viewerHtml } from "./slc-viewer-html"; // ...
 */

import * as fs from "fs";
import * as path from "path";
import * as Transform from "@accordproject/markdown-transform";
import { Template, Clause } from "@accordproject/cicero-core";

export async function viewerHtml(INPUT_PATH) {
  if (!INPUT_PATH) throw new Error(`InvalidArgs`);

  const contractPath = `${INPUT_PATH}/text/contract.html`;

  const l = [
    "package.json", "data.json", "model/model.cto", "text/grammar.tem.md",
    "model/@models.accordproject.org.accordproject.contract.cto",
    "model/@models.accordproject.org.accordproject.runtime.cto",
    "model/@models.accordproject.org.money@0.2.0.cto",
    "model/@models.accordproject.org.time@0.2.0.cto",
  ];
  for await (const f of l) {
    if ((await fs.promises.access(path.join(INPUT_PATH, f)) !== undefined)) {
      console.error("Files not found:", f);
      throw new Error("Files not found: " + f);
    }
  }

  const template = await Template.fromDirectory(INPUT_PATH);
  const clause = new Clause(template);

  const dataStr = fs.readFileSync(path.join(INPUT_PATH, "/data.json"));
  clause.setData(await JSON.parse(dataStr.toString()));

  const html = await Transform.transform(clause.draft(), "markdown", ["html"]);

  try {
    fs.writeFileSync(contractPath, html);
  } catch (error) {
    console.error("ErrorWritingFile", JSON.stringify(error));
    throw new Error("ErrorWritingFile " + JSON.stringify(error));
  }

  return contractPath;
}
