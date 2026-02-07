"use client";

import { ripemd160 } from "@noble/hashes/ripemd160";
import { NobleHashTool } from "@/components/tools/hash/noble-hash-tool";

export default function RIPEMD160HashPage() {
  return (
    <NobleHashTool
      title="RIPEMD-160 Hash"
      description="Generate RIPEMD-160 hash from text or file"
      hashFn={ripemd160}
    />
  );
}
