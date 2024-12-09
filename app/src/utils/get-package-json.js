#!/usr/bin/env node

/**
 * Get the usual package.json in place which is required for conversion
 *
 * usage: ./get-package-json.js <OUT>
 * usageJS: const { getPackageJson } = require('./get-package-json.js'); // ...
 */

async function getPackageJson(OUT) {
  const fs = require("fs");

  if (!OUT) throw new Error(`InvalidArgs`);

  const pkgJson = {
    name: "wayleave",
    displayName: "Wayleave",
    version: "0.1.0",
    description:
      "This is the structure of an example wayleave agreement with a single and currently non-functional termination clause.",
    author: "Digital Catapult",
    license: "Apache-2.0",
    accordproject: { template: "clause", cicero: "^0.24.0" },
    devDependencies: {},
    scripts: { test: `echo "Error: no test specified" && exit 1` },
    keywords: ["clause", "period", "acceptance", "notice", "rejecting"],
  };
  try {
    fs.writeFileSync(`${OUT}`, JSON.stringify(pkgJson, null, 2));
  } catch (error) {
    console.log(`ErrorWritePackage: ${error}`);
    process.exit(1);
  }
  return OUT;
}

module.exports = { getPackageJson }

if (!module.parent) {
  const OUT_DEFAULT = `/tmp/package-json-${require("crypto").randomUUID().substring(0, 13)}`;

  const args = process.argv.slice(2);

  const OUT = args.length ? args[0] : OUT_DEFAULT;

  getPackageJson(OUT).then(p=>console.log(`package.json saved to path ${p}`));
}
