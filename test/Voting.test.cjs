const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Voting Contract", function () {
    let voting;
    let owner;
    let addr1;
    let addr2;

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();

        const Voting = await ethers.getContractFactory("Voting");
        voting = await Voting.deploy();
        await voting.waitForDeployment();
    });

    describe("Deployment", function () {
        it("Should start with 0 proposals", async function () {
            expect(await voting.proposalCount()).to.equal(0);
        });
    });

    describe("Create Proposal", function () {
        it("Should create a proposal successfully", async function () {
            const title = "Test Proposal";
            const description = "This is a test proposal";
            const duration = 3600; // 1 hour

            const tx = await voting.createProposal(title, description, duration);
            await expect(tx)
                .to.emit(voting, "ProposalCreated");

            expect(await voting.proposalCount()).to.equal(1);

            const proposal = await voting.getProposal(1);
            expect(proposal.title).to.equal(title);
            expect(proposal.description).to.equal(description);
            expect(proposal.creator).to.equal(owner.address);
            expect(proposal.active).to.equal(true);
            expect(proposal.yesVotes).to.equal(0);
            expect(proposal.noVotes).to.equal(0);
        });

        it("Should reject empty title", async function () {
            await expect(
                voting.createProposal("", "Description", 3600)
            ).to.be.revertedWith("Title cannot be empty");
        });

        it("Should reject empty description", async function () {
            await expect(
                voting.createProposal("Title", "", 3600)
            ).to.be.revertedWith("Description cannot be empty");
        });

        it("Should reject zero duration", async function () {
            await expect(
                voting.createProposal("Title", "Description", 0)
            ).to.be.revertedWith("Duration must be greater than 0");
        });

        it("Should reject duration exceeding 30 days", async function () {
            const thirtyOneDays = 31 * 24 * 60 * 60;
            await expect(
                voting.createProposal("Title", "Description", thirtyOneDays)
            ).to.be.revertedWith("Duration cannot exceed 30 days");
        });
    });

    describe("Voting", function () {
        beforeEach(async function () {
            await voting.createProposal("Test Proposal", "Description", 3600);
        });

        it("Should allow voting Yes", async function () {
            await expect(voting.connect(addr1).vote(1, true))
                .to.emit(voting, "Voted")
                .withArgs(1, addr1.address, true);

            const proposal = await voting.getProposal(1);
            expect(proposal.yesVotes).to.equal(1);
            expect(proposal.noVotes).to.equal(0);
        });

        it("Should allow voting No", async function () {
            await expect(voting.connect(addr1).vote(1, false))
                .to.emit(voting, "Voted")
                .withArgs(1, addr1.address, false);

            const proposal = await voting.getProposal(1);
            expect(proposal.yesVotes).to.equal(0);
            expect(proposal.noVotes).to.equal(1);
        });

        it("Should prevent double voting", async function () {
            await voting.connect(addr1).vote(1, true);

            await expect(
                voting.connect(addr1).vote(1, false)
            ).to.be.revertedWith("You have already voted");
        });

        it("Should allow multiple users to vote", async function () {
            await voting.connect(addr1).vote(1, true);
            await voting.connect(addr2).vote(1, false);

            const proposal = await voting.getProposal(1);
            expect(proposal.yesVotes).to.equal(1);
            expect(proposal.noVotes).to.equal(1);
        });

        it("Should reject voting on non-existent proposal", async function () {
            await expect(
                voting.connect(addr1).vote(999, true)
            ).to.be.revertedWith("Proposal does not exist");
        });

        it("Should reject voting after deadline", async function () {
            // Fast forward time past deadline
            await time.increase(3601);

            await expect(
                voting.connect(addr1).vote(1, true)
            ).to.be.revertedWith("Proposal deadline has passed");
        });

        it("Should reject voting on ended proposal", async function () {
            await voting.endProposal(1);

            await expect(
                voting.connect(addr1).vote(1, true)
            ).to.be.revertedWith("Proposal is not active");
        });
    });

    describe("End Proposal", function () {
        beforeEach(async function () {
            await voting.createProposal("Test Proposal", "Description", 3600);
        });

        it("Should allow creator to end proposal", async function () {
            await expect(voting.endProposal(1))
                .to.emit(voting, "ProposalEnded")
                .withArgs(1, 0, 0);

            const proposal = await voting.getProposal(1);
            expect(proposal.active).to.equal(false);
        });

        it("Should reject non-creator ending proposal", async function () {
            await expect(
                voting.connect(addr1).endProposal(1)
            ).to.be.revertedWith("Only creator can end proposal");
        });

        it("Should reject ending already ended proposal", async function () {
            await voting.endProposal(1);

            await expect(
                voting.endProposal(1)
            ).to.be.revertedWith("Proposal already ended");
        });

        it("Should emit correct vote counts when ending", async function () {
            await voting.connect(addr1).vote(1, true);
            await voting.connect(addr2).vote(1, false);

            await expect(voting.endProposal(1))
                .to.emit(voting, "ProposalEnded")
                .withArgs(1, 1, 1);
        });
    });

    describe("Query Functions", function () {
        beforeEach(async function () {
            await voting.createProposal("Proposal 1", "Description 1", 3600);
            await voting.createProposal("Proposal 2", "Description 2", 7200);
            await voting.createProposal("Proposal 3", "Description 3", 1800);
        });

        it("Should return all proposals", async function () {
            const allProposals = await voting.getAllProposals();
            expect(allProposals.length).to.equal(3);
            expect(allProposals[0]).to.equal(1);
            expect(allProposals[1]).to.equal(2);
            expect(allProposals[2]).to.equal(3);
        });

        it("Should return only active proposals", async function () {
            await voting.endProposal(2);

            const activeProposals = await voting.getActiveProposals();
            expect(activeProposals.length).to.equal(2);
            expect(activeProposals[0]).to.equal(1);
            expect(activeProposals[1]).to.equal(3);
        });

        it("Should check if user has voted", async function () {
            expect(await voting.hasUserVoted(1, addr1.address)).to.equal(false);

            await voting.connect(addr1).vote(1, true);

            expect(await voting.hasUserVoted(1, addr1.address)).to.equal(true);
        });

        it("Should return total votes", async function () {
            await voting.connect(addr1).vote(1, true);
            await voting.connect(addr2).vote(1, false);

            expect(await voting.getTotalVotes(1)).to.equal(2);
        });

        it("Should not include expired proposals in active list", async function () {
            // Fast forward past proposal 3's deadline (1800 seconds)
            await time.increase(1801);

            const activeProposals = await voting.getActiveProposals();
            expect(activeProposals.length).to.equal(2);
            expect(activeProposals[0]).to.equal(1);
            expect(activeProposals[1]).to.equal(2);
        });
    });

    describe("Edge Cases", function () {
        it("Should handle maximum duration (30 days)", async function () {
            const thirtyDays = 30 * 24 * 60 * 60;
            await voting.createProposal("Long Proposal", "Description", thirtyDays);

            const proposal = await voting.getProposal(1);
            expect(proposal.active).to.equal(true);
        });

        it("Should handle multiple proposals from same creator", async function () {
            await voting.createProposal("Proposal 1", "Description 1", 3600);
            await voting.createProposal("Proposal 2", "Description 2", 3600);

            expect(await voting.proposalCount()).to.equal(2);

            const proposal1 = await voting.getProposal(1);
            const proposal2 = await voting.getProposal(2);

            expect(proposal1.creator).to.equal(owner.address);
            expect(proposal2.creator).to.equal(owner.address);
        });

        it("Should handle long strings for title and description", async function () {
            const longTitle = "A".repeat(500);
            const longDescription = "B".repeat(1000);

            await voting.createProposal(longTitle, longDescription, 3600);

            const proposal = await voting.getProposal(1);
            expect(proposal.title).to.equal(longTitle);
            expect(proposal.description).to.equal(longDescription);
        });
    });
});
