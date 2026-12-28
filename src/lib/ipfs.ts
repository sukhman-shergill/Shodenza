import { toast } from "sonner";

/**
 * IPFS Integration using Pinata
 * This allows us to store harvest photos and lab certificates on a decentralized network.
 */

const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT;

export async function uploadFileToIPFS(file: File): Promise<string | null> {
  if (!PINATA_JWT) {
    console.warn("Pinata JWT not found. Simulating IPFS upload.");
    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return `ipfs://QmSimulatedHash${Date.now()}`;
  }

  try {
    const formData = new FormData();
    formData.append("file", file);

    const metadata = JSON.stringify({
      name: `${file.name}_${Date.now()}`,
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({
      cidVersion: 1,
    });
    formData.append("pinataOptions", options);

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Failed to upload to IPFS: ${res.statusText}`);
    }

    const data = await res.json();
    return `ipfs://${data.IpfsHash}`;
  } catch (error) {
    console.error("IPFS Upload Error:", error);
    toast.error("Failed to upload file to decentralized storage.");
    return null;
  }
}

export async function uploadJSONToIPFS(
  jsonData: Record<string, any>,
): Promise<string | null> {
  if (!PINATA_JWT) {
    console.warn("Pinata JWT not found. Simulating IPFS JSON upload.");
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return `ipfs://QmSimulatedJSONHash${Date.now()}`;
  }

  try {
    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: JSON.stringify({
        pinataContent: jsonData,
        pinataMetadata: {
          name: `Shodenza_Metadata_${Date.now()}.json`,
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Failed to upload JSON to IPFS: ${res.statusText}`);
    }

    const data = await res.json();
    return `ipfs://${data.IpfsHash}`;
  } catch (error) {
    console.error("IPFS JSON Upload Error:", error);
    return null;
  }
}

export function getIPFSGatewayUrl(ipfsUri: string): string {
  if (!ipfsUri.startsWith("ipfs://")) return ipfsUri;
  const hash = ipfsUri.replace("ipfs://", "");
  // Using a public gateway. In production, use a dedicated Pinata gateway.
  return `https://gateway.pinata.cloud/ipfs/${hash}`;
}
