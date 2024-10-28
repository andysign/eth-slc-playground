// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract FileSaver {

	bytes b;

	constructor (bytes memory _b) {
		require(_b.length > 0, "Failed2ConstructWithNothing");
		require(_b.length != 1 || _b[0] != 0, "Failed2ConstructWithZero");
		b = _b;
	}

	function getLengthOfData() public view returns(uint256) {
		return b.length;
	}

	function getData() public view returns(bytes memory) {
		return b;
	}

}
