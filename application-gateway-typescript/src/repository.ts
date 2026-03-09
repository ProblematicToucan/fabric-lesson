import { Contract } from "@hyperledger/fabric-gateway";

const utf8Decoder = new TextDecoder();

export async function getVersion(contract: Contract): Promise<string> {
    const resultBytes = await contract.evaluateTransaction('Version');
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Get Version: Transaction evaluate successful, result: ${result}`);
    return result;
}

export async function getAllPerson(contract: Contract): Promise<string> {
    const resultBytes = await contract.evaluateTransaction('GetAllPersons');
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Get All Persons: Transaction evaluate successful, result: ${result}`);
    return result;
}

export async function addPerson(contract: Contract, name: string, age: number): Promise<string> {
    const resultBytes = await contract.submitTransaction(
        'AddPerson',
        JSON.stringify({
            Name: name,
            Age: age,
        }),
    )
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Add Person: Transaction submit successful, result: ${result}`);
    return result;
}


export async function getPerson(contract: Contract, id: string): Promise<string> {
    const resultBytes = await contract.evaluateTransaction('GetPerson', id);
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Get Person: Transaction evaluate successful, result: ${result}`);
    return result;
}

export async function updatePerson(contract: Contract, id: string, name: string, age: number): Promise<string> {
    const updatedPerson = {
        Name: name,
        Age: age,
    };
    const resultBytes = await contract.submitTransaction('UpdatePerson', id, JSON.stringify(updatedPerson));
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Update Person: Transaction submit successful, result: ${result}`);
    return result;
}

export async function deletePerson(contract: Contract, id: string): Promise<string> {
    const resultBytes = await contract.submitTransaction('DeletePerson', id);
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Delete Person: Transaction submit successful, result: ${result}`);
    return result;
}

export async function getPersonHistory(contract: Contract, id: string): Promise<string> {
    const resultBytes = await contract.evaluateTransaction('GetPersonHistory', id);
    const result = utf8Decoder.decode(resultBytes);
    console.log(`Get Person History: Transaction evaluate successful, result: ${result}`);
    return result;
}