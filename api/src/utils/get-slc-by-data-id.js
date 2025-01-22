/**
 * Get the data, read it, get docs link (grammar and CTO), get the actual docs and create the package json
 *
 * usageJS: import { getSlcByDataId } from "./get-slc-by-data-id"; // ...
 */

import * as fs from "fs";
import * as path from "path";
import { getData } from "./get-data-by-id";
import { linkRemover } from "./data-link-remover";
import { getDocuments } from "./get-docs-by-id";
import { getPackageJson } from './get-package-json';
import { createDeps } from './get-cto-external-deps';

export async function getSlcByDataId(ADDRESS, ID, SLC_FOLDER_PATH) {
  if (!ADDRESS || ID == undefined || !SLC_FOLDER_PATH) throw new Error(`InvalidArgs`);

  const dropEndSlash = (p) => p.endsWith("/") ? p.slice(0, -1) : p;

  const dataPath = `${dropEndSlash(SLC_FOLDER_PATH)}/data.json`;
  const grammarPath = `${dropEndSlash(SLC_FOLDER_PATH)}/text/grammar.tem.md`;
  const modelPath = `${dropEndSlash(SLC_FOLDER_PATH)}/model/model.cto`;

  if (!fs.existsSync(SLC_FOLDER_PATH)) {
    fs.mkdirSync(SLC_FOLDER_PATH, { recursive: true });
    fs.mkdirSync(path.dirname(grammarPath), { recursive: true });
    fs.mkdirSync(path.dirname(modelPath), { recursive: true });
  }
  
  let dataWithAddress;
  try {
    dataWithAddress = await getData(ADDRESS, ID);
  } catch (error) {
    console.log(`Error executing getData.`);
    throw new Error(`Error executing getData.`);
  }

  let link;
  try {
    link = await linkRemover(dataWithAddress, dataPath);
  } catch (error) {
    console.log(`Error executing linkRemover.`);
    throw new Error(`Error executing linkRemover.`);
  }

  let grammar, model;
  try {
    const [ addr, id ] = link.split("/");
    [ grammar, model ] = await getDocuments(addr, id);
    fs.writeFileSync(grammarPath, grammar);
    fs.writeFileSync(modelPath, model);
  } catch (error) {
    console.log(`Error executing getDocuments.`);
    throw new Error(`Error executing getDocuments.`);
  }

  const ctoContractFile = `@models.accordproject.org.accordproject.contract.cto`;
  const ctoRuntimeFile = `@models.accordproject.org.accordproject.runtime.cto`;
  const ctoMoneyFile = `@models.accordproject.org.money@0.2.0.cto`;
  const ctoTimeFile = `@models.accordproject.org.time@0.2.0.cto`;
  const ctoContractPath = `${dropEndSlash(SLC_FOLDER_PATH)}/model/${ctoContractFile}`;
  const ctoRuntimePath = `${dropEndSlash(SLC_FOLDER_PATH)}/model/${ctoRuntimeFile}`;
  const ctoMoneyPath = `${dropEndSlash(SLC_FOLDER_PATH)}/model/${ctoMoneyFile}`;
  const ctoTimePath = `${dropEndSlash(SLC_FOLDER_PATH)}/model/${ctoTimeFile}`;
  try {
    await createDeps(ctoContractPath, ctoRuntimePath, ctoMoneyPath, ctoTimePath);
  } catch (error) {
    console.log(`Error executing getDocuments.`);
    throw new Error(`Error executing getDocuments.`);
  }

  const packageJsonPath = `${dropEndSlash(SLC_FOLDER_PATH)}/package.json`;
  try {
    await getPackageJson(packageJsonPath);
  } catch (error) {
    console.log(`Error executing getPackageJson.`);
    throw new Error(`Error executing getPackageJson.`);
  }

  return SLC_FOLDER_PATH;
}
