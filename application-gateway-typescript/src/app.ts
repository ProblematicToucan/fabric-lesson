/*
 * Copyright IBM Corp. All Rights Reserved.
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { connect,  hash } from '@hyperledger/fabric-gateway';
import { chaincodeName, channelName, displayInputParameters, newGrpcConnection, newIdentity, newSigner } from './utils';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { addPerson, deletePerson, getAllPerson, getPerson, getPersonHistory, getVersion, updatePerson } from './repository';

const HELP_TEXT = `
Commands:
  help
    Show this help.
  version
    Get chaincode version.
  list
    Get all persons.
  get <id>
    Get a person by ID.
  add <name> <age>
    Add a new person.
  update <id> <name> <age>
    Update an existing person.
  delete <id>
    Delete person by ID.
  history <id>
    Get person history by ID.
  exit
    Exit the CLI.
`;

function parseCommand(line: string): string[] {
    const matches = line.match(/"([^"]*)"|[^\s]+/g);
    if (!matches) {
        return [];
    }

    return matches.map((value) => value.replace(/^"(.*)"$/, '$1'));
}

function parseAge(inputValue: string): number {
    const age = Number(inputValue);
    if (!Number.isInteger(age) || age < 0) {
        throw new Error('Age must be a non-negative integer.');
    }

    return age;
}

async function main(): Promise<void> {
    displayInputParameters();

    // The gRPC client connection should be shared by all Gateway connections to this endpoint.
    const client = await newGrpcConnection();

    const gateway = connect({
        client,
        identity: await newIdentity(),
        signer: await newSigner(),
        hash: hash.sha256,
        // Default timeouts for different gRPC calls
        evaluateOptions: () => {
            return { deadline: Date.now() + 5000 }; // 5 seconds
        },
        endorseOptions: () => {
            return { deadline: Date.now() + 15000 }; // 15 seconds
        },
        submitOptions: () => {
            return { deadline: Date.now() + 5000 }; // 5 seconds
        },
        commitStatusOptions: () => {
            return { deadline: Date.now() + 60000 }; // 1 minute
        },
    });

    try {
        // Get a network instance representing the channel where the smart contract is deployed.
        const network = gateway.getNetwork(channelName);

        // Get the smart contract from the network.
        const contract = network.getContract(chaincodeName);

        const rl = createInterface({ input, output });
        console.log('Fabric Gateway CLI ready. Type "help" for commands.');

        try {
            for (;;) {
                const line = (await rl.question('fabric> ')).trim();
                const parsed = parseCommand(line);
                if (parsed.length === 0) {
                    continue;
                }

                const command = parsed[0];
                if (command === undefined) {
                    continue;
                }

                const args = parsed.slice(1);
                const normalizedCommand = command.toLowerCase();

                try {
                    switch (normalizedCommand) {
                        case 'help':
                            console.log(HELP_TEXT);
                            break;
                        case 'version':
                            await getVersion(contract);
                            break;
                        case 'list':
                            await getAllPerson(contract);
                            break;
                        case 'get':
                            if (args.length !== 1) {
                                console.log('Usage: get <id>');
                                break;
                            }
                            {
                                const id = args[0];
                                if (id === undefined) {
                                    console.log('Usage: get <id>');
                                    break;
                                }
                                await getPerson(contract, id);
                            }
                            break;
                        case 'add':
                            if (args.length !== 2) {
                                console.log('Usage: add <name> <age>');
                                break;
                            }
                            {
                                const [name, ageInput] = args;
                                if (name === undefined || ageInput === undefined) {
                                    console.log('Usage: add <name> <age>');
                                    break;
                                }
                                await addPerson(contract, name, parseAge(ageInput));
                            }
                            break;
                        case 'update':
                            if (args.length !== 3) {
                                console.log('Usage: update <id> <name> <age>');
                                break;
                            }
                            {
                                const [id, name, ageInput] = args;
                                if (id === undefined || name === undefined || ageInput === undefined) {
                                    console.log('Usage: update <id> <name> <age>');
                                    break;
                                }
                                await updatePerson(contract, id, name, parseAge(ageInput));
                            }
                            break;
                        case 'delete':
                            if (args.length !== 1) {
                                console.log('Usage: delete <id>');
                                break;
                            }
                            {
                                const id = args[0];
                                if (id === undefined) {
                                    console.log('Usage: delete <id>');
                                    break;
                                }
                                await deletePerson(contract, id);
                            }
                            break;
                        case 'history':
                            if (args.length !== 1) {
                                console.log('Usage: history <id>');
                                break;
                            }
                            {
                                const id = args[0];
                                if (id === undefined) {
                                    console.log('Usage: history <id>');
                                    break;
                                }
                                await getPersonHistory(contract, id);
                            }
                            break;
                        case 'exit':
                        case 'quit':
                            return;
                        default:
                            console.log(`Unknown command: "${command}". Type "help" for available commands.`);
                    }
                } catch (error) {
                    console.error('Command failed:', error);
                }
            }
        } finally {
            rl.close();
        }
    } finally {
        gateway.close();
        client.close();
    }
}

main().catch((error: unknown) => {
    console.error('******** FAILED to run the application:', error);
    process.exitCode = 1;
});
