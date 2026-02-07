"use client";

import { WebCryptoHashTool } from "@/components/tools/hash/web-crypto-hash-tool";

export default function SHA384HashPage() {
  return (
    <WebCryptoHashTool
      title="SHA-384 Hash"
      description="Generate SHA-384 hash from text or file using Web Crypto API"
      algorithm="SHA-384"
    />
  );
}
