import {Object, Property} from 'fabric-contract-api';

@Object()
export class Person {
    @Property()
    public ID: string = '';

    @Property()
    public Name: string = '';

    @Property()
    public Age: number = 0;
}

@Object()
export class PersonInput {
    @Property()
    public Name: string = '';

    @Property()
    public Age: number = 0;
}