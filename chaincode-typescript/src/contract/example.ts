import { Context, Contract, Info, Returns, Transaction } from 'fabric-contract-api';
import stringify from 'json-stringify-deterministic';
import sortKeysRecursive from 'sort-keys-recursive';
import { Person, PersonInput } from '../object/person';
import { getAllRecordsByKeyRange, getTxID } from '../utils';

@Info({ title: 'ExampleContract', description: 'Example smart contract' })
export class ExampleContract extends Contract {
    @Transaction()
    public async Version(ctx: Context): Promise<string> {
        return '1.0.0';
    }

    @Transaction()
    public async AddPerson(ctx: Context, personInput: PersonInput): Promise<void> {
        const id = getTxID(ctx);
        const key = `person:${id}`;
        const person: Person = {
            ID: id,
            Name: personInput.Name,
            Age: personInput.Age,
        };
        await ctx.stub.putState(key, Buffer.from(stringify(sortKeysRecursive(person))));
    }

    @Transaction(false)
    @Returns('string')
    public async GetAllPersons(ctx: Context): Promise<string> {
        const startKey = 'person:';
        const endKey = 'person;' // ASCII code for ';' is one more than ':'
        const persons = await getAllRecordsByKeyRange<Person>(ctx, startKey, endKey);
        return JSON.stringify(persons);
    }

    @Transaction(false)
    @Returns('string')
    public async GetPerson(ctx: Context, id: string): Promise<string> {
        const key = `person:${id}`;
        const personBytes = await ctx.stub.getState(key);
        if (personBytes.length === 0) {
            throw new Error(`Person with ID ${id} does not exist`);
        }
        return personBytes.toString();
    }

    @Transaction()
    public async UpdatePerson(ctx: Context, id: string, personInputUpdate: PersonInput): Promise<void> {
        const personString = await this.GetPerson(ctx, id);
        const person: Person = JSON.parse(personString);
        const updatedPerson: Person = {
            ...person,
            ...personInputUpdate,
        };
        const key = `person:${id}`;
        await ctx.stub.putState(key, Buffer.from(stringify(sortKeysRecursive(updatedPerson))));
    }

    @Transaction()
    public async DeletePerson(ctx: Context, id: string): Promise<void> {
        const key = `person:${id}`;
        const personBytes = await ctx.stub.getState(key);
        if (personBytes.length === 0) {
            throw new Error(`Person with ID ${id} does not exist`);
        }
        await ctx.stub.deleteState(key);
    }

    @Transaction(false)
    @Returns('string')
    public async GetPersonHistory(ctx: Context, id: string): Promise<string> {
        const key = `person:${id}`;
        const iterator = await ctx.stub.getHistoryForKey(key);
        const results = [];

        while (true) {
            const res = await iterator.next();

            if (res.value) {
                const record: any = {};

                record.txId = res.value.txId;
                record.timestamp = res.value.timestamp;
                record.isDelete = res.value.isDelete;

                if (!res.value.isDelete) {
                    record.value = JSON.parse(res.value.value.toString());
                }

                results.push(record);
            }

            if (res.done) {
                await iterator.close();
                break;
            }
        }

        return JSON.stringify(results);
    }
}