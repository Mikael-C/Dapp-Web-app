// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract PermissionAccess {
    struct Grant {
        address grantee;
        string resourceType;
        string resourceId;
        string permission;
        uint256 expiresAt;
    }

    mapping(uint256 => Grant) public grants;

    event AccessGranted(
        uint256 indexed requestId,
        address indexed grantee,
        string resourceType,
        string resourceId,
        string permission,
        uint256 expiresAt
    );

    function grantAccess(
        uint256 requestId,
        address grantee,
        string calldata resourceType,
        string calldata resourceId,
        string calldata permission,
        uint256 expiresAt
    ) external {
        grants[requestId] = Grant(
            grantee,
            resourceType,
            resourceId,
            permission,
            expiresAt
        );

        emit AccessGranted(
            requestId,
            grantee,
            resourceType,
            resourceId,
            permission,
            expiresAt
        );
    }

    function getGrant(uint256 requestId) external view returns (Grant memory) {
        return grants[requestId];
    }
}
