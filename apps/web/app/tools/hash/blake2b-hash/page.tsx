"use client";

import { blake2b } from "@noble/hashes/blake2b";
import { NobleHashTool } from "@/components/tools/hash/noble-hash-tool";

export default function BLAKE2bHashPage() {
  return (
    <NobleHashTool
      title="BLAKE2b Hash"
      description="Generate BLAKE2b hash (up to 64 bytes) from text or file"
      hashFn={(data) => blake2b(data)}
    />
  );
}
