#!/usr/bin/env node

/**
 * Get slc template ID, retrieve CTO file and check types in the data object.
 *
 * usage: ./check-types.js <CTO> <DATA>
 * usageJS: const { checkTypes } = require('./check-types.js'); // ...
* 
* 1. Check types in data.json against CTO file using Concerto
* 3. Return if success, error if not
*/

async function checkTypes(ctoFile, dataObject){
  const { ModelManager, Concerto } = require("@accordproject/concerto-core");

  try {
    const mm = new ModelManager();
    mm.addModel(ctoFile, undefined, undefined, true);
    // ToDo: Silence console output from following line
    await mm.updateExternalModels();
    const concerto = new Concerto(mm);
    concerto.validate(JSON.parse(dataObject));
    return true;
  }
  catch (err) {
    console.log(err)
  }

  return false;
}

module.exports = { checkTypes };

if (!module.parent){
  const fs = require('fs');
  const args = process.argv.slice(2);

  const DATA_DEFAULT = fs.readFileSync("../../../template/data.json", "utf8");
  const CTO_DEFAULT = fs.readFileSync("../../../template/model/model.cto", "utf8");

  const CTO = args.length > 0 ? args[0] : CTO_DEFAULT;
  const DATA = args.length > 1 ? args[1] : DATA_DEFAULT;

  checkTypes(CTO, DATA);
}