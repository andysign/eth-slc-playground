require("@nomicfoundation/hardhat-chai-matchers");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  defaultNetwork: "localhost",
  networks: {
    hardhat: {
      // url: "http://127.0.0.1:8545/", // URL cannot be set for HH node
      chainId: 31337,
    },
    dev: {
      url: "http://127.0.0.1:8545/", // Localhost (Geth)
      chainId: 1337,
    },
    geth: {
      url: "http://127.0.0.1:8541/", // Multiple Nodes (Geth)
      chainId: 20230901,
    },
    cluster: {
      url: "http://127.0.0.1:8541/", // Nodes Alias (Geth)
      chainId: 20230901,
    },
  },
  solidity: {
    version: "0.8.19",
    settings: {
      evmVersion: "paris",
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test-hardhat",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};
