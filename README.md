# Ethereum Smart Legal Contracts Playground

This repository is meant to be a place where things like integration code related to **Smart Legal Contracts** ( **SLCs** ) can be placed. To start with, this will include a simple solo **[Go Ethereum](https://geth.ethereum.org/downloads)** ( **`geth`** ) node, with a couple of **[HardHat](https://hardhat.org/)** deployment scripts and some **[AccordProject](https://accordproject.org/)** scripts as well.

---

## Ethereum Smart Legal Contracts Playground: Context

All the details about hos the AccordProject work are presented in:

* The first Accord write-up - Cicero: **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2722856978/Wayl-Ease+Initial+Research](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2722856978/Wayl-Ease+Initial+Research)**

* The second Accord write-up - Markus: **[digicatapult.atlassian.net/wiki/spaces/DS1/pages/2725019662/Wayl-Ease+Smart+Legal+Contract+Markdown+Research](https://digicatapult.atlassian.net/wiki/spaces/DS1/pages/2725019662/Wayl-Ease+Smart+Legal+Contract+Markdown+Research)**

---

## Ethereum Smart Legal Contracts Playground: Background

According to the **[official AccordProject documentation](https://docs.accordproject.org/)**, the usual composition of a SLC is as follows:

```
.
|
|- text/
|- text/grammar.tem.md ( the grammar or the contract template )
|- text/sample.md ( the human readable MD contract )
|- model/
|- model/model.cto ( AND other optional CTOs - the data model or types )
|- logic/
|- logic/logic.ergo ( OR logic/logic.js - the actual SLC logic )
|- data.json ( Deal Data/Points JSON - all specific entities defined in using double quotes in the contract )
```

The idea in here is to strip out the LOGIC which is normally written in Ergo or JS ( because Ergo is not well documented while JS is not fully deterministic ) and add in its place a simple Solidity contract ( or _AssemblyScript / Rust / Ink_ ).

In addition this prototype should include some cryptographic guarantees as in the **Deal Data JSON** will be cryptographically co-signed by both **Alice** and **Bob**. The Deal Data JSON should be modified to include a pointer to the place on the chain where the **template** ( **grammar.tem.md** ) is stored. The template will include two pointers to the place on the chain where the **logic** ( **`SOL`** ) is stored plus the place where the model ( **`CTO`** ) is located, respectively.

The new composition of our custom SLC is as follows:

```
.
|
|- text/
|- text/grammar.tem.md ( the grammar or the contract template )
|- text/sample.md ( could be derived by combining data, cto and tem.md )
|- model/
|- model/model.cto ( just one CTO file for now )
|- contracts/ ~~logic~~
|- contracts/Logic.sol ( the actual SLC logic )
|- data.json ( Deal Data/Points JSON - all specific entities in the contract )
|- data-signed.json ( Deal Data/Points JSON - all specific entities plus the template address plus crypto signature(s) )
```

---

## Ethereum Smart Legal Contracts Playground: Install Dependencies

To install the required NPMs just run the usual:

```sh
npm install
```

---

## Ethereum Smart Legal Contracts Playground: Running With the Dev Node

To run Geth in DEV solo mode, use the following:

Just to make sure clean the data folder:

```sh
./scripts/geth-cleanup.sh
```

Prepare the dev node:

```sh
./scripts/geth-prepare.sh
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

Run the deployer script:

```sh
./scripts/logic-integrator.js
# AND
echo HELLO > /tmp/test.txt
./scripts/file-saver.js /tmp/test.txt
```

This should output something like:

**`Deployed at:  0x1234567890123456789012345678901234567890`**
**`Deployed at:  0xFFF0123456789012345678901234567890012345`**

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

---
