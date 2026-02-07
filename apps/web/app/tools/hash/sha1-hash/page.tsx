"use client";

import { WebCryptoHashTool } from "@/components/tools/hash/web-crypto-hash-tool";

export default function SHA1HashPage() {
  return (
    <WebCryptoHashTool
      title="SHA-1 Hash"
      description="Generate SHA-1 hash from text or file (legacy, not recommended for security)"
      algorithm="SHA-1"
    />
  );
}
