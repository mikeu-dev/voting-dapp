const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("🚀 Deploying Voting contract...");

    // Deploy contract
    const Voting = await hre.ethers.getContractFactory("Voting");
    const voting = await Voting.deploy();

    await voting.waitForDeployment();

    const address = await voting.getAddress();
    console.log(`✅ Voting contract deployed to: ${address}`);

    // Save contract address dan ABI
    const contractsDir = path.join(__dirname, "..", "src", "lib", "config");

    if (!fs.existsSync(contractsDir)) {
        fs.mkdirSync(contractsDir, { recursive: true });
    }

    // Get network name
    const network = hre.network.name;

    // Save deployment info
    const deploymentInfo = {
        address: address,
        network: network,
        deployedAt: new Date().toISOString(),
    };

    fs.writeFileSync(
        path.join(contractsDir, `deployment-${network}.json`),
        JSON.stringify(deploymentInfo, null, 2)
    );

    console.log(`📝 Deployment info saved to deployment-${network}.json`);

    // Copy ABI
    const artifactPath = path.join(
        __dirname,
        "..",
        "artifacts",
        "contracts",
        "Voting.sol",
        "Voting.json"
    );

    if (fs.existsSync(artifactPath)) {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
        fs.writeFileSync(
            path.join(contractsDir, "Voting.abi.json"),
            JSON.stringify(artifact.abi, null, 2)
        );
        console.log("📝 ABI saved to Voting.abi.json");
    }

    console.log("\n🎉 Deployment complete!");
    console.log("\n📋 Next steps:");
    console.log("1. Update your frontend to use the new contract address");
    console.log("2. Test the contract using: pnpm test:contract");
    console.log("3. Start local node: pnpm node");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
