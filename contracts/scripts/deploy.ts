import hre from "hardhat";

async function main() {
  const mockCUSD = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1"; // alfajores cUSD or mock
  const mockAgentRegistry = "0x0000000000000000000000000000000000000000"; // Mock for hackathon

  // Deploy LeashPolicy to Celo Alfajores
  const leashPolicy = await hre.viem.deployContract("LeashPolicy", [mockCUSD, mockAgentRegistry]);
  
  console.log(`LeashPolicy successfully deployed to ${leashPolicy.address} on Celo Alfajores.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
