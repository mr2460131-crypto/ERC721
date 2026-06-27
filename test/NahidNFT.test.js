const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NahidNFT", function () {
  let nahidNFT;
  let owner, user1, user2, user3;

  // প্রতিটি test এর আগে fresh contract deploy হবে
  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();
    const NahidNFT = await ethers.getContractFactory("NahidNFT");
    nahidNFT = await NahidNFT.deploy();
    await nahidNFT.waitForDeployment();
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 1️⃣  mint() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("mint()", function () {

    // Test 1: mint করার পরে ownerOf() দিয়ে সঠিক owner পাওয়া যাচ্ছে কিনা
    it("T01 — mint করলে ownerOf() সঠিক address return করে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
    });

    // Test 2: mint করার পরে balance 1 বাড়ে কিনা
    it("T02 — mint করলে receiver এর balance 1 বাড়ে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(1);
    });

    // Test 3: mint করার সময় দেওয়া URI সঠিকভাবে store হয় কিনা
    it("T03 — mint করলে tokenURI সঠিকভাবে store হয়", async function () {
      const uri = "https://nahid.com/metadata/1.json";
      await nahidNFT.mint(user1.address, uri);
      expect(await nahidNFT.tokenURLs(1)).to.equal(uri);
    });

    // Test 4: প্রথম token এর ID সবসময় 1 হওয়া উচিত
    it("T04 — প্রথম mint এর tokenId সবসময় 1 হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
    });

    // Test 5: দ্বিতীয় mint এ tokenId 2 হওয়া উচিত (auto-increment)
    it("T05 — দ্বিতীয় mint এ tokenId 2 হয় (auto-increment কাজ করছে)", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user2.address, "https://uri.com/2");
      expect(await nahidNFT.ownerOf(2)).to.equal(user2.address);
    });

    // Test 6: mint এ Transfer event emit হচ্ছে কিনা (from = zero address)
    it("T06 — mint এ Transfer event emit হয়, from হয় zero address", async function () {
      await expect(nahidNFT.mint(user1.address, "https://uri.com/1"))
        .to.emit(nahidNFT, "Transfer")
        .withArgs(ethers.ZeroAddress, user1.address, 1);
    });

    // Test 7: একই address কে দুটো আলাদা token mint করা যায় কিনা
    it("T07 — একই address এ একাধিক token mint করা যায়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user1.address, "https://uri.com/2");
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(2);
    });

    // Test 8: তিনটা আলাদা address এ mint করলে সবার owner আলাদা হয় কিনা
    it("T08 — তিনটি আলাদা address এ mint করলে প্রত্যেকের owner আলাদা থাকে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user2.address, "https://uri.com/2");
      await nahidNFT.mint(user3.address, "https://uri.com/3");
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
      expect(await nahidNFT.ownerOf(2)).to.equal(user2.address);
      expect(await nahidNFT.ownerOf(3)).to.equal(user3.address);
    });

    // Test 9: mint করার পরে minter এর balance অন্যদের balance কে affect করে না
    it("T09 — user1 এ mint করলে user2 এর balance change হয় না", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.balanceOf(user2.address)).to.equal(0);
    });

    // Test 10: 5টা token mint করলে tokenId 1 থেকে 5 পর্যন্ত সঠিকভাবে assign হয়
    it("T10 — 5টা token mint করলে tokenId 1-5 সঠিকভাবে assign হয়", async function () {
      for (let i = 1; i <= 5; i++) {
        await nahidNFT.mint(user1.address, `https://uri.com/${i}`);
      }
      for (let i = 1; i <= 5; i++) {
        expect(await nahidNFT.ownerOf(i)).to.equal(user1.address);
      }
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 2️⃣  balanceOf() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("balanceOf()", function () {

    // Test 1: কোনো token নেই এমন address এর balance 0 হয়
    it("T01 — কোনো token না থাকলে balance 0 হয়", async function () {
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(0);
    });

    // Test 2: 1টা token mint করলে balance 1 হয়
    it("T02 — 1টা token mint করলে balance 1 হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(1);
    });

    // Test 3: 3টা token mint করলে balance 3 হয়
    it("T03 — 3টা token mint করলে balance 3 হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user1.address, "https://uri.com/2");
      await nahidNFT.mint(user1.address, "https://uri.com/3");
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(3);
    });

    // Test 4: transfer এর পরে sender এর balance কমে যায়
    it("T04 — transfer এর পরে sender এর balance কমে 0 হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(0);
    });

    // Test 5: transfer এর পরে receiver এর balance বাড়ে
    it("T05 — transfer এর পরে receiver এর balance বেড়ে 1 হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user2.address)).to.equal(1);
    });

    // Test 6: user1 এ 2টা mint করে 1টা transfer করলে balance 1 হয়
    it("T06 — 2টা mint করে 1টা transfer করলে balance 1 থাকে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user1.address, "https://uri.com/2");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(1);
    });

    // Test 7: দুটো আলাদা address এর balance আলাদাভাবে track হয়
    it("T07 — দুটো address এর balance আলাদাভাবে track হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user1.address, "https://uri.com/2");
      await nahidNFT.mint(user2.address, "https://uri.com/3");
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(2);
      expect(await nahidNFT.balanceOf(user2.address)).to.equal(1);
    });

    // Test 8: owner address এর balance শুরুতে 0 থাকে
    it("T08 — contract deploy করার সাথে সাথে owner এর balance 0 থাকে", async function () {
      expect(await nahidNFT.balanceOf(owner.address)).to.equal(0);
    });

    // Test 9: user1 থেকে user2 তে transfer করলে user3 এর balance unchanged থাকে
    it("T09 — user1→user2 transfer এ user3 এর balance প্রভাবিত হয় না", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user3.address)).to.equal(0);
    });

    // Test 10: 5টা mint করে সব transfer করলে balance 0 হয়
    it("T10 — 5টা mint করে সব transfer করলে sender এর balance 0 হয়", async function () {
      for (let i = 1; i <= 5; i++) {
        await nahidNFT.mint(user1.address, `https://uri.com/${i}`);
      }
      for (let i = 1; i <= 5; i++) {
        await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, i);
      }
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(0);
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 3️⃣  ownerOf() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("ownerOf()", function () {

    // Test 1: mint করার পরে সঠিক owner return করে
    it("T01 — mint এর পরে ownerOf() সঠিক address return করে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
    });

    // Test 2: দুটো token mint করলে প্রত্যেকের owner আলাদা
    it("T02 — দুটো আলাদা token এর owner আলাদা থাকে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user2.address, "https://uri.com/2");
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
      expect(await nahidNFT.ownerOf(2)).to.equal(user2.address);
    });

    // Test 3: transfer এর পরে owner বদলে যায়
    it("T03 — transfer এর পরে ownerOf() নতুন owner দেখায়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user2.address);
    });

    // Test 4: transfer এর পরে আগের owner আর ownerOf() তে থাকে না
    it("T04 — transfer এর পরে পুরনো owner আর owner না", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.not.equal(user1.address);
    });

    // Test 5: user2 থেকে user3 তে transfer করলে owner user3 হয়
    it("T05 — chain transfer এ শেষ যার কাছে গেছে সে owner হয়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      await nahidNFT.connect(user2).transferFrom(user2.address, user3.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user3.address);
    });

    // Test 6: owner নিজের কাছে transfer করলে owner change হয় না
    it("T06 — নিজের কাছে transfer করলে ownerOf() same থাকে", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).transferFrom(user1.address, user1.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
    });

    // Test 7: tokenId 1, 2, 3 এর owner সব আলাদা হয়
    it("T07 — tokenId 1, 2, 3 এর owner তিনজন আলাদা", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.mint(user2.address, "https://uri.com/2");
      await nahidNFT.mint(user3.address, "https://uri.com/3");
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
      expect(await nahidNFT.ownerOf(2)).to.equal(user2.address);
      expect(await nahidNFT.ownerOf(3)).to.equal(user3.address);
    });

    // Test 8: ownerOf() zero address return করে না mint এর পরে
    it("T08 — mint এর পরে ownerOf() zero address return করে না", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      expect(await nahidNFT.ownerOf(1)).to.not.equal(ethers.ZeroAddress);
    });

    // Test 9: approved address টা owner হয় না, transfer না হলে
    it("T09 — approve করলেও ownerOf() change হয় না", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).approve(user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
    });

    // Test 10: safeTransfer এর পরেও ownerOf() সঠিক নতুন owner দেখায়
    it("T10 — safeTransferFrom এর পরেও ownerOf() নতুন owner দেখায়", async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user2.address);
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 4️⃣  tokenURLs() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("tokenURLs()", function () {

    // Test 1: mint এর সময় দেওয়া URI সঠিকভাবে store হয়
    it("T01 — mint এর সময় দেওয়া URI সঠিকভাবে store হয়", async function () {
      await nahidNFT.mint(user1.address, "https://nahid.com/1.json");
      expect(await nahidNFT.tokenURLs(1)).to.equal("https://nahid.com/1.json");
    });

    // Test 2: দুটো আলাদা token এর URI আলাদা থাকে
    it("T02 — দুটো token এর URI আলাদা আলাদা হয়", async function () {
      await nahidNFT.mint(user1.address, "https://nahid.com/1.json");
      await nahidNFT.mint(user1.address, "https://nahid.com/2.json");
      expect(await nahidNFT.tokenURLs(1)).to.equal("https://nahid.com/1.json");
      expect(await nahidNFT.tokenURLs(2)).to.equal("https://nahid.com/2.json");
    });

    // Test 3: IPFS URI সঠিকভাবে store হয়
    it("T03 — IPFS URI ও সঠিকভাবে store হয়", async function () {
      const ipfsUri = "ipfs://QmXyz123abc456/metadata.json";
      await nahidNFT.mint(user1.address, ipfsUri);
      expect(await nahidNFT.tokenURLs(1)).to.equal(ipfsUri);
    });

    // Test 4: empty string URI দিলে empty string পাওয়া যায়
    it("T04 — empty string URI দিলে empty string পাওয়া যায়", async function () {
      await nahidNFT.mint(user1.address, "");
      expect(await nahidNFT.tokenURLs(1)).to.equal("");
    });

    // Test 5: token 1 এর URI পরিবর্তন করলেও token 2 এর URI অপরিবর্তিত থাকে
    it("T05 — একটা token এর URI অন্য token এর URI কে affect করে না", async function () {
      await nahidNFT.mint(user1.address, "https://uri-one.com");
      await nahidNFT.mint(user2.address, "https://uri-two.com");
      expect(await nahidNFT.tokenURLs(2)).to.equal("https://uri-two.com");
    });

    // Test 6: transfer হলেও URI পরিবর্তন হয় না
    it("T06 — transfer হওয়ার পরেও tokenURI same থাকে", async function () {
      const uri = "https://nahid.com/nft/1.json";
      await nahidNFT.mint(user1.address, uri);
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.tokenURLs(1)).to.equal(uri);
    });

    // Test 7: long URL সঠিকভাবে store হয়
    it("T07 — অনেক লম্বা URL সঠিকভাবে store হয়", async function () {
      const longUri = "https://api.nahidnft.com/metadata/tokens/v2/polygon/mainnet/collection/1234567890/token/1.json?format=erc721";
      await nahidNFT.mint(user1.address, longUri);
      expect(await nahidNFT.tokenURLs(1)).to.equal(longUri);
    });

    // Test 8: 5টা token mint করলে সবার URI আলাদা আলাদা থাকে
    it("T08 — 5টা token mint করলে সবার URI ঠিকঠাক থাকে", async function () {
      for (let i = 1; i <= 5; i++) {
        await nahidNFT.mint(user1.address, `https://nahid.com/${i}.json`);
      }
      for (let i = 1; i <= 5; i++) {
        expect(await nahidNFT.tokenURLs(i)).to.equal(`https://nahid.com/${i}.json`);
      }
    });

    // Test 9: special character সহ URI সঠিকভাবে store হয়
    it("T09 — special character সহ URI সঠিকভাবে store হয়", async function () {
      const specialUri = "https://nahid.com/nft?id=1&type=gold#metadata";
      await nahidNFT.mint(user1.address, specialUri);
      expect(await nahidNFT.tokenURLs(1)).to.equal(specialUri);
    });

    // Test 10: safeTransfer এর পরেও URI পরিবর্তন হয় না
    it("T10 — safeTransferFrom এর পরেও tokenURI unchanged থাকে", async function () {
      const uri = "https://nahid.com/safe/1.json";
      await nahidNFT.mint(user1.address, uri);
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.tokenURLs(1)).to.equal(uri);
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 5️⃣  approve() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("approve()", function () {

    beforeEach(async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
    });

    // Test 1: owner approve করলে Approval event emit হয়
    it("T01 — owner approve করলে Approval event emit হয়", async function () {
      await expect(nahidNFT.connect(user1).approve(user2.address, 1))
        .to.emit(nahidNFT, "Approval")
        .withArgs(user1.address, user2.address, 1);
    });

    // Test 2: non-owner approve করতে চাইলে revert হয়
    it("T02 — non-owner approve করতে চাইলে revert হয়", async function () {
      await expect(
        nahidNFT.connect(user2).approve(user3.address, 1)
      ).to.be.revertedWith("You are not owner");
    });

    // Test 3: approve করা address transfer করতে পারে
    it("T03 — approve করা address পরে transferFrom করতে পারে", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await nahidNFT.connect(user2).transferFrom(user1.address, user3.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user3.address);
    });

    // Test 4: approve করলে token এর owner change হয় না
    it("T04 — approve করলেও ownerOf() change হয় না", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
    });

    // Test 5: approve করলে balance change হয় না
    it("T05 — approve করলে কারো balance পরিবর্তন হয় না", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(1);
      expect(await nahidNFT.balanceOf(user2.address)).to.equal(0);
    });

    // Test 6: owner নিজেকে approve করতে পারে
    it("T06 — owner নিজেকে approve করতে পারে", async function () {
      await expect(nahidNFT.connect(user1).approve(user1.address, 1))
        .to.emit(nahidNFT, "Approval")
        .withArgs(user1.address, user1.address, 1);
    });

    // Test 7: transfer এর পরে নতুন owner আবার approve করতে পারে
    it("T07 — transfer এর পরে নতুন owner approve করতে পারে", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      await expect(nahidNFT.connect(user2).approve(user3.address, 1))
        .to.emit(nahidNFT, "Approval")
        .withArgs(user2.address, user3.address, 1);
    });

    // Test 8: transfer এর পরে পুরনো owner approve করতে পারে না
    it("T08 — transfer এর পরে পুরনো owner approve করতে পারে না", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      await expect(
        nahidNFT.connect(user1).approve(user3.address, 1)
      ).to.be.revertedWith("You are not owner");
    });

    // Test 9: zero address কে approve করা যায় (approval cancel মানে)
    it("T09 — zero address কে approve করে approval cancel করা যায়", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await expect(nahidNFT.connect(user1).approve(ethers.ZeroAddress, 1))
        .to.emit(nahidNFT, "Approval")
        .withArgs(user1.address, ethers.ZeroAddress, 1);
    });

    // Test 10: approve overwrite হয় — নতুন approve করলে আগেরটা বাতিল হয়
    it("T10 — নতুন approve করলে আগের approved address বাতিল হয়", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await nahidNFT.connect(user1).approve(user3.address, 1); // overwrite
      // user2 আর transfer করতে পারবে না
      await expect(
        nahidNFT.connect(user2).transferFrom(user1.address, owner.address, 1)
      ).to.be.revertedWith("Not approved");
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 6️⃣  transferFrom() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("transferFrom()", function () {

    beforeEach(async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");
    });

    // Test 1: owner নিজে transfer করতে পারে
    it("T01 — owner নিজে transferFrom করতে পারে", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user2.address);
    });

    // Test 2: transfer এর পরে sender এর balance কমে
    it("T02 — transfer এর পরে sender এর balance কমে যায়", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(0);
    });

    // Test 3: transfer এর পরে receiver এর balance বাড়ে
    it("T03 — transfer এর পরে receiver এর balance বাড়ে", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user2.address)).to.equal(1);
    });

    // Test 4: approved address transfer করতে পারে
    it("T04 — approved address transfer করতে পারে", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await nahidNFT.connect(user2).transferFrom(user1.address, user3.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user3.address);
    });

    // Test 5: non-owner এবং non-approved address transfer করতে পারে না
    it("T05 — non-approved address transfer করতে পারে না", async function () {
      await expect(
        nahidNFT.connect(user2).transferFrom(user1.address, user3.address, 1)
      ).to.be.revertedWith("Not approved");
    });

    // Test 6: from address ভুল দিলে revert হয়
    it("T06 — from address ভুল হলে revert হয়", async function () {
      await expect(
        nahidNFT.connect(user1).transferFrom(user2.address, user3.address, 1)
      ).to.be.revertedWith("Not owner");
    });

    // Test 7: Transfer event emit হয়
    it("T07 — transferFrom এ Transfer event emit হয়", async function () {
      await expect(
        nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1)
      ).to.emit(nahidNFT, "Transfer").withArgs(user1.address, user2.address, 1);
    });

    // Test 8: transfer এর পরে approval clear হয়ে যায়
    it("T08 — transfer এর পরে approval clear হয়, আগের approved address আর transfer করতে পারে না", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await nahidNFT.connect(user1).transferFrom(user1.address, user3.address, 1);
      await expect(
        nahidNFT.connect(user2).transferFrom(user3.address, owner.address, 1)
      ).to.be.revertedWith("Not approved");
    });

    // Test 9: নিজের কাছে transfer করলে owner এবং balance unchanged থাকে
    it("T09 — নিজের কাছে transfer করলে owner এবং balance same থাকে", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user1.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user1.address);
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(1);
    });

    // Test 10: chain transfer — user1→user2→user3, শেষে user3 owner হয়
    it("T10 — chain transfer: user1→user2→user3 করলে শেষে user3 owner হয়", async function () {
      await nahidNFT.connect(user1).transferFrom(user1.address, user2.address, 1);
      await nahidNFT.connect(user2).transferFrom(user2.address, user3.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user3.address);
    });

  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 7️⃣  safeTransferFrom() — 10 TESTS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe("safeTransferFrom()", function () {

    let mockReceiver, badReceiver;

    beforeEach(async function () {
      await nahidNFT.mint(user1.address, "https://uri.com/1");

      const MockReceiver = await ethers.getContractFactory("MockERC721Receiver");
      mockReceiver = await MockReceiver.deploy();
      await mockReceiver.waitForDeployment();

      const BadReceiver = await ethers.getContractFactory("BadERC721Receiver");
      badReceiver = await BadReceiver.deploy();
      await badReceiver.waitForDeployment();
    });

    // Test 1: EOA (regular wallet) তে safe transfer হয়
    it("T01 — regular wallet (EOA) তে safeTransfer হয়", async function () {
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user2.address);
    });

    // Test 2: IERC721Receiver implement করা contract এ safe transfer হয়
    it("T02 — IERC721Receiver implement করা contract এ transfer হয়", async function () {
      await nahidNFT.connect(user1).safeTransferFrom(
        user1.address, await mockReceiver.getAddress(), 1
      );
      expect(await nahidNFT.ownerOf(1)).to.equal(await mockReceiver.getAddress());
    });

    // Test 3: ভুল bytes4 return করা contract এ transfer revert হয়
    it("T03 — ভুল bytes4 return করা contract এ revert হয়", async function () {
      await expect(
        nahidNFT.connect(user1).safeTransferFrom(
          user1.address, await badReceiver.getAddress(), 1
        )
      ).to.be.revertedWith("Unsafe recipient");
    });

    // Test 4: safeTransfer এর পরে sender এর balance কমে
    it("T04 — safeTransfer এর পরে sender এর balance কমে যায়", async function () {
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user1.address)).to.equal(0);
    });

    // Test 5: safeTransfer এর পরে receiver এর balance বাড়ে
    it("T05 — safeTransfer এর পরে receiver এর balance বাড়ে", async function () {
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.balanceOf(user2.address)).to.equal(1);
    });

    // Test 6: safeTransfer এ Transfer event emit হয়
    it("T06 — safeTransferFrom এ Transfer event emit হয়", async function () {
      await expect(
        nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1)
      ).to.emit(nahidNFT, "Transfer").withArgs(user1.address, user2.address, 1);
    });

    // Test 7: approved address safeTransfer করতে পারে
    it("T07 — approve করা address safeTransfer করতে পারে", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await nahidNFT.connect(user2).safeTransferFrom(user1.address, user3.address, 1);
      expect(await nahidNFT.ownerOf(1)).to.equal(user3.address);
    });

    // Test 8: non-approved address safeTransfer করতে পারে না
    it("T08 — non-approved address safeTransfer করতে পারে না", async function () {
      await expect(
        nahidNFT.connect(user2).safeTransferFrom(user1.address, user3.address, 1)
      ).to.be.revertedWith("Not approved");
    });

    // Test 9: safeTransfer এর পরেও tokenURI পরিবর্তন হয় না
    it("T09 — safeTransfer এর পরে tokenURI same থাকে", async function () {
      const uri = "https://uri.com/1";
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user2.address, 1);
      expect(await nahidNFT.tokenURLs(1)).to.equal(uri);
    });

    // Test 10: safeTransfer এর পরে approval clear হয়ে যায়
    it("T10 — safeTransfer এর পরে approval clear হয়", async function () {
      await nahidNFT.connect(user1).approve(user2.address, 1);
      await nahidNFT.connect(user1).safeTransferFrom(user1.address, user3.address, 1);
      await expect(
        nahidNFT.connect(user2).transferFrom(user3.address, owner.address, 1)
      ).to.be.revertedWith("Not approved");
    });

  });
});