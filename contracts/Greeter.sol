// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19; // pragma solidity >=0.7.0 <0.9.0;

// Uncomment this line to use console.log
// import "hardhat/console.sol";

contract Greeter {
	string public s = "Initial Value";

	constructor () {
		// Uncomment this and import "hardhat/console.sol" to activate in hhnode
		// console.log("Deploying a Greeter with greeting.");
	}

	function change(string memory _s) public {
        // Uncomment this and import "hardhat/console.sol" to activate in hhnode
        // console.log("Changing greeting from %s to %s", s, _s);
		s = _s;
	}

    function greet() public view returns(string memory) {
        return s;
    }

}

