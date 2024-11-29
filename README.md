# Ethereum Smart Legal Contracts Playground

This repository is meant to be a place where things like integration code related to **Smart Legal Contracts** ( **SLCs** ) can be placed. To start with, this will include a simple solo **[Go Ethereum](https://geth.ethereum.org/downloads)** ( **`geth`** ) node, with a couple of **[HardHat](https://hardhat.org/)** deployment scripts and some **[AccordProject](https://accordproject.org/)** scripts as well.

---

## Ethereum Smart Legal Contracts Playground: Context

All the details about how the AccordProject works are presented in:

* The first Accord write-up - Cicero: **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2722856978/Wayl-Ease+Initial+Research](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2722856978/Wayl-Ease+Initial+Research)**

* The second Accord write-up - Markus: **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2725019662/Wayl-Ease+Smart+Legal+Contract+Markdown+Research](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2725019662/Wayl-Ease+Smart+Legal+Contract+Markdown+Research)**

* The third Accord write-up - DesignOptions ( possible NPM combinations ): **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2778169350/Design+Options](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2778169350/Design+Options)**

---

## Ethereum Smart Legal Contracts Playground: Background

According to the **[official AccordProject documentation](https://docs.accordproject.org/)**, the usual composition of a SLC is as follows:

```
./template.
|
|- text/
|- text/grammar.tem.md ( the contract template )
|- text/sample.md ( the human readable MD contract using the data types CTO file and data )
|- model/
|- model/model.cto ( AND other optional CTOs - the data model or types )
|- logic/
|- logic/logic.ergo ( OR logic/logic.js - the actual SLC logic )
|- data.json ( Deal Data/Points JSON - all specific entities defined in using double quotes in the contract )
```

The idea in here is to strip out the LOGIC which is normally written in Ergo or JS ( because Ergo is not well documented while JS is not fully deterministic ) and add in its place a simple Solidity contract ( or _AssemblyScript / Rust / Ink_ ).

In addition this prototype should include some cryptographic guarantees as in the **Deal Data JSON** will be cryptographically co-signed by both **Alice** and **Bob**. The Deal Data JSON should be modified to include a pointer to the place on the chain where the **template** ( **grammar.tem.md** ) is stored. The template will include two pointers to the place on the chain where the **logic** ( e.g. **`SOL`** ) is stored plus the place where the data model ( **`CTO`** ) is located, respectively.

The composition of our SLC implementation is as follows:

```
./template.
|
|- text/
|- text/grammar.tem.md.txt ( original contract template )
|- text/grammar.tem.md ( the contract template with content-based addressing of the logic and data types CTO file )
|- text/sample.md ( could be derived by combining data, cto and tem.md )
|- model/
|- model/model.cto ( just one data types CTO file for now )
|- ~~logic~~ ( removed in favour of ../contracts )
|- ~~logic/...~~ ( removed in favour of ../contracts/Logic.sol )
|- data.json ( Deal Data/Points JSON - all specific entities in the contract )
|- data-addressed.json ( Deal Data/Points JSON - all specific entities plus the template address plus crypto signature(s) )
```

---

## Ethereum Smart Legal Contracts Playground: The Versions of All the Underlying Dependencies

In terms of dependencies, this project has been tested, on a MacBook with **Sonoma Os 14.7**, using:

* Node **`v20.15.0`**
* NPM **`10.7.0`**

As for virtualisation, this has been tested using:

* Docker **`version 25.0.2`**
* Docker Compose version **`v2.24.3-desktop.1`**

---

## Ethereum Smart Legal Contracts Playground: Install Dependencies

To install the required NPMs just run the usual:

```sh
npm install
```

---

## Ethereum Smart Legal Contracts Playground: Running With the Dev Node

To run Geth in DEV solo mode, use the following:

Just to make sure clean the data folder ( or skip this one especially if you want to continue using en existing chain ):

```sh
./scripts/geth-cleanup.sh
```

Run the dev node:

```sh
./scripts/geth-start.sh
```

**Note**: Alternatively you can run **`./scripts/geth-console.sh`**.

Compile the smart contract:

```sh
npm run compile
```

To run this code step-by-step follow the hidden details below the instructions found in below.

---

## Ethereum Smart Legal Contracts Playground: Viewing Data With the Dev Node

To view all the all the pieces of information about the _Smart Legal Contracts_ ( _SLCs_ ) saved on-chain, one can use a combination of IPFS, Geth getter function calling and File conversion.

For more information read the below sections.

---

## Ethereum Smart Legal Contracts Playground: Converting Retrieved SLC Into PDF

As said before, one can retrieve all the files related to a particular SLC from the chain and put them in an arbitrary folder. With that out of the way, the question becomes how can contracts aka SLCs be laid out in a manner that closely mimics their traditional presentation ( in a lawyer and also user friendly way ) ? The universal agreed solution is, of course, to present them as **PDFs** and the _AccordProject_ comes with a few solutions for this.

Looking at what the _AccordProject_ has to offer, the most evident solution ( as described in our _Atlassian Write-up_ under **DS > Projects > Wayl-ease** ) involves three steps: 1). to **_DRAFT_** the desired SLC into a human-readable **MD** file ( w/ Accord's **Cicero** NPM ); 2). to then, with it, generate an intermediary human-readable **HTML** file ( with Accord's **Markus** NPM this time ); 3). to then generate the final human-readable **PDF** file ( with Accord's **Markus** again ).

Since there are some issues with converting _HTML_ to _PDF_ with _Markus_, namely the inability to parse certain HTML tags correctly ( **[CommentTags](https://www.w3schools.com/tags/tag_comment.asp)** ), the final solution involves the same 1st and 2nd step w/ a slightly different 3rd one, namely: 1). to _DRAFT_ the **MD** with **Cicero**; 2). to _generate_ the intermediary **HTML** file with **Cicero**; 3). to _generate_ the final **PDF** with a **Third Party NPM** ( this third-party NPM can be firstly **`html-export-pdf-cli`** or secondly **`html-to-pdfmake`** but we will use the second one as it is much smaller and reliable then the other one ).

To test the old three steps ( Cicero+Markus ) try following:

<details>

```sh
# Install Cicero and Markus:
npm i -g @accordproject/cicero-core@0.24.0 @accordproject/markdown-cli@0.16.25

# Firstly, draft the human-readable MD file:
cicero draft --template ${FOLDER_PATH} --data ${FOLDER_PATH}/data.json --output ${FOLDER_PATH}/text/sample.md

# Secondly, generate the human-readable HTML file:
markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.md --from markdown --output ${FOLDER_PATH}/text/sample.html --to html

# Thirdly, generate the final human-readable PDF file:
markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.html --from html --output ${FOLDER_PATH}/text/sample.pdf --to pdf
```

</details>

To test the new three steps ( Cicero+Markus+3rdParty-HtmlExportPdfCli ) try following:

<details>

```sh
# Install Cicero and Markus and HtmlExportPdf:
npm i -g @accordproject/cicero-core@0.24.0 @accordproject/markdown-cli@0.16.25 html-export-pdf-cli@1.2.0

# Firstly, draft the human-readable MD file:
cicero draft --template ${FOLDER_PATH} --data ${FOLDER_PATH}/data.json --output ${FOLDER_PATH}/text/sample.md

# Secondly, generate the human-readable HTML file:
markus transform --model ${FOLDER_PATH}/model/model.cto --input ${FOLDER_PATH}/text/sample.md --from markdown --output ${FOLDER_PATH}/text/sample.html --to html

# Thirdly, generate the final human-readable PDF file:
html-export-pdf-cli -i ${FOLDER_PATH}/text/sample.html -o ${FOLDER_PATH}/text/sample.pdf
```

</details>

In order to use the provided all-in-one provided script ( the one that uses the **`Cicero+Markus+HtmlToPdfMake`** pipeline ) use:

```sh
./scripts/slc-viewer.js $FOLDER_PATH
```

---

## Ethereum Smart Legal Contracts Playground: Running With the HH Node

Alternatively, to run with the HH built-in node, use the following:

```sh
npm run hhnode
```

Then in a separate terminal run:

```sh
npm run compile && ./scripts/logic-integrator.js
```

---

## Ethereum Smart Legal Contracts Playground: Running The Tests

To run the tests, use the following:

```sh
npm run test
```

Alternatively you can run the test in using two terminals: in terminal ONE run **`npm run hhnode`** and in terminal TWO run **`npm run test:solo`**.

---

## Ethereum Smart Legal Contracts Playground: Dev Tooling

Since the maintainers of the well-known [Remix IDE](https://remix.ethereum.org/) are focused on providing Remix features that are build for the _Public Ethereum_ network ( _Ethereum 2.0_ ), using the on-line version of _Remix_ in conjunction with the _Legacy Geth_ ( in this case v1.10.14 ) seems to work in a sub-optimal way. This is why it is recommended to use the Legacy Remix.

The Legacy Remix IDE ( forked from **[github.com/ethereum/remix-live](https://github.com/ethereum/remix-live)**, branch **0.10.10** ) can be found here:

**[github.com/CDECatapult/remix](https://github.com/CDECatapult/remix)**

---

## Ethereum Smart Legal Contracts Playground: Designing the Document Storage and Deal Data Storage Contracts as NFTs

In order to properly manage the various static elements that are related to our SLCs ( the .CTO/data types file and the template/grammar file ) it is important to use an **[ERC721](https://erc721.org/)** plus **[IPFS](https://docs.ipfs.tech/how-to/best-practices-for-nft-data/)** system.

In order make manage the information efficiently, the chain logic needs to be split into two parts: the **1st part** needs to contain the deploying logic as an NFT factory contract that will create only one NFT representing the static document store. To keep things simple, this NFT will contain the _CTO_ blob of data ( aka _Concerto Modeling Language_ ) and the _template_ blob of data ( aka the _grammar_ ); the **2nd part** needs to contain a deal data NFT factory that will create the multiple contract-specific data NFTs where every single NFT will contain the _deal data_ blob.

See the diagram below ( the 1st part ):

```
┌────────┐
│        │
│ mint   │
│        │
└────────┘

   │
   └──────────────────────────────────────┐
                                          │
                                          ▼

 ┌──────────────────────────────────────────────────────┐
 │                                                      │
 │ DocumentStore                ┌────────────────────┐  │
 │                              │                    │  │
 │ name: "DocumentStore",       │ safeMint onlyOwner │  │
 │ symbol: "Docs",              │                    │  │
 │ baseUri: "ipfs://",          └────────────────────┘  │
 │ enumerable: true,                                    │
 │ mintable: true,              ┌────────────────────┐  │
 │ uriStorage: true,            │                    │  │
 │ incremental: true            │ tokenURI( ID )     │  │
 │                              │                    │  │
 │ noTransferOrBurn: true       └────────────────────┘  │
 │                                                      │
 └──────────────────────────────────────────────────────┘

                                            │
    ┌───────────────────────────────────────┘
    │
    ▼

 ┌─────────────┐
 │             │
 │ viewNftById │
 │             │
 └─────────────┘
```

For the first iteration, we will use the following, which is crafter according the the **[docs.nftport.xyz](https://docs.nftport.xyz/reference/upload-metadata-to-ipfs)** for GrammarAndCTO non-transferable NFT **METADATA** ( the 1st part ):

```json
{ "custom_fields": { "grammar_tem_md": "Q456...", "model_cto": "Q123..." },
  "name": "GrammarAndCto",
  "description": "NFT containing links two SLC files, grammar.tem.md and model.cto",
  "file_url": "javascript:undefined"
}
```

See the diagram below ( the 2st part ):

```
┌────────┐
│        │
│ mint   │
│        │
└────────┘

   │
   └──────────────────────────────────────┐
                                          │
                                          ▼

 ┌──────────────────────────────────────────────────────┐
 │                                                      │
 │ Nft                          ┌────────────────────┐  │
 │                              │                    │  │
 │ name: "DealData",            │ safeMint onlyOwner │  │
 │ symbol: "Data",              │                    │  │
 │ baseUri: "ipfs://",          └────────────────────┘  │
 │ enumerable: true,                                    │
 │ mintable: true,              ┌────────────────────┐  │
 │ uriStorage: true,            │                    │  │
 │ incremental: true            │ tokenURI( ID )     │  │
 │                              │                    │  │
 │ noBurn: true                 └────────────────────┘  │
 │                                                      │
 └──────────────────────────────────────────────────────┘

                                            │
    ┌───────────────────────────────────────┘
    │
    ▼

 ┌─────────────┐
 │             │
 │ viewNftById │
 │             │
 └─────────────┘
```

Similarly, for the first iteration, we will use the following, which is, again, crafter according the the **[docs.nftport.xyz](https://docs.nftport.xyz/reference/upload-metadata-to-ipfs)** for the deal data NFT **METADATA** ( the 2st part ):

```json
{ "name": "Data","description": "SLC Deal Data data.json file","file_url": "Q0123abcd" }
```


To craft the first contract, one can simply program the Solidity code from scratch in _Remix_ ( either the **[Latest Remix](https://remix.ethereum.org/)** or the **[Legacy Remix](https://github.com/CDECatapult/remix)** ) or, to keep the code as standardized as possible, use the **[ContractsWizard by OpenZeppelin](https://github.com/OpenZeppelin/contracts-wizard)**, more exactly the older version **[wizard@v0.3.0](https://www.npmjs.com/package/@openzeppelin/wizard/v/0.3.0)**. The pragma could be changed to **`0.8.19`**. And last, but not least, one can convert the _normal_ Solidity NFT contract into a _non-transferable_ NFT ct just by adding the **`require(from == address(0))`** restriction into the **`_beforeTokenTransfer`** function.

To craft the second contract, in a similar way with what has been described above, one can simply craft the everything in _Remix_ or, to keep is standardised, one can use **[ContractsWizard](https://github.com/OpenZeppelin/contracts-wizard)** ( ver **[0.3.0](https://www.npmjs.com/package/@openzeppelin/wizard/v/0.3.0)** ). This requires the pragma to be changed to **`0.8.19`**. Note that the contract made using the standard Wizard should already be non-burnable.

Note that when debugging editing the NFT code in Remix, the import needs section at the top needs to be updated to include the version ( e.g.: **`@openzeppelin/contracts@4.9.5`** ).

One can then use _IPFS_ programmatically using _fetch_ ( aka _node-fetch_ ) or other NPMs to collect the data blob and _add_ it to the IPFS network obtaining the _CID_ ( either the IPFS Content ID hash **`v0`** or **`v1`** ) and using the it to then mint the NFT with _EtherJs_ or any other similar NPMs.

---

## Ethereum Smart Legal Contracts Playground: Interacting With IPFS Manually

In order to interact with IPFS, one can interact with the FOUR stand-alone / module-based scripts provided: **`scripts/ipfs-add.js`**, **`scripts/ipfs-cp.js`**, **`scripts/ipfs-get.js`** and **`scripts/ipfs-pin.js`**. These scripts are designed to be used in conjunction with the two existing token contracts, namely, the _non-transferable_ document storage NFT factory and the regular _transferable_ deal data NFT factory.

**Note**: It is important to first run IPFs, in a separate terminal, either as a solo or using the provided **`docker-compose.yaml`** file.

To manage **IPFS** _assets_ manually one can use the following:

Create a test file:

```sh
echo 'Hello World!' > hello-world.txt # MD5 8ddd8be4b179a529afa5f2ffae4b9858
```

Add the file to IPFS and grab the CID and make sure to copy the CID into your clipboard ( if no arg an empty file will added ):

```sh
./scripts/ipfs-add.js hello-world.txt
# Added QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# ./scripts/ipfs-add.js <[FILE_NAME]> [<CID_VER>] [<PORT>] [<HOST>]
```

Check if the CID hash is in IPFS:

```sh
./scripts/ipfs-get.js QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG ./output.txt
# Output ./output.txt
# ./scripts/ipfs-get.js [<CID>] [<OUT>] [<PORT>] [<HOST>]
```

Make sure you use copy to make the IPFS cid visible in your IPFS GUI ( **[http://localhost:5001/webui](http://localhost:5001/webui)** ) which is similar to creating a shortcut for the cid that is basically the CID itself with a slash in front of it.

```sh
./scripts/ipfs-cp.js QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG /QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# /QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# ./scripts/ipfs-cp.js [<CID>] [<PATH_WITH_SLASH_PREFIX>] [<PORT>] [<HOST>]
```

Finally, pin the newly uploaded IPFS object:

```sh
./scripts/ipfs-pin.js QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# QmfM2r8seH2GiRaC4esTjeraXEachRt8ZsSeGaWTPLyMoG
# ./scripts/ipfs-cp.js [<CID>] [<ALIAS>] [<PORT>] [<HOST>]
```

**Note**: If everything goes well, this should appear in the ipfs GUI itself ( **[http://localhost:5001/webui](http://localhost:5001/webui)** ) under **FILES**, already pinned and with exactly **13B** as in the **Size** column ( aka file-size ).

**NoteTwo**: A way for pinning automatically detecting what has been uploaded inside the IPFS network and telling all the nodes to pin those new pieces of data for increase availability, should be crafted later.

---

## Ethereum Smart Legal Contracts Playground: Interacting With the Two NFT Factories Manually

As mentioned before, there are two NFT Factory contracts, namely **`DocumentStorage`** aka _Docs_ and **`DealData`**. aka _Data_ To manage NFTs trough this two-factory systems, one can go trough the following steps.

**Note**: Make sure you have, in two separate terminals, either **`HardHat`** + **`IpfsSolo`** open, the **`GethDev`** + **`IpfsSolo`** or just the **`Cluster`**.

Start by deploying the first NFT Factory, as in, **`DocumentStorage`** ( copy the address because you'll need this later ):

```sh
./scripts/docstore-deployer.js
# Document Storage NFT factory contract deployed at 0x5FbDB2315678afecb367f032d93F642f64180aa3
A=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Then the second NFT Factory, as in, **`DealData`** ( copy the address because you'll need this later ):

```sh
./scripts/dealdata-deployer.js
# Deal data NFT factory deployed at 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
B=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

Mint the first (and only) _non-transferrable_ NFT ( **`Docs`** ) and make sure you remember the tokenId which should be zero in the minting is done right after deployment.

```sh
./scripts/docstore-mint.js $A
# Docs NFT tokenId 0
```

Link the grammar and cto into the data json, also known as **`data-addressed.json`**.

```sh
./scripts/data-to-grammar-n-cto-linker.js ${A}/0
# Outputted to template/data-addressed.json
```

Mint the first deal data NFT ( **`Data`** ) and, again, like before, remember the tokenId for this new _deal data_ NFT which should be zero if done right after deployment.

```sh
./scripts/dealdata-mint.js $B
# Data NFT tokenId 0
```

**Note**: To view the contents of a particular **DocumentStore**, meaning to get the two files and view them, you can use: **`./scripts/get-docs-by-id.js $A 0 ./template-test/text/grammar.tem.md ./template-test/model/model.cto`** ( make sure you have the folder structure in place with **`mkdir -p ./template-test/model/ ; mkdir -p ./template-test/text/`** )

**NoteTwo**: To view specific **DealData**, meaning to get the deal data file stored withing that NFT and view it, you can use: **`./scripts/get-data-by-id.js $B 0 ./template-test/data-addressed.json`**

**NoteThree**: To get the package.json which is required when trying to use the SLC NPMs use the following: **`./scripts/get-package-json.js ./template-test/package.json`**

**NoteFour**: To get the final data.json, which is basically _data-addressed.json_ without the embedded key-value pair pointing at the relevant **DocumentStore**, use the following: **`./scripts/data-link-remover.js ./template-test/data-addressed.json ./template-test/data.json`**

**FINAL NOTE**: Last, but not least, to put everything together use the usual **`./scripts/slc-viewer.js ./template-test`**.

---

---
