// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Greeter {
	string public s = "Initial Value";

	/**
	 * Constructor function, called once when deployed.
	 */
	constructor () {
	}

	/**
	 * Function to change the greeting string stored in 's'.
	 *
	 * @param _s The new greeting string value
	 */
	function change(string memory _s) public {
		s = _s;
	}

	/**
	 * Function to retrieve and return the current greeting string.
	 *
	 * @return The current greeting string value
	 */
	function greet() public view returns(string memory) {
		return s;
	}

}
