/**
 * Get the data, read it, get docs link (grammar and CTO), get the actual docs and create the package json
 *
 * usageJS: import { getSlcByDataId } from "./get-slc-by-data-id"; // ...
 */

import * as fs from "fs";
import { getData } from "./get-data-by-id";
import { linkRemover } from "./data-link-remover";
import { getDocuments } from "./get-docs-by-id";
import { getPackageJson } from './get-package-json';
import { createDeps } from './get-cto-external-deps';

export async function getSlcByDataId(ADDRESS, ID, OUT_FOLDER_PATH, PORT, IPFS_PORT) {
  const dropEndSlash = (p) => p.endsWith("/") ? p.slice(0, -1) : p;

  if (!ADDRESS || ID == undefined || !OUT_FOLDER_PATH || !PORT || !IPFS_PORT) throw new Error(`InvalidArgs`);

  if (!fs.existsSync(OUT_FOLDER_PATH)) fs.mkdirSync(OUT_FOLDER_PATH, { recursive: true });

  let dataAddressedPath, dataPath, grammarPath, ctoPath, link, packageJsonPath;
  let ctoContractFile, ctoRuntimeFile, ctoMoneyFile, ctoTimeFile;
  let ctoContractPath, ctoRuntimePath, ctoMoneyPath, ctoTimePath;
  try {
    dataAddressedPath = `${dropEndSlash(OUT_FOLDER_PATH)}/data-addressed.json`;
    await getData(ADDRESS, ID, dataAddressedPath, PORT, IPFS_PORT);
  } catch (error) {
    console.log(`Error executing getData.`);
    process.exit(1);
  }

  dataPath = `${dropEndSlash(OUT_FOLDER_PATH)}/data.json`;
  try {
    await linkRemover(dataAddressedPath, dataPath);
  } catch (error) {
    console.log(`Error executing linkRemover.`);
    process.exit(1);
  }

  link = "";
  try {
    link = await JSON.parse(fs.readFileSync(dataAddressedPath))?.grammarAndCtoAddress;
  } catch (error) {
    console.log(`Error reading data-addressed.json.`);
    process.exit(1);
  }

  grammarPath = `${dropEndSlash(OUT_FOLDER_PATH)}/text/grammar.tem.md`;
  ctoPath = `${dropEndSlash(OUT_FOLDER_PATH)}/model/model.cto`;
  try {
    const [ addr, id ] = link.split("/");
    await getDocuments(addr, id, grammarPath, ctoPath, PORT, IPFS_PORT);
  } catch (error) {
    console.log(`Error executing getDocuments.`);
    process.exit(1);
  }

  ctoContractFile = `@models.accordproject.org.accordproject.contract.cto`;
  ctoRuntimeFile = `@models.accordproject.org.accordproject.runtime.cto`;
  ctoMoneyFile = `@models.accordproject.org.money@0.2.0.cto`;
  ctoTimeFile = `@models.accordproject.org.time@0.2.0.cto`;
  ctoContractPath = `${dropEndSlash(OUT_FOLDER_PATH)}/model/${ctoContractFile}`;
  ctoRuntimePath = `${dropEndSlash(OUT_FOLDER_PATH)}/model/${ctoRuntimeFile}`;
  ctoMoneyPath = `${dropEndSlash(OUT_FOLDER_PATH)}/model/${ctoMoneyFile}`;
  ctoTimePath = `${dropEndSlash(OUT_FOLDER_PATH)}/model/${ctoTimeFile}`;
  try {
    await createDeps(ctoContractPath, ctoRuntimePath, ctoMoneyPath, ctoTimePath);
  } catch (error) {
    console.log(`Error executing getDocuments.`);
    process.exit(1);
  }

  packageJsonPath = `${dropEndSlash(OUT_FOLDER_PATH)}/package.json`;
  try {
    await getPackageJson(packageJsonPath);
  } catch (error) {
    console.log(`Error executing getPackageJson.`);
    process.exit(1);
  }

  return OUT_FOLDER_PATH;
}
