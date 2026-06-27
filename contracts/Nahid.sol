// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC721Receiver {
    function onERC721Received(
        address operator,
        address from,
        uint256 tokenId,
        bytes calldata data
    ) external returns (bytes4);
}

contract NahidNFT {
    uint256 private _nextTokenId = 1;
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;
    mapping(uint256 => address) private _tokenApprovals;
    mapping(uint256 => string) private _tokenURIs;

    // blockchain transfer log create by event
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);

    // this function will declare the particular token owner
    function ownerOf(uint256 tokenId) public view returns (address) {
        return _owners[tokenId];
    }

    // this function going to show the particular metadata of the token
    function tokenURLs(uint256 tokenId) public view returns (string memory) {
        return _tokenURIs[tokenId];
    }

    // let's approve the transaction
    function approve(address to, uint256 tokenId) public {
        require(_owners[tokenId] == msg.sender, "You are not owner");
        _tokenApprovals[tokenId] = to;
        emit Approval(msg.sender, to, tokenId);
    }

    // lets make the token
    function mint(address to, string memory uri) public {
        uint256 tokenId = _nextTokenId;
        require(_owners[tokenId] == address(0), "Token already exists");
        _nextTokenId++;
        _owners[tokenId] = to;
        _balances[to]++;
        _tokenURIs[tokenId] = uri;
        emit Transfer(address(0), to, tokenId);
    }

    function balanceOf(address owner) public view returns (uint256) {
        return _balances[owner];
    }

    
    function transferFrom(address from, address to, uint256 tokenId) public {
        require(_owners[tokenId] == from, "Not owner");
        require(
            msg.sender == from ||
            _tokenApprovals[tokenId] == msg.sender,
            "Not approved"
        );
        _tokenApprovals[tokenId] = address(0); // approval clear
        _owners[tokenId] = to;
        _balances[from]--;
        _balances[to]++;
        emit Transfer(from, to, tokenId);
    }


    function safeTransferFrom(address from, address to, uint256 tokenId) public {
        // Step 1: আগে normal transfer
        transferFrom(from, to, tokenId);
        // Step 2: 'to' contract হলে check করো
        if (to.code.length > 0) {
            bytes4 response = IERC721Receiver(to).onERC721Received(
                msg.sender,
                from,
                tokenId,
                ""
            );
            require(
                response == IERC721Receiver.onERC721Received.selector,
                "Unsafe recipient"
            );
        }
    }
}