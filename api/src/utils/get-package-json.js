/**
 * Get the usual package.json in place which is required for conversion
 *
 * usageJS: import { getPackageJson } from "./get-package-json"; // ...
 */

import * as fs from "fs";

export async function getPackageJson(OUT) {
  if (!OUT) throw new Error(`InvalidArgs`);

  const pkgJson = {
    name: "wayleave",
    displayName: "Wayleave",
    version: "0.1.0",
    description:
      "This is the structure of an example wayleave agreement with a single and currently non-functional termination clause.",
    author: "Digital Catapult",
    license: "Apache-2.0",
    accordproject: { template: "clause", cicero: "^0.22.0" },
    devDependencies: {},
    scripts: { test: `echo "Error: no test specified" && exit 1` },
    keywords: ["clause", "period", "acceptance", "notice", "rejecting"],
  };
  try {
    fs.writeFileSync(`${OUT}`, JSON.stringify(pkgJson, null, 2));
  } catch (error) {
    console.log(`ErrorWritePackage: ${error}`);
    throw new Error(`ErrorWritePackage: ${error}`);
  }
  return OUT;
}
