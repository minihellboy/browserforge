import { ToolCategory, type ToolDefinition } from "./types";
import { lazy } from "react";
import { plotTools } from "./plot-tools";
import { mathTools } from "./math-tools";
import { statsTools } from "./stats-tools";

// PDF Tool Components
const PdfRemovePassword = lazy(() => import("@/components/tools/pdf/pdf-remove-password"));
const PdfLookScanned = lazy(() => import("@/components/tools/pdf/pdf-look-scanned"));
const PdfMerge = lazy(() => import("@/components/tools/pdf/pdf-merge"));
const PdfSplit = lazy(() => import("@/components/tools/pdf/pdf-split"));
const PdfCompress = lazy(() => import("@/components/tools/pdf/pdf-compress"));
const PdfToImages = lazy(() => import("@/components/tools/pdf/pdf-to-images"));

// Image Tool Components
const FaviconGenerator = lazy(() => import("@/components/tools/image/favicon-generator"));
const PngOptimizer = lazy(() => import("@/components/tools/image/png-optimizer"));
const SvgOptimizer = lazy(() => import("@/components/tools/image/svg-optimizer"));
const ExifViewer = lazy(() => import("@/components/tools/image/exif-viewer"));
const QrCodeGenerator = lazy(() => import("@/components/tools/image/qr-code-generator"));
const QrCodeReader = lazy(() => import("@/components/tools/image/qr-code-reader"));
const BarcodeGenerator = lazy(() => import("@/components/tools/image/barcode-generator"));
const ImageOptimizer = lazy(() => import("@/components/tools/image/image-optimizer"));
const PlaceholderGenerator = lazy(() => import("@/components/tools/image/placeholder-generator"));
const ImageFormatConverter = lazy(() => import("@/components/tools/image/image-format-converter"));
const ImageResizer = lazy(() => import("@/components/tools/image/image-resizer"));
const ColorPickerImage = lazy(() => import("@/components/tools/image/color-picker-image"));

// New Network Tool Components
const SubnetCalculator = lazy(() => import("@/components/tools/network/subnet-calculator"));
const CurlToCode = lazy(() => import("@/components/tools/network/curl-to-code"));
const CspEvaluator = lazy(() => import("@/components/tools/network/csp-evaluator"));

// Network Tool Components
const CidrParser = lazy(() => import("@/components/tools/network/cidr-parser"));
const CidrMerge = lazy(() => import("@/components/tools/network/cidr-merge"));
const IpNormalize = lazy(() => import("@/components/tools/network/ip-normalize"));
const IpRangeCidr = lazy(() => import("@/components/tools/network/ip-range-cidr"));
const DnsLookup = lazy(() => import("@/components/tools/network/dns-lookup"));
const MyIp = lazy(() => import("@/components/tools/network/my-ip"));
const IpInfo = lazy(() => import("@/components/tools/network/ip-info"));
const ReverseIp = lazy(() => import("@/components/tools/network/reverse-ip"));
const Ipv6Mac = lazy(() => import("@/components/tools/network/ipv6-mac"));
const MacIpv6 = lazy(() => import("@/components/tools/network/mac-ipv6"));
const NetworkTime = lazy(() => import("@/components/tools/network/network-time"));
const PortLookup = lazy(() => import("@/components/tools/network/port-lookup"));
const HttpStatus = lazy(() => import("@/components/tools/network/http-status"));
const MimeType = lazy(() => import("@/components/tools/network/mime-type"));
const Punycode = lazy(() => import("@/components/tools/network/punycode"));
const UrlEncode = lazy(() => import("@/components/tools/network/url-encode"));
const UrlParser = lazy(() => import("@/components/tools/network/url-parser"));
const BasicAuthGen = lazy(() => import("@/components/tools/network/basic-auth-gen"));
const BasicAuthDecode = lazy(() => import("@/components/tools/network/basic-auth-decode"));
const JwtSign = lazy(() => import("@/components/tools/network/jwt-sign"));
const JwtDecode = lazy(() => import("@/components/tools/network/jwt-decode"));
const MacLookup = lazy(() => import("@/components/tools/network/mac-lookup"));
const HttpHeader = lazy(() => import("@/components/tools/network/http-header"));
const SslDecoder = lazy(() => import("@/components/tools/network/ssl-decoder"));

// New Data Tool Components
const JsonToCsv = lazy(() => import("@/components/tools/data/json-to-csv"));
const SqlToJson = lazy(() => import("@/components/tools/data/sql-to-json"));
const ProtobufJson = lazy(() => import("@/components/tools/data/protobuf-json"));
const TomlFormatter = lazy(() => import("@/components/tools/data/toml-formatter"));

// Data Converter Components
const MdHtml = lazy(() => import("@/components/tools/data/md-html"));
const JsonYaml = lazy(() => import("@/components/tools/data/json-yaml"));
const JsonToml = lazy(() => import("@/components/tools/data/json-toml"));
const YamlToml = lazy(() => import("@/components/tools/data/yaml-toml"));
const XmlJson = lazy(() => import("@/components/tools/data/xml-json"));
const CsvJson = lazy(() => import("@/components/tools/data/csv-json"));
const JsonFormat = lazy(() => import("@/components/tools/data/json-format"));
const Base64Tool = lazy(() => import("@/components/tools/data/base64"));
const DataUri = lazy(() => import("@/components/tools/data/data-uri"));
const JsonSchema = lazy(() => import("@/components/tools/data/json-schema"));
const JsonPath = lazy(() => import("@/components/tools/data/json-path"));

// New Text Tool Components
const CssGradient = lazy(() => import("@/components/tools/text/css-gradient"));
const ColorPalette = lazy(() => import("@/components/tools/text/color-palette"));
const MarkdownTable = lazy(() => import("@/components/tools/text/markdown-table"));
const StringEscape = lazy(() => import("@/components/tools/text/string-escape"));

// Text & Code Tool Components
const TextDiff = lazy(() => import("@/components/tools/text/text-diff"));
const CaseConvert = lazy(() => import("@/components/tools/text/case-convert"));
const TextStats = lazy(() => import("@/components/tools/text/text-stats"));
const LoremIpsum = lazy(() => import("@/components/tools/text/lorem-ipsum"));
const AsciiArt = lazy(() => import("@/components/tools/text/ascii-art"));
const SlugGen = lazy(() => import("@/components/tools/text/slug-gen"));
const NumberBase = lazy(() => import("@/components/tools/text/number-base"));
const Roman = lazy(() => import("@/components/tools/text/roman"));
const UnicodeEscape = lazy(() => import("@/components/tools/text/unicode-escape"));
const HtmlEntities = lazy(() => import("@/components/tools/text/html-entities"));
const Morse = lazy(() => import("@/components/tools/text/morse"));
const RotCipher = lazy(() => import("@/components/tools/text/rot-cipher"));
const CronParse = lazy(() => import("@/components/tools/text/cron-parse"));
const CronGen = lazy(() => import("@/components/tools/text/cron-gen"));
const UnixTimestamp = lazy(() => import("@/components/tools/text/unix-timestamp"));
const ColorConvert = lazy(() => import("@/components/tools/text/color-convert"));
const ColorNames = lazy(() => import("@/components/tools/text/color-names"));
const Chmod = lazy(() => import("@/components/tools/text/chmod"));
const RegexTester = lazy(() => import("@/components/tools/text/regex-tester"));
const DiffPatch = lazy(() => import("@/components/tools/text/diff-patch"));

// New Developer Tool Components
const JsonToTs = lazy(() => import("@/components/tools/dev/json-to-ts"));
const CrontabValidator = lazy(() => import("@/components/tools/dev/crontab-validator"));
const SideBySideDiff = lazy(() => import("@/components/tools/dev/side-by-side-diff"));
const SqlFormatterTool = lazy(() => import("@/components/tools/dev/sql-formatter-tool"));

// New Hash Tool Components
const HashCompare = lazy(() => import("@/components/tools/hash/hash-compare"));
const BatchHash = lazy(() => import("@/components/tools/hash/batch-hash"));

// New Image Expansion Tool Components
const ImageWatermark = lazy(() => import("@/components/tools/image/image-watermark"));
const ImageStripMetadata = lazy(() => import("@/components/tools/image/image-strip-metadata"));
const ColorBlindnessSim = lazy(() => import("@/components/tools/image/color-blindness-sim"));

// New AI Tool Components
const AiNer = lazy(() => import("@/components/tools/ai/ai-ner"));
const AiQA = lazy(() => import("@/components/tools/ai/ai-qa"));
const AiTextGen = lazy(() => import("@/components/tools/ai/ai-text-gen"));
const AiFillMask = lazy(() => import("@/components/tools/ai/ai-fill-mask"));
const AiTokenizer = lazy(() => import("@/components/tools/ai/ai-tokenizer"));
const AiStyleTransfer = lazy(() => import("@/components/tools/ai/ai-style-transfer"));
const AiImageSimilarity = lazy(() => import("@/components/tools/ai/ai-image-similarity"));
const AiKmeans = lazy(() => import("@/components/tools/ai/ai-kmeans"));
const AiPca = lazy(() => import("@/components/tools/ai/ai-pca"));
const AiAnomaly = lazy(() => import("@/components/tools/ai/ai-anomaly"));
const AiNormalizer = lazy(() => import("@/components/tools/ai/ai-normalizer"));
const AiSemanticSearch = lazy(() => import("@/components/tools/ai/ai-semantic-search"));
const AiPoseEstimation = lazy(() => import("@/components/tools/ai/ai-pose-estimation"));

// Developer Tool Components
const Gitignore = lazy(() => import("@/components/tools/dev/gitignore"));
const DeviceInfo = lazy(() => import("@/components/tools/dev/device-info"));
const CreditCardValidate = lazy(() => import("@/components/tools/dev/credit-card-validate"));
const Totp = lazy(() => import("@/components/tools/dev/totp"));
const Tldr = lazy(() => import("@/components/tools/dev/tldr"));
const UserAgent = lazy(() => import("@/components/tools/dev/user-agent"));
const JwtDebug = lazy(() => import("@/components/tools/dev/jwt-debug"));
const WebhookTest = lazy(() => import("@/components/tools/dev/webhook-test"));

// AI Tool Components
const AiBackgroundRemover = lazy(() => import("@/components/tools/ai/ai-background-remover"));
const AiSpeechToText = lazy(() => import("@/components/tools/ai/ai-speech-to-text"));
const AiTts = lazy(() => import("@/components/tools/ai/ai-tts"));
const AiOcr = lazy(() => import("@/components/tools/ai/ai-ocr"));
const AiImageCaptioning = lazy(() => import("@/components/tools/ai/ai-image-captioning"));
const AiObjectDetection = lazy(() => import("@/components/tools/ai/ai-object-detection"));
const AiImageSegmentation = lazy(() => import("@/components/tools/ai/ai-image-segmentation"));
const AiDepthEstimation = lazy(() => import("@/components/tools/ai/ai-depth-estimation"));
const AiImageUpscaler = lazy(() => import("@/components/tools/ai/ai-image-upscaler"));
const AiTextSummarizer = lazy(() => import("@/components/tools/ai/ai-text-summarizer"));
const AiTranslator = lazy(() => import("@/components/tools/ai/ai-translator"));
const AiSentimentAnalyzer = lazy(() => import("@/components/tools/ai/ai-sentiment-analyzer"));
const AiZeroShotClassifier = lazy(() => import("@/components/tools/ai/ai-zero-shot-classifier"));
const AiTextEmbeddings = lazy(() => import("@/components/tools/ai/ai-text-embeddings"));
const AiFaceDetection = lazy(() => import("@/components/tools/ai/ai-face-detection"));

export const allTools: ToolDefinition[] = [
  // === Hash & Crypto Tools ===
  { id: "sha256-hash", name: "SHA-256 Hash", description: "Generate SHA-256 hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["sha256", "hash", "checksum", "digest"] },
  { id: "sha384-hash", name: "SHA-384 Hash", description: "Generate SHA-384 hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["sha384", "hash", "checksum"] },
  { id: "sha512-hash", name: "SHA-512 Hash", description: "Generate SHA-512 hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["sha512", "hash", "checksum"] },
  { id: "sha1-hash", name: "SHA-1 Hash", description: "Generate SHA-1 hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["sha1", "hash", "checksum"] },
  { id: "md5-hash", name: "MD5 Hash", description: "Generate MD5 hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["md5", "hash", "checksum"] },
  { id: "ripemd160-hash", name: "RIPEMD-160 Hash", description: "Generate RIPEMD-160 hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["ripemd", "hash"] },
  { id: "keccak-hash", name: "Keccak Hash", description: "Generate Keccak hash (SHA-3 family)", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["keccak", "hash", "ethereum", "sha3"] },
  { id: "blake2b-hash", name: "BLAKE2b Hash", description: "Generate BLAKE2b hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["blake2b", "hash"] },
  { id: "blake2s-hash", name: "BLAKE2s Hash", description: "Generate BLAKE2s hash from text or files", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["blake2s", "hash"] },
  { id: "xxhash32", name: "xxHash XXH32", description: "Generate xxHash XXH32 (fast, non-cryptographic) hash", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["xxhash", "hash", "fast"] },
  { id: "xxhash64", name: "xxHash XXH64", description: "Generate xxHash XXH64 (fast, non-cryptographic) hash", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["xxhash", "hash", "fast"] },
  { id: "crc-checksum", name: "CRC Checksum Calculator", description: "Calculate CRC-32, CRC-32C, or CRC-16 checksums", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["crc", "checksum", "crc32"] },
  { id: "bcrypt-generator", name: "Bcrypt Password Generator", description: "Generate bcrypt password hashes with configurable rounds", category: ToolCategory.HASH, icon: "Lock", tags: ["bcrypt", "password", "hash"] },
  { id: "bcrypt-verifier", name: "Bcrypt Password Verifier", description: "Verify a password against a bcrypt hash", category: ToolCategory.HASH, icon: "Unlock", tags: ["bcrypt", "password", "verify"] },
  { id: "hmac-generator", name: "HMAC Generator", description: "Generate HMAC (Hash-based Message Authentication Code)", category: ToolCategory.HASH, icon: "KeyRound", tags: ["hmac", "mac", "signature"] },
  { id: "sri-hash", name: "SRI Hash Generator", description: "Generate Subresource Integrity hashes for scripts and stylesheets", category: ToolCategory.HASH, icon: "ShieldCheck", tags: ["sri", "integrity", "security"] },
  { id: "aes-encrypt", name: "AES Encryptor", description: "Encrypt text with AES (GCM/CBC/CTR) and PBKDF2 key derivation", category: ToolCategory.HASH, icon: "Lock", tags: ["aes", "encrypt", "cipher"] },
  { id: "aes-decrypt", name: "AES Decryptor", description: "Decrypt AES-encrypted data", category: ToolCategory.HASH, icon: "Unlock", tags: ["aes", "decrypt", "cipher"] },
  { id: "ssh-keygen", name: "SSH Key Generator", description: "Generate RSA or Ed25519 key pairs", category: ToolCategory.HASH, icon: "Key", tags: ["ssh", "key", "keygen", "rsa", "ed25519"] },
  { id: "password-generator", name: "Random Password Generator", description: "Generate secure random passwords, passphrases, PINs, and block codes", category: ToolCategory.HASH, icon: "KeyRound", tags: ["password", "random", "secure", "passphrase"] },
  { id: "hash-compare", name: "Hash Compare", description: "Compare a file's hash against an expected value", category: ToolCategory.HASH, icon: "CheckCheck", tags: ["hash", "compare", "verify", "integrity"], component: HashCompare },
  { id: "batch-hash", name: "Batch Hash Generator", description: "Compute hashes for multiple files at once", category: ToolCategory.HASH, icon: "Files", tags: ["hash", "batch", "multiple", "files"], component: BatchHash },

  // === Network & Web Tools ===
  { id: "cidr-parser", name: "CIDR Parser", description: "Parse and analyze CIDR notation", category: ToolCategory.NETWORK, icon: "Network", tags: ["cidr", "ip", "subnet"], component: CidrParser },
  { id: "cidr-merge", name: "CIDRs Merger", description: "Merge and exclude CIDRs", category: ToolCategory.NETWORK, icon: "Merge", tags: ["cidr", "merge", "ip"], component: CidrMerge },
  { id: "ip-normalize", name: "IP/CIDR Normalizer", description: "Normalize IP addresses and CIDRs", category: ToolCategory.NETWORK, icon: "Network", tags: ["ip", "cidr", "normalize"], component: IpNormalize },
  { id: "ip-range-cidr", name: "IP Range to CIDR", description: "Convert IP ranges to CIDR notation", category: ToolCategory.NETWORK, icon: "ArrowLeftRight", tags: ["ip", "range", "cidr"], component: IpRangeCidr },
  { id: "dns-lookup", name: "DNS Lookup", description: "Lookup DNS records", category: ToolCategory.NETWORK, icon: "Search", tags: ["dns", "lookup", "domain"], component: DnsLookup },
  { id: "my-ip", name: "My IP Address", description: "Show your public IP address", category: ToolCategory.NETWORK, icon: "MapPin", tags: ["ip", "address", "public"], component: MyIp },
  { id: "ip-info", name: "IP Info Lookup", description: "Get information about an IP address", category: ToolCategory.NETWORK, icon: "Info", tags: ["ip", "info", "geolocation"], component: IpInfo },
  { id: "reverse-ip", name: "Reverse IP Lookup", description: "Find domains on an IP", category: ToolCategory.NETWORK, icon: "RotateCcw", tags: ["ip", "reverse", "domain"], component: ReverseIp },
  { id: "ipv6-mac", name: "IPv6 to MAC", description: "Convert IPv6 to MAC address", category: ToolCategory.NETWORK, icon: "ArrowLeftRight", tags: ["ipv6", "mac", "convert"], component: Ipv6Mac },
  { id: "mac-ipv6", name: "MAC to IPv6", description: "Convert MAC to IPv6 link-local", category: ToolCategory.NETWORK, icon: "ArrowLeftRight", tags: ["mac", "ipv6", "link-local"], component: MacIpv6 },
  { id: "network-time", name: "Network Time", description: "Current accurate network time", category: ToolCategory.NETWORK, icon: "Clock", tags: ["ntp", "time", "clock"], component: NetworkTime },
  { id: "port-lookup", name: "Port Number Lookup", description: "Look up well-known port numbers", category: ToolCategory.NETWORK, icon: "Hash", tags: ["port", "service", "lookup"], component: PortLookup },
  { id: "http-status", name: "HTTP Status Codes", description: "HTTP status code reference", category: ToolCategory.NETWORK, icon: "FileCode", tags: ["http", "status", "code"], component: HttpStatus },
  { id: "mime-type", name: "MIME Type Lookup", description: "Look up MIME types", category: ToolCategory.NETWORK, icon: "File", tags: ["mime", "content-type", "lookup"], component: MimeType },
  { id: "punycode", name: "Punycode Converter", description: "Convert Unicode to Punycode and back", category: ToolCategory.NETWORK, icon: "Languages", tags: ["punycode", "unicode", "idn"], component: Punycode },
  { id: "url-encode", name: "URL Encoder/Decoder", description: "Encode and decode URL components", category: ToolCategory.NETWORK, icon: "Link", tags: ["url", "encode", "decode", "percent"], component: UrlEncode },
  { id: "url-parser", name: "URL Parser", description: "Parse and build URLs", category: ToolCategory.NETWORK, icon: "Link2", tags: ["url", "parse", "query"], component: UrlParser },
  { id: "basic-auth-gen", name: "Basic Auth Generator", description: "Generate Basic Authentication headers", category: ToolCategory.NETWORK, icon: "Lock", tags: ["basic", "auth", "header"], component: BasicAuthGen },
  { id: "basic-auth-decode", name: "Basic Auth Decoder", description: "Decode Basic Authentication headers", category: ToolCategory.NETWORK, icon: "Unlock", tags: ["basic", "auth", "decode"], component: BasicAuthDecode },
  { id: "jwt-sign", name: "JWT Signer", description: "Create and sign JWTs", category: ToolCategory.NETWORK, icon: "PenTool", tags: ["jwt", "sign", "token"], component: JwtSign },
  { id: "jwt-decode", name: "JWT Decoder", description: "Decode and verify JWTs", category: ToolCategory.NETWORK, icon: "Eye", tags: ["jwt", "decode", "verify"], component: JwtDecode },
  { id: "mac-lookup", name: "MAC Address Lookup", description: "Look up MAC address vendor", category: ToolCategory.NETWORK, icon: "Search", tags: ["mac", "vendor", "oui"], component: MacLookup },
  { id: "http-header", name: "HTTP Header Parser", description: "Parse and analyze HTTP headers", category: ToolCategory.NETWORK, icon: "FileCode", tags: ["http", "header", "parse"], component: HttpHeader },
  { id: "ssl-decoder", name: "SSL Certificate Decoder", description: "Decode SSL/TLS certificates", category: ToolCategory.NETWORK, icon: "ShieldCheck", tags: ["ssl", "tls", "certificate"], component: SslDecoder },
  { id: "subnet-calculator", name: "Subnet Calculator", description: "Calculate subnet details from CIDR notation", category: ToolCategory.NETWORK, icon: "Network", tags: ["subnet", "cidr", "ip", "mask", "network"], component: SubnetCalculator },
  { id: "curl-to-code", name: "cURL to Code", description: "Convert cURL commands to JavaScript or Python", category: ToolCategory.NETWORK, icon: "Terminal", tags: ["curl", "fetch", "requests", "convert", "code"], component: CurlToCode },
  { id: "csp-evaluator", name: "CSP Evaluator", description: "Evaluate Content Security Policy headers", category: ToolCategory.NETWORK, icon: "Shield", tags: ["csp", "security", "header", "policy", "xss"], component: CspEvaluator },

  // === UUID & ID Tools ===
  { id: "v1-generator", name: "UUID v1 Generator", description: "Generate time-based UUID v1 identifiers (RFC 4122)", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v1", "time-based", "generate"] },
  { id: "v3-generator", name: "UUID v3 Generator", description: "Generate MD5 name-based UUID v3 identifiers", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v3", "md5", "deterministic"] },
  { id: "v4-generator", name: "UUID v4 Generator", description: "Generate random UUID v4 identifiers", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v4", "random"] },
  { id: "v5-generator", name: "UUID v5 Generator", description: "Generate SHA-1 name-based UUID v5 identifiers", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v5", "sha1", "deterministic"] },
  { id: "v6-generator", name: "UUID v6 Generator", description: "Generate reordered time-based UUID v6 identifiers (sortable)", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v6", "sortable"] },
  { id: "v7-generator", name: "UUID v7 Generator", description: "Generate Unix timestamp sortable UUID v7 identifiers", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v7", "timestamp", "sortable"] },
  { id: "ulid-generator", name: "ULID Generator", description: "Generate Universally Unique Lexicographically Sortable Identifiers", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["ulid", "id", "sortable"] },
  { id: "nil-uuid", name: "Nil UUID", description: "The nil UUID (all zeros) as defined in RFC 4122", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "nil", "zero"] },
  { id: "max-uuid", name: "Max UUID", description: "The max UUID (all ones) as defined in RFC 9562", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "max"] },
  { id: "v4-bulk-generator", name: "UUID v4 Bulk Generator", description: "Generate multiple UUID v4 identifiers at once", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v4", "bulk", "batch"] },
  { id: "uuid-decoder", name: "UUID Decoder", description: "Decode a UUID to show version, variant, timestamp, and components", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "decode", "analyze", "parse"] },
  { id: "uuid-validator", name: "UUID Validator", description: "Validate UUIDs for RFC 4122 compliance", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "validate", "check"] },
  { id: "v1-v6-converter", name: "UUID v1 / v6 Converter", description: "Convert between UUID v1 (time-based) and UUID v6 (reordered time)", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "v1", "v6", "convert"] },
  { id: "uuid-format-converter", name: "UUID Format Converter", description: "Convert UUIDs between representations (UUID/Hex/Base64/Decimal/Binary)", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["uuid", "format", "base64", "hex", "binary"] },
  { id: "nanoid-generator", name: "NanoID Generator", description: "Generate compact, URL-friendly unique identifiers with configurable alphabet", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["nanoid", "id", "compact", "url-friendly"] },
  { id: "cuid2-generator", name: "CUID2 Generator", description: "Generate collision-resistant unique identifiers (CUID2)", category: ToolCategory.UUID, icon: "Fingerprint", tags: ["cuid", "id", "collision-resistant"] },

  // === PDF Tools ===
  { id: "pdf-unlock", name: "PDF Unlock", description: "Remove PDF owner password", category: ToolCategory.PDF, icon: "Unlock", tags: ["pdf", "unlock", "password"], component: PdfRemovePassword },
  { id: "pdf-scan", name: "Look Scanned", description: "Make PDF look scanned", category: ToolCategory.PDF, icon: "ScanLine", tags: ["pdf", "scan", "effect"], component: PdfLookScanned },
  { id: "pdf-merge", name: "PDF Merge", description: "Merge multiple PDF files", category: ToolCategory.PDF, icon: "Merge", tags: ["pdf", "merge", "combine"], component: PdfMerge },
  { id: "pdf-split", name: "PDF Split", description: "Split PDF into pages", category: ToolCategory.PDF, icon: "Scissors", tags: ["pdf", "split", "extract"], component: PdfSplit },
  { id: "pdf-compress", name: "PDF Compress", description: "Compress PDF file size", category: ToolCategory.PDF, icon: "Minimize", tags: ["pdf", "compress", "reduce"], component: PdfCompress },
  { id: "pdf-to-images", name: "PDF to Images", description: "Convert PDF pages to images", category: ToolCategory.PDF, icon: "Image", tags: ["pdf", "image", "convert"], component: PdfToImages },

  // === Image Tools ===
  { id: "favicon-gen", name: "Favicon Generator", description: "Generate favicon assets from an image", category: ToolCategory.IMAGE, icon: "Star", tags: ["favicon", "icon", "generate"], component: FaviconGenerator },
  { id: "png-optimize", name: "PNG Optimizer", description: "Optimize PNG files with Oxipng WASM", category: ToolCategory.IMAGE, icon: "Minimize", tags: ["png", "optimize", "compress"], component: PngOptimizer },
  { id: "svg-optimize", name: "SVG Optimizer", description: "Optimize SVG files with SVGO", category: ToolCategory.IMAGE, icon: "Minimize", tags: ["svg", "optimize", "minify"], component: SvgOptimizer },
  { id: "exif-viewer", name: "EXIF Viewer", description: "View image EXIF metadata", category: ToolCategory.IMAGE, icon: "Info", tags: ["exif", "metadata", "photo"], component: ExifViewer },
  { id: "qr-gen", name: "QR Code Generator", description: "Generate QR codes", category: ToolCategory.IMAGE, icon: "QrCode", tags: ["qr", "generate", "barcode"], component: QrCodeGenerator },
  { id: "qr-reader", name: "QR Code Reader", description: "Read QR codes from camera or file", category: ToolCategory.IMAGE, icon: "ScanLine", tags: ["qr", "read", "scan"], metadata: { requiresCamera: true }, component: QrCodeReader },
  { id: "barcode-gen", name: "Barcode Generator", description: "Generate barcodes", category: ToolCategory.IMAGE, icon: "BarChart3", tags: ["barcode", "generate"], component: BarcodeGenerator },
  { id: "image-optimize", name: "Image Optimizer", description: "Optimize images (Squoosh-like)", category: ToolCategory.IMAGE, icon: "Minimize", tags: ["image", "optimize", "compress"], component: ImageOptimizer },
  { id: "placeholder-gen", name: "Placeholder Image", description: "Generate placeholder images", category: ToolCategory.IMAGE, icon: "ImagePlus", tags: ["placeholder", "image", "dummy"], component: PlaceholderGenerator },
  { id: "image-format", name: "Image Format Converter", description: "Convert between image formats", category: ToolCategory.IMAGE, icon: "ArrowLeftRight", tags: ["image", "convert", "format", "webp", "avif"], component: ImageFormatConverter },
  { id: "image-resize", name: "Image Resizer", description: "Resize and crop images", category: ToolCategory.IMAGE, icon: "Maximize", tags: ["image", "resize", "crop"], component: ImageResizer },
  { id: "color-picker-image", name: "Color Picker", description: "Pick colors from an image", category: ToolCategory.IMAGE, icon: "Pipette", tags: ["color", "pick", "eyedropper"], component: ColorPickerImage },
  { id: "image-watermark", name: "Image Watermark", description: "Add text watermarks to images", category: ToolCategory.IMAGE, icon: "Stamp", tags: ["image", "watermark", "text", "overlay"], component: ImageWatermark },
  { id: "image-strip-metadata", name: "Metadata Stripper", description: "Remove EXIF metadata from images", category: ToolCategory.IMAGE, icon: "ShieldOff", tags: ["image", "metadata", "exif", "strip", "privacy"], component: ImageStripMetadata },
  { id: "color-blindness-sim", name: "Color Blindness Simulator", description: "Simulate color vision deficiency", category: ToolCategory.IMAGE, icon: "Eye", tags: ["color", "blindness", "accessibility", "vision"], component: ColorBlindnessSim },

  // === Data Format Converters ===
  { id: "md-html", name: "Markdown to HTML", description: "Convert Markdown to HTML and back", category: ToolCategory.DATA, icon: "FileCode", tags: ["markdown", "html", "convert"], component: MdHtml },
  { id: "json-yaml", name: "JSON to YAML", description: "Convert between JSON and YAML", category: ToolCategory.DATA, icon: "ArrowLeftRight", tags: ["json", "yaml", "convert"], component: JsonYaml },
  { id: "json-toml", name: "JSON to TOML", description: "Convert between JSON and TOML", category: ToolCategory.DATA, icon: "ArrowLeftRight", tags: ["json", "toml", "convert"], component: JsonToml },
  { id: "yaml-toml", name: "YAML to TOML", description: "Convert between YAML and TOML", category: ToolCategory.DATA, icon: "ArrowLeftRight", tags: ["yaml", "toml", "convert"], component: YamlToml },
  { id: "xml-json", name: "XML to JSON", description: "Convert between XML and JSON", category: ToolCategory.DATA, icon: "ArrowLeftRight", tags: ["xml", "json", "convert"], component: XmlJson },
  { id: "csv-json", name: "CSV to JSON", description: "Convert between CSV and JSON", category: ToolCategory.DATA, icon: "ArrowLeftRight", tags: ["csv", "json", "convert", "table"], component: CsvJson },
  { id: "json-format", name: "JSON Formatter", description: "Format and beautify JSON", category: ToolCategory.DATA, icon: "Braces", tags: ["json", "format", "beautify", "minify"], component: JsonFormat },
  { id: "base64", name: "Base64 Encode/Decode", description: "Encode and decode Base64", category: ToolCategory.DATA, icon: "Binary", tags: ["base64", "encode", "decode"], component: Base64Tool },
  { id: "data-uri", name: "File to Data URI", description: "Convert files to Data URIs and back", category: ToolCategory.DATA, icon: "FileCode", tags: ["data-uri", "file", "base64"], component: DataUri },
  { id: "json-schema", name: "JSON Schema Generator", description: "Generate JSON Schema from data", category: ToolCategory.DATA, icon: "FileJson", tags: ["json", "schema", "generate"], component: JsonSchema },
  { id: "json-path", name: "JSON Path Evaluator", description: "Evaluate JSONPath expressions", category: ToolCategory.DATA, icon: "Route", tags: ["json", "path", "query"], component: JsonPath },
  { id: "json-to-csv", name: "JSON to CSV", description: "Convert JSON arrays to CSV with flattening", category: ToolCategory.DATA, icon: "Table", tags: ["json", "csv", "convert", "flatten"], component: JsonToCsv },
  { id: "sql-to-json", name: "SQL to JSON Schema", description: "Generate JSON Schema from SQL CREATE TABLE", category: ToolCategory.DATA, icon: "Database", tags: ["sql", "json", "schema", "table"], component: SqlToJson },
  { id: "protobuf-json", name: "Protobuf to JSON", description: "Parse Protocol Buffer definitions to JSON", category: ToolCategory.DATA, icon: "Code2", tags: ["protobuf", "proto", "json", "convert"], component: ProtobufJson },
  { id: "toml-formatter", name: "TOML Formatter", description: "Format and validate TOML files", category: ToolCategory.DATA, icon: "FileCode", tags: ["toml", "format", "config", "validate"], component: TomlFormatter },

  // === Text & Code Tools ===
  { id: "text-diff", name: "Text Diff", description: "Compare text with diff view", category: ToolCategory.TEXT, icon: "GitCompare", tags: ["diff", "compare", "text"], component: TextDiff },
  { id: "case-convert", name: "Case Converter", description: "Convert text between cases", category: ToolCategory.TEXT, icon: "CaseSensitive", tags: ["case", "camel", "snake", "pascal"], component: CaseConvert },
  { id: "text-stats", name: "Text Statistics", description: "Count words, characters, and more", category: ToolCategory.TEXT, icon: "BarChart", tags: ["count", "words", "characters", "statistics"], component: TextStats },
  { id: "lorem-ipsum", name: "Lorem Ipsum", description: "Generate placeholder text", category: ToolCategory.TEXT, icon: "AlignLeft", tags: ["lorem", "ipsum", "placeholder", "text"], component: LoremIpsum },
  { id: "ascii-art", name: "ASCII Art Generator", description: "Convert text to ASCII art", category: ToolCategory.TEXT, icon: "Type", tags: ["ascii", "art", "figlet"], component: AsciiArt },
  { id: "slug-gen", name: "Slug Generator", description: "Generate URL-friendly slugs", category: ToolCategory.TEXT, icon: "Link", tags: ["slug", "url", "seo"], component: SlugGen },
  { id: "number-base", name: "Number Base Converter", description: "Convert between number bases", category: ToolCategory.TEXT, icon: "Binary", tags: ["binary", "hex", "octal", "decimal"], component: NumberBase },
  { id: "roman", name: "Roman Numeral Converter", description: "Convert to and from Roman numerals", category: ToolCategory.TEXT, icon: "Columns", tags: ["roman", "numeral", "convert"], component: Roman },
  { id: "unicode-escape", name: "Unicode Escape", description: "Escape and unescape Unicode", category: ToolCategory.TEXT, icon: "Languages", tags: ["unicode", "escape", "unescape"], component: UnicodeEscape },
  { id: "html-entities", name: "HTML Entities", description: "Encode and decode HTML entities", category: ToolCategory.TEXT, icon: "Code", tags: ["html", "entities", "encode", "decode"], component: HtmlEntities },
  { id: "morse", name: "Morse Code", description: "Convert text to Morse code with audio", category: ToolCategory.TEXT, icon: "Radio", tags: ["morse", "code", "audio"], component: Morse },
  { id: "rot-cipher", name: "ROT Cipher", description: "ROT13/ROT47 encrypt and decrypt", category: ToolCategory.TEXT, icon: "RotateCw", tags: ["rot13", "rot47", "cipher", "caesar"], component: RotCipher },
  { id: "cron-parse", name: "Cron Parser", description: "Parse and explain cron expressions", category: ToolCategory.TEXT, icon: "Clock", tags: ["cron", "schedule", "parse"], component: CronParse },
  { id: "cron-gen", name: "Cron Generator", description: "Build cron expressions visually", category: ToolCategory.TEXT, icon: "Clock", tags: ["cron", "schedule", "build"], component: CronGen },
  { id: "unix-timestamp", name: "Unix Timestamp", description: "Convert Unix timestamps", category: ToolCategory.TEXT, icon: "Clock", tags: ["unix", "timestamp", "epoch", "date"], component: UnixTimestamp },
  { id: "color-convert", name: "Color Converter", description: "Convert between color formats", category: ToolCategory.TEXT, icon: "Palette", tags: ["color", "hex", "rgb", "hsl"], component: ColorConvert },
  { id: "color-names", name: "HTML Color Names", description: "Browse HTML color names", category: ToolCategory.TEXT, icon: "Palette", tags: ["color", "html", "named"], component: ColorNames },
  { id: "chmod", name: "Chmod Calculator", description: "Calculate file permissions", category: ToolCategory.TEXT, icon: "Settings", tags: ["chmod", "permissions", "unix"], component: Chmod },
  { id: "regex-tester", name: "Regex Tester", description: "Test regular expressions", category: ToolCategory.TEXT, icon: "Regex", tags: ["regex", "regexp", "test", "match"], component: RegexTester },
  { id: "diff-patch", name: "Diff/Patch Generator", description: "Generate unified diffs and patches", category: ToolCategory.TEXT, icon: "GitCompare", tags: ["diff", "patch", "unified"], component: DiffPatch },
  { id: "css-gradient", name: "CSS Gradient Generator", description: "Create CSS gradients with live preview", category: ToolCategory.TEXT, icon: "Paintbrush", tags: ["css", "gradient", "color", "linear", "radial"], component: CssGradient },
  { id: "color-palette", name: "Color Palette Generator", description: "Generate harmonious color palettes", category: ToolCategory.TEXT, icon: "Palette", tags: ["color", "palette", "harmony", "complementary"], component: ColorPalette },
  { id: "markdown-table", name: "Markdown Table Generator", description: "Create markdown tables visually", category: ToolCategory.TEXT, icon: "Table2", tags: ["markdown", "table", "generate", "grid"], component: MarkdownTable },
  { id: "string-escape", name: "String Escape/Unescape", description: "Escape strings for JSON, JS, HTML, URL, SQL", category: ToolCategory.TEXT, icon: "Braces", tags: ["string", "escape", "unescape", "encode"], component: StringEscape },

  // === Developer Tools ===
  { id: "gitignore", name: ".gitignore Generator", description: "Generate .gitignore files", category: ToolCategory.DEV, icon: "GitBranch", tags: ["git", "gitignore", "ignore"], component: Gitignore },
  { id: "device-info", name: "Device Information", description: "View your device details", category: ToolCategory.DEV, icon: "Monitor", tags: ["device", "browser", "info"], component: DeviceInfo },
  { id: "credit-card-validate", name: "Credit Card Validator", description: "Validate credit card numbers (Luhn)", category: ToolCategory.DEV, icon: "CreditCard", tags: ["credit", "card", "luhn", "validate"], component: CreditCardValidate },
  { id: "totp", name: "Authenticator (TOTP)", description: "Generate TOTP/HOTP codes", category: ToolCategory.DEV, icon: "Shield", tags: ["totp", "hotp", "2fa", "authenticator"], component: Totp },
  { id: "tldr", name: "tldr Pages", description: "Browse tldr command pages", category: ToolCategory.DEV, icon: "BookOpen", tags: ["tldr", "man", "command", "help"], component: Tldr },
  { id: "user-agent", name: "User Agent Parser", description: "Parse user agent strings", category: ToolCategory.DEV, icon: "Globe", tags: ["user-agent", "browser", "parse"], component: UserAgent },
  { id: "jwt-debug", name: "JWT Debugger", description: "Debug and inspect JWTs", category: ToolCategory.DEV, icon: "Bug", tags: ["jwt", "debug", "inspect"], component: JwtDebug },
  { id: "webhook-test", name: "Webhook Tester", description: "Test webhooks locally", category: ToolCategory.DEV, icon: "Webhook", tags: ["webhook", "test", "http"], component: WebhookTest },
  { id: "json-to-ts", name: "JSON to TypeScript", description: "Generate TypeScript interfaces from JSON", category: ToolCategory.DEV, icon: "FileCode2", tags: ["json", "typescript", "interface", "type"], component: JsonToTs },
  { id: "crontab-validator", name: "Crontab Validator", description: "Validate crontab entries and show next runs", category: ToolCategory.DEV, icon: "Clock", tags: ["cron", "crontab", "validate", "schedule"], component: CrontabValidator },
  { id: "side-by-side-diff", name: "Side-by-Side Diff", description: "Compare text with side-by-side diff view", category: ToolCategory.DEV, icon: "GitCompareArrows", tags: ["diff", "compare", "side-by-side"], component: SideBySideDiff },
  { id: "sql-formatter", name: "SQL Formatter", description: "Format and beautify SQL queries", category: ToolCategory.DEV, icon: "Database", tags: ["sql", "format", "beautify", "query"], component: SqlFormatterTool },

  // === AI-Powered Tools ===
  { id: "bg-remover", name: "Background Remover", description: "Remove image backgrounds with AI", category: ToolCategory.AI, icon: "Eraser", tags: ["background", "remove", "ai"], isAI: true, modelSize: "~180MB", component: AiBackgroundRemover },
  { id: "speech-to-text", name: "Speech to Text", description: "Transcribe audio with Whisper AI", category: ToolCategory.AI, icon: "Mic", tags: ["speech", "transcribe", "whisper"], isAI: true, modelSize: "~75MB", metadata: { requiresMicrophone: true }, component: AiSpeechToText },
  { id: "text-to-speech", name: "Text to Speech", description: "Generate speech from text", category: ToolCategory.AI, icon: "Volume2", tags: ["tts", "speech", "voice"], isAI: true, modelSize: "~120MB", component: AiTts },
  { id: "ocr", name: "OCR / Text Extraction", description: "Extract text from images using Tesseract.js", category: ToolCategory.AI, icon: "ScanText", tags: ["ocr", "text", "extract"], isAI: true, modelSize: "~15MB per language", component: AiOcr },
  { id: "image-caption", name: "Image Captioning", description: "Generate image descriptions with AI", category: ToolCategory.AI, icon: "MessageSquare", tags: ["caption", "describe", "image"], isAI: true, modelSize: "~100MB", component: AiImageCaptioning },
  { id: "object-detect", name: "Object Detection", description: "Detect and label objects in images using DETR", category: ToolCategory.AI, icon: "Box", tags: ["detect", "object", "detr"], isAI: true, modelSize: "~160MB", component: AiObjectDetection },
  { id: "image-segment", name: "Image Segmentation", description: "Segment objects in images with colored overlays", category: ToolCategory.AI, icon: "Layers", tags: ["segment", "panoptic", "mask"], isAI: true, modelSize: "~100MB", component: AiImageSegmentation },
  { id: "depth-estimate", name: "Depth Estimation", description: "Generate depth maps from images using DPT", category: ToolCategory.AI, icon: "Layers", tags: ["depth", "3d", "midas"], isAI: true, modelSize: "~120MB", component: AiDepthEstimation },
  { id: "image-upscale", name: "Image Upscaler", description: "AI super-resolution upscaling", category: ToolCategory.AI, icon: "ZoomIn", tags: ["upscale", "resolution", "enhance"], isAI: true, modelSize: "Browser-based", component: AiImageUpscaler },
  { id: "text-summarize", name: "Text Summarizer", description: "Summarize long text using DistilBART", category: ToolCategory.AI, icon: "FileText", tags: ["summarize", "text", "ai"], isAI: true, modelSize: "~120MB", component: AiTextSummarizer },
  { id: "translator", name: "Language Translator", description: "Translate text between languages using MarianMT", category: ToolCategory.AI, icon: "Languages", tags: ["translate", "language", "marian"], isAI: true, modelSize: "~60-80MB per pair", component: AiTranslator },
  { id: "sentiment", name: "Sentiment Analyzer", description: "Analyze text sentiment with DistilBERT", category: ToolCategory.AI, icon: "SmilePlus", tags: ["sentiment", "emotion", "text"], isAI: true, modelSize: "~70MB", component: AiSentimentAnalyzer },
  { id: "zero-shot", name: "Zero-Shot Classifier", description: "Classify text into custom categories without training", category: ToolCategory.AI, icon: "Tags", tags: ["classify", "zero-shot", "nli"], isAI: true, modelSize: "~400MB", component: AiZeroShotClassifier },
  { id: "text-embeddings", name: "Text Embeddings", description: "Generate text embeddings and compute similarity", category: ToolCategory.AI, icon: "Waypoints", tags: ["embeddings", "similarity", "vector"], isAI: true, modelSize: "~25MB", component: AiTextEmbeddings },
  { id: "face-detect", name: "Face Detection", description: "Detect faces and people in images", category: ToolCategory.AI, icon: "Smile", tags: ["face", "detect", "person"], isAI: true, modelSize: "~50MB", metadata: { requiresCamera: true }, component: AiFaceDetection },
  { id: "ner", name: "Named Entity Recognition", description: "Extract named entities (people, places, organizations) from text", category: ToolCategory.AI, icon: "Tags", tags: ["ner", "entity", "extract", "bert"], isAI: true, modelSize: "~180MB", component: AiNer },
  { id: "question-answering", name: "Question Answering", description: "Answer questions based on a given context paragraph", category: ToolCategory.AI, icon: "HelpCircle", tags: ["qa", "question", "answer", "distilbert"], isAI: true, modelSize: "~70MB", component: AiQA },
  { id: "text-generation", name: "Text Generation", description: "Generate text continuations using DistilGPT-2", category: ToolCategory.AI, icon: "Wand2", tags: ["generate", "text", "gpt2", "autocomplete"], isAI: true, modelSize: "~90MB", component: AiTextGen },
  { id: "fill-mask", name: "Fill Mask / Word Prediction", description: "Predict masked words in a sentence using BERT", category: ToolCategory.AI, icon: "TextCursorInput", tags: ["mask", "predict", "bert", "fill"], isAI: true, modelSize: "~180MB", component: AiFillMask },
  { id: "tokenizer", name: "Token Counter", description: "Visualize how text is tokenized by GPT-2 and BERT models", category: ToolCategory.AI, icon: "Hash", tags: ["token", "tokenizer", "count", "gpt", "bert"], isAI: true, modelSize: "~5MB", component: AiTokenizer },
  { id: "style-transfer", name: "Image Style Transfer", description: "Apply artistic style effects to images", category: ToolCategory.AI, icon: "Paintbrush", tags: ["style", "transfer", "art", "filter"], isAI: true, modelSize: "Browser-based", component: AiStyleTransfer },
  { id: "image-similarity", name: "Image Similarity", description: "Compare two images using CLIP embeddings", category: ToolCategory.AI, icon: "SplitSquareHorizontal", tags: ["image", "similarity", "clip", "compare"], isAI: true, modelSize: "~90MB", component: AiImageSimilarity },
  { id: "kmeans-clustering", name: "K-Means Clustering", description: "Cluster 2D data points using K-Means algorithm", category: ToolCategory.AI, icon: "CircleDot", tags: ["kmeans", "cluster", "ml", "unsupervised"], isAI: true, modelSize: "Browser-based", component: AiKmeans },
  { id: "pca", name: "PCA Analysis", description: "Principal Component Analysis for dimensionality reduction", category: ToolCategory.AI, icon: "Axis3d", tags: ["pca", "dimensionality", "reduction", "ml"], isAI: true, modelSize: "Browser-based", component: AiPca },
  { id: "anomaly-detection", name: "Anomaly Detection", description: "Detect outliers in data using Z-score and IQR methods", category: ToolCategory.AI, icon: "AlertTriangle", tags: ["anomaly", "outlier", "detection", "zscore"], isAI: true, modelSize: "Browser-based", component: AiAnomaly },
  { id: "data-normalizer", name: "Data Normalizer", description: "Normalize data with Min-Max, Z-score, Robust, or Log transforms", category: ToolCategory.AI, icon: "BarChart3", tags: ["normalize", "scale", "transform", "data"], isAI: true, modelSize: "Browser-based", component: AiNormalizer },
  { id: "semantic-search", name: "Semantic Search", description: "Search documents by meaning using MiniLM embeddings", category: ToolCategory.AI, icon: "Search", tags: ["semantic", "search", "embeddings", "similarity"], isAI: true, modelSize: "~25MB", component: AiSemanticSearch },
  { id: "pose-estimation", name: "Pose Estimation", description: "Detect human poses and body keypoints in images", category: ToolCategory.AI, icon: "Accessibility", tags: ["pose", "body", "keypoints", "skeleton"], isAI: true, modelSize: "~160MB", component: AiPoseEstimation },

  // === Charts & Plots Tools ===
  ...plotTools,

  // === Math & Science Tools ===
  ...mathTools,

  // === Statistics Tools ===
  ...statsTools,
];

export function getToolById(id: string): ToolDefinition | undefined {
  return allTools.find((t) => t.id === id);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return allTools.filter((t) => t.category === category);
}

export function getToolCount(): number {
  return allTools.length;
}

export function getCategoryCount(): number {
  return Object.keys(ToolCategory).length;
}
