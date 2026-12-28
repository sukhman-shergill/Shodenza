import hardhat from "hardhat";
const { ethers } = hardhat;

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying HerbChain with account:", deployer.address);

  const HerbChain = await ethers.getContractFactory("HerbChain");
  const herbChain = await HerbChain.deploy();
  await herbChain.waitForDeployment();

  const address = await herbChain.getAddress();
  console.log("HerbChain deployed to:", address);
  console.log("\nAdd this to your .env.local:");
  console.log(`BLOCKCHAIN_CONTRACT_ADDRESS=${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
