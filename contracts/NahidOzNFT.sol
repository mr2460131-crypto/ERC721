// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

// OZ থেকে ৩টা import
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NahidNFToz is ERC721URIStorage, Ownable {
    
    // token ID count রাখার জন্য
    uint256 private _nextTokenId = 1;

    // deploy করার সময় name আর symbol দাও
    constructor() ERC721("NahidNFT", "NNFT") Ownable(msg.sender) {}

    // শুধু owner mint করতে পারবে
    function mint(address to, string memory uri) public onlyOwner {
        uint256 tokenId = _nextTokenId;
        _nextTokenId++;
        _mint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    // কতটা token mint হয়েছে
    function totalMinted() public view returns (uint256) {
        return _nextTokenId - 1;
    }
}