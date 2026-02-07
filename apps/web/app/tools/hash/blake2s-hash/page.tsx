"use client";

import { blake2s } from "@noble/hashes/blake2s";
import { NobleHashTool } from "@/components/tools/hash/noble-hash-tool";

export default function BLAKE2sHashPage() {
  return (
    <NobleHashTool
      title="BLAKE2s Hash"
      description="Generate BLAKE2s hash (up to 32 bytes) from text or file"
      hashFn={(data) => blake2s(data)}
    />
  );
}
