"use client";

import { WebCryptoHashTool } from "@/components/tools/hash/web-crypto-hash-tool";

export default function SHA512HashPage() {
  return (
    <WebCryptoHashTool
      title="SHA-512 Hash"
      description="Generate SHA-512 hash from text or file using Web Crypto API"
      algorithm="SHA-512"
    />
  );
}
