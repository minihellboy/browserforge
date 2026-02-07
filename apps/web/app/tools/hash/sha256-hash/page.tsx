"use client";

import { WebCryptoHashTool } from "@/components/tools/hash/web-crypto-hash-tool";

export default function SHA256HashPage() {
  return (
    <WebCryptoHashTool
      title="SHA-256 Hash"
      description="Generate SHA-256 hash from text or file using Web Crypto API"
      algorithm="SHA-256"
    />
  );
}
