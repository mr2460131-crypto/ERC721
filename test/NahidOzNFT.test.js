const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NahidNFToz", function () {
  let nahidNFToz;
  let owner, user1, user2, user3;

  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();
    const NahidNFToz = await ethers.getContractFactory("NahidNFToz");
    nahidNFToz = await NahidNFToz.deploy();
    await nahidNFToz.waitForDeployment();
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 1️⃣ mint() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("mint()", function () {

    // শুধু owner mint করতে পারে কিনা
    it("T01 — শুধু owner mint করতে পারে", async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
    });

    // non-owner mint করতে চাইলে revert হয়
    it("T02 — non-owner mint করতে চাইলে revert হয়", async function () {
      await expect(
        nahidNFToz.connect(user1).mint(user2.address, "https://uri.com/1")
      ).to.be.revertedWithCustomError(nahidNFToz, "OwnableUnauthorizedAccount");
    });

    // mint এর পরে balance বাড়ে
    it("T03 — mint এর পরে receiver এর balance 1 হয়", async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFToz.balanceOf(user1.address)).to.equal(1);
    });

    // tokenURI সঠিকভাবে store হয়
    it("T04 — mint এর সময় দেওয়া URI সঠিকভাবে store হয়", async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFToz.tokenURI(1)).to.equal("https://uri.com/1");
    });

    // tokenId auto-increment হয়
    it("T05 — tokenId auto-increment হয় (1, 2, 3...)", async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
      await nahidNFToz.mint(user2.address, "https://uri.com/2");
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
      expect(await nahidNFToz.ownerOf(2)).to.equal(user2.address);
    });

    // Transfer event emit হয়
    it("T06 — mint এ Transfer event emit হয়", async function () {
      await expect(nahidNFToz.mint(user1.address, "https://uri.com/1"))
        .to.emit(nahidNFToz, "Transfer")
        .withArgs(ethers.ZeroAddress, user1.address, 1);
    });

    // totalMinted সঠিক count দেয়
    it("T07 — totalMinted() সঠিক count return করে", async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
      await nahidNFToz.mint(user2.address, "https://uri.com/2");
      expect(await nahidNFToz.totalMinted()).to.equal(2);
    });

    // একই address এ একাধিক token mint করা যায়
    it("T08 — একই address এ একাধিক token mint করা যায়", async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
      await nahidNFToz.mint(user1.address, "https://uri.com/2");
      expect(await nahidNFToz.balanceOf(user1.address)).to.equal(2);
    });

    // mint এর আগে totalMinted 0 থাকে
    it("T09 — deploy এর পরে totalMinted() 0 হয়", async function () {
      expect(await nahidNFToz.totalMinted()).to.equal(0);
    });

    // IPFS URI সঠিকভাবে store হয়
    it("T10 — IPFS URI ও সঠিকভাবে store হয়", async function () {
      const ipfs = "ipfs://QmXyz123/metadata.json";
      await nahidNFToz.mint(user1.address, ipfs);
      expect(await nahidNFToz.tokenURI(1)).to.equal(ipfs);
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 2️⃣ ownerOf() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("ownerOf()", function () {

    beforeEach(async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
    });

    // mint এর পরে সঠিক owner
    it("T01 — mint এর পরে ownerOf() সঠিক address দেখায়", async function () {
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
    });

    // transfer এর পরে owner বদলায়
    it("T02 — transfer এর পরে ownerOf() নতুন owner দেখায়", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user2.address);
    });

    // transfer এর পরে পুরনো owner আর owner না
    it("T03 — transfer এর পরে পুরনো owner আর owner না", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.not.equal(user1.address);
    });

    // approve করলে owner change হয় না
    it("T04 — approve করলেও ownerOf() change হয় না", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
    });

    // chain transfer এ শেষ owner সঠিক
    it("T05 — chain transfer এ শেষ owner সঠিক থাকে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      await nahidNFToz.connect(user2).transferFrom(user2.address, user3.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user3.address);
    });

    // exist করে না এমন token এ ownerOf revert হয়
    it("T06 — exist করে না এমন tokenId এ ownerOf() revert হয়", async function () {
      await expect(nahidNFToz.ownerOf(999))
        .to.be.revertedWithCustomError(nahidNFToz, "ERC721NonexistentToken");
    });

    // দুটো token এর owner আলাদা
    it("T07 — দুটো token এর owner আলাদা থাকে", async function () {
      await nahidNFToz.mint(user2.address, "https://uri.com/2");
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
      expect(await nahidNFToz.ownerOf(2)).to.equal(user2.address);
    });

    // mint এর পরে zero address না
    it("T08 — mint এর পরে ownerOf() zero address return করে না", async function () {
      expect(await nahidNFToz.ownerOf(1)).to.not.equal(ethers.ZeroAddress);
    });

    // safeTransfer এর পরে owner বদলায়
    it("T09 — safeTransferFrom এর পরে ownerOf() নতুন owner দেখায়", async function () {
      await nahidNFToz.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user2.address);
    });

    // নিজের কাছে transfer করলে owner same থাকে
    it("T10 — নিজের কাছে transfer করলে ownerOf() same থাকে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user1.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 3️⃣ transferFrom() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("transferFrom()", function () {

    beforeEach(async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
    });

    // owner transfer করতে পারে
    it("T01 — owner transferFrom করতে পারে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user2.address);
    });

    // sender balance কমে
    it("T02 — transfer এর পরে sender এর balance কমে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.balanceOf(user1.address)).to.equal(0);
    });

    // receiver balance বাড়ে
    it("T03 — transfer এর পরে receiver এর balance বাড়ে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.balanceOf(user2.address)).to.equal(1);
    });

    // approved address transfer করতে পারে
    it("T04 — approved address transfer করতে পারে", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      await nahidNFToz.connect(user2).transferFrom(user1.address, user3.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user3.address);
    });

    // non-approved revert হয়
    it("T05 — non-approved address transfer করতে পারে না", async function () {
      await expect(
        nahidNFToz.connect(user2).transferFrom(user1.address, user3.address, 1)
      ).to.be.revertedWithCustomError(nahidNFToz, "ERC721InsufficientApproval");
    });

    // Transfer event emit হয়
    it("T06 — transferFrom এ Transfer event emit হয়", async function () {
      await expect(
        nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1)
      ).to.emit(nahidNFToz, "Transfer").withArgs(user1.address, user2.address, 1);
    });

    // transfer এর পরে approval clear হয়
    it("T07 — transfer এর পরে approval clear হয়", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      await nahidNFToz.connect(user1).transferFrom(user1.address, user3.address, 1);
      await expect(
        nahidNFToz.connect(user2).transferFrom(user3.address, owner.address, 1)
      ).to.be.revertedWithCustomError(nahidNFToz, "ERC721InsufficientApproval");
    });

    // chain transfer
    it("T08 — chain transfer: user1→user2→user3 শেষে user3 owner", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      await nahidNFToz.connect(user2).transferFrom(user2.address, user3.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user3.address);
    });

    // নিজের কাছে transfer
    it("T09 — নিজের কাছে transfer করলে owner same থাকে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user1.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
    });

    // transfer এর পরে tokenURI change হয় না
    it("T10 — transfer এর পরেও tokenURI same থাকে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFToz.tokenURI(1)).to.equal("https://uri.com/1");
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 4️⃣ approve() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("approve()", function () {

    beforeEach(async function () {
      await nahidNFToz.mint(user1.address, "https://uri.com/1");
    });

    // owner approve করতে পারে
    it("T01 — owner approve করলে Approval event emit হয়", async function () {
      await expect(nahidNFToz.connect(user1).approve(user2.address, 1))
        .to.emit(nahidNFToz, "Approval")
        .withArgs(user1.address, user2.address, 1);
    });

    // non-owner approve করতে পারে না
    it("T02 — non-owner approve করতে পারে না", async function () {
      await expect(
        nahidNFToz.connect(user2).approve(user3.address, 1)
      ).to.be.revertedWithCustomError(nahidNFToz, "ERC721InvalidApprover");
    });

    // approve করলে owner change হয় না
    it("T03 — approve করলে ownerOf() change হয় না", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user1.address);
    });

    // approve করলে balance change হয় না
    it("T04 — approve করলে balance change হয় না", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      expect(await nahidNFToz.balanceOf(user1.address)).to.equal(1);
      expect(await nahidNFToz.balanceOf(user2.address)).to.equal(0);
    });

    // approved address transfer করতে পারে
    it("T05 — approved address পরে transfer করতে পারে", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      await nahidNFToz.connect(user2).transferFrom(user1.address, user3.address, 1);
      expect(await nahidNFToz.ownerOf(1)).to.equal(user3.address);
    });

    // transfer এর পরে নতুন owner approve করতে পারে
    it("T06 — transfer এর পরে নতুন owner approve করতে পারে", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      await expect(nahidNFToz.connect(user2).approve(user3.address, 1))
        .to.emit(nahidNFToz, "Approval")
        .withArgs(user2.address, user3.address, 1);
    });

    // transfer এর পরে পুরনো owner approve করতে পারে না
    it("T07 — transfer এর পরে পুরনো owner approve করতে পারে না", async function () {
      await nahidNFToz.connect(user1).transferFrom(user1.address, user2.address, 1);
      await expect(
        nahidNFToz.connect(user1).approve(user3.address, 1)
      ).to.be.revertedWithCustomError(nahidNFToz, "ERC721InvalidApprover");
    });

    // approve overwrite হয়
    it("T08 — নতুন approve করলে আগের approved address বাতিল হয়", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      await nahidNFToz.connect(user1).approve(user3.address, 1);
      await expect(
        nahidNFToz.connect(user2).transferFrom(user1.address, owner.address, 1)
      ).to.be.revertedWithCustomError(nahidNFToz, "ERC721InsufficientApproval");
    });

    // zero address approve করা যায়
    it("T09 — zero address approve করে approval cancel করা যায়", async function () {
      await nahidNFToz.connect(user1).approve(user2.address, 1);
      await expect(nahidNFToz.connect(user1).approve(ethers.ZeroAddress, 1))
        .to.emit(nahidNFToz, "Approval")
        .withArgs(user1.address, ethers.ZeroAddress, 1);
    });

    // owner নিজেকে approve করতে পারে
    it("T10 — owner নিজেকে approve করতে পারে", async function () {
      await expect(nahidNFToz.connect(user1).approve(user1.address, 1))
        .to.emit(nahidNFToz, "Approval")
        .withArgs(user1.address, user1.address, 1);
    });

  });

});