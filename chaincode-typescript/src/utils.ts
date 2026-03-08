/*
 * SPDX-License-Identifier: Apache-2.0
 */

import { Context } from "fabric-contract-api";

/**
 * Require the client to have the allowed MSPs and role
 * @param ctx - The context
 * @param allowedMSPs - The allowed MSPs
 * @param role - The allowed role
 */
export function requireMSP(ctx: Context, allowedMSPs: string[], roles: string[]): void {
    const clientMSP = ctx.clientIdentity.getMSPID(); // get the client's MSPID
    const userRole = ctx.clientIdentity.getAttributeValue('role'); // get the user's role

    if (!allowedMSPs.includes(clientMSP)) { // check if the client's MSPID is in the allowed list
        throw new Error(`User ${clientMSP} is not authorized to perform this action`);
    }
    if (!roles.includes(userRole ?? 'unknown')) { // check if the user's role is the allowed role
        throw new Error(`User ${clientMSP} is not authorized to perform this action with role ${userRole ?? 'unknown'}`);
    }
}

/**
 * Check if the asset exists in the world state
 * @param ctx - The context
 * @param assetKey - The key of the asset
 * @returns True if the asset exists, false otherwise
 */
export async function assetExists(ctx: Context, assetKey: string): Promise<boolean> {
    const assetJSON = await ctx.stub.getState(assetKey);
    return assetJSON.length > 0;
}

/**
 * Get the timestamp of the transaction
 * @param ctx - The context
 * @returns The timestamp of the transaction
 */
export function getTimestamp(ctx: Context): string {
    const timestamp = ctx.stub.getTxTimestamp();
    const milliseconds = Number(timestamp.seconds) * 1000 + Number(timestamp.nanos) / 1e6;
    const date = new Date(milliseconds);
    return date.toISOString();
}

/**
 * Get the transaction ID
 * @param ctx - The context
 * @returns The transaction ID
 */
export function getTxID(ctx: Context): string {
    return ctx.stub.getTxID();
}

/**
 * Get all the records by the key range
 * @param ctx - The context
 * @param startKey - The start key
 * @param endKey - The end key
 * @returns The records
 */
export async function getAllRecordsByKeyRange<T>(ctx: Context, startKey: string, endKey: string): Promise<T[]> {
    // Find all key position is startKey <= key < endKey
    const iterator = await ctx.stub.getStateByRange(startKey, endKey);
    const records: T[] = [];
    try {
        let result = await iterator.next();
        while (!result.done) {
            const strValue = Buffer.from(result.value.value.toString()).toString('utf8'); // "{\"Name\":\"Alice\",\"Age\":30}"
            let record: T;
            try {
                record = JSON.parse(strValue) as T; // { Name: 'Alice', Age: 30 }
            } catch (err) {
                console.log(err);
                record = strValue as unknown as T;
            }
            records.push(record);
            result = await iterator.next();
        }
        return records;
    } finally {
        await iterator.close();
    }
}