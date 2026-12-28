import "@nomicfoundation/hardhat-ethers";
import { config as loadEnv } from "dotenv";
import type { HardhatUserConfig } from "hardhat/config";

loadEnv({ path: ".env.local" });

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      viaIR: true,
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    sources: "./contracts",
  },
  networks: {
    localhost: {
      url: process.env.BLOCKCHAIN_RPC_URL || "http://localhost:8545",
    },
  },
};

export default config;
