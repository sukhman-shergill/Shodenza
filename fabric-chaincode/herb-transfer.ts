/*
 * SPDX-License-Identifier: Apache-2.0
 *
 * This is a conceptual Hyperledger Fabric Chaincode (Smart Contract) for Shodenza.
 * It demonstrates how the public EVM Solidity contract (HerbChain.sol) translates
 * into a private, permissioned Enterprise Blockchain environment.
 *
 * Why Fabric?
 * - Privacy: Manufacturers can keep supply volumes hidden from competitors using Private Data Collections.
 * - No Gas Fees: Transactions are free, making it ideal for high-volume supply chains.
 * - Identity: Uses X.509 certificates instead of anonymous crypto wallets.
 */

import {
  Context,
  Contract,
  Info,
  Returns,
  Transaction,
} from "fabric-contract-api";
import stringify from "json-stringify-deterministic";
import sortKeysRecursive from "sort-keys-recursive";

@Info({
  title: "HerbChain",
  description: "Smart contract for tracing Ayurvedic herbs",
})
export class HerbChainContract extends Contract {
  @Transaction()
  public async InitLedger(ctx: Context): Promise<void> {
    console.log("Initializing Shodenza Ledger");
  }

  // Register a new batch (Genesis Event)
  @Transaction()
  public async RegisterBatch(
    ctx: Context,
    batchId: string,
    herbName: string,
    quantity: number,
    farmerId: string,
    locationLat: string,
    locationLng: string,
  ): Promise<void> {
    const exists = await this.BatchExists(ctx, batchId);
    if (exists) {
      throw new Error(`The batch ${batchId} already exists`);
    }

    // Get the identity of the submitter
    const clientID = ctx.clientIdentity.getID();

    const batch = {
      ID: batchId,
      HerbName: herbName,
      Quantity: quantity,
      FarmerID: farmerId,
      Status: "Harvested",
      Location: { lat: locationLat, lng: locationLng },
      Owner: clientID,
      History: [
        {
          Action: "Genesis",
          Timestamp: new Date().toISOString(),
          Actor: clientID,
        },
      ],
    };

    // Insert data in alphabetic order using 'json-stringify-deterministic' and 'sort-keys-recursive'
    await ctx.stub.putState(
      batchId,
      Buffer.from(stringify(sortKeysRecursive(batch))),
    );
  }

  // Transfer ownership of the batch (e.g., Farmer -> FPO -> Lab)
  @Transaction()
  public async TransferBatch(
    ctx: Context,
    batchId: string,
    newOwnerId: string,
    actionDescription: string,
  ): Promise<void> {
    const batchString = await this.ReadBatch(ctx, batchId);
    const batch = JSON.parse(batchString);

    const clientID = ctx.clientIdentity.getID();

    // Authorization check
    if (batch.Owner !== clientID) {
      throw new Error(
        `Client ${clientID} is not the owner of batch ${batchId}`,
      );
    }

    batch.Owner = newOwnerId;
    batch.Status = "InTransit";
    batch.History.push({
      Action: actionDescription,
      Timestamp: new Date().toISOString(),
      Actor: clientID,
      TransferredTo: newOwnerId,
    });

    await ctx.stub.putState(
      batchId,
      Buffer.from(stringify(sortKeysRecursive(batch))),
    );
  }

  // Add Lab Test Results
  @Transaction()
  public async AddLabResult(
    ctx: Context,
    batchId: string,
    qualityScore: number,
    grade: string,
    ipfsHash: string,
  ): Promise<void> {
    const batchString = await this.ReadBatch(ctx, batchId);
    const batch = JSON.parse(batchString);

    // In a real scenario, we would check if the clientID has the 'Lab' role via Attribute-Based Access Control (ABAC)

    batch.Status = "Certified";
    batch.LabResult = {
      Score: qualityScore,
      Grade: grade,
      CertificateHash: ipfsHash,
      Timestamp: new Date().toISOString(),
    };

    batch.History.push({
      Action: "LabCertified",
      Timestamp: new Date().toISOString(),
      Actor: ctx.clientIdentity.getID(),
    });

    await ctx.stub.putState(
      batchId,
      Buffer.from(stringify(sortKeysRecursive(batch))),
    );
  }

  // Read batch details
  @Transaction(false)
  @Returns("string")
  public async ReadBatch(ctx: Context, batchId: string): Promise<string> {
    const batchJSON = await ctx.stub.getState(batchId);
    if (!batchJSON || batchJSON.length === 0) {
      throw new Error(`The batch ${batchId} does not exist`);
    }
    return batchJSON.toString();
  }

  // Check if batch exists
  @Transaction(false)
  @Returns("boolean")
  public async BatchExists(ctx: Context, batchId: string): Promise<boolean> {
    const batchJSON = await ctx.stub.getState(batchId);
    return batchJSON && batchJSON.length > 0;
  }
}
