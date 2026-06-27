// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

// ✅ GOOD Receiver — সঠিকভাবে IERC721Receiver implement করে
contract MockERC721Receiver {
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }
}

// ❌ BAD Receiver — ভুল bytes4 return করে (reject করা হবে)
contract BadERC721Receiver {
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure returns (bytes4) {
        return 0x00000000; // ভুল selector → "Unsafe recipient" revert হবে
    }
}
