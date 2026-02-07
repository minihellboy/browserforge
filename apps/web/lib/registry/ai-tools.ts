import { ToolCategory, type ToolDefinition } from "./types";
import { lazy } from "react";

// PDF Tools
const PdfRemovePassword = lazy(() => import("@/components/tools/pdf/pdf-remove-password"));
const PdfLookScanned = lazy(() => import("@/components/tools/pdf/pdf-look-scanned"));
const PdfMerge = lazy(() => import("@/components/tools/pdf/pdf-merge"));
const PdfSplit = lazy(() => import("@/components/tools/pdf/pdf-split"));
const PdfCompress = lazy(() => import("@/components/tools/pdf/pdf-compress"));
const PdfToImages = lazy(() => import("@/components/tools/pdf/pdf-to-images"));

// Image Tools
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

// New AI/ML Tools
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

// New Image Expansion Tools
const ImageWatermark = lazy(() => import("@/components/tools/image/image-watermark"));
const ImageStripMetadata = lazy(() => import("@/components/tools/image/image-strip-metadata"));
const ColorBlindnessSim = lazy(() => import("@/components/tools/image/color-blindness-sim"));

// AI Tools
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

// ============ PDF TOOLS ============

export const pdfTools: ToolDefinition[] = [
  {
    id: "pdf-remove-password",
    name: "Remove PDF Owner Password",
    description: "Remove owner password restrictions from PDF files",
    category: ToolCategory.PDF,
    icon: "ShieldOff",
    tags: ["pdf", "password", "unlock", "decrypt", "security"],
    component: PdfRemovePassword,
    metadata: { inputTypes: ["application/pdf"] },
  },
  {
    id: "pdf-look-scanned",
    name: "Look Scanned",
    description: "Make a PDF look like it was scanned",
    category: ToolCategory.PDF,
    icon: "ScanLine",
    tags: ["pdf", "scan", "scanned", "noise", "print"],
    component: PdfLookScanned,
    metadata: { inputTypes: ["application/pdf"] },
  },
  {
    id: "pdf-merge",
    name: "PDF Merge",
    description: "Combine multiple PDF files into one document",
    category: ToolCategory.PDF,
    icon: "Combine",
    tags: ["pdf", "merge", "combine", "join", "concatenate"],
    component: PdfMerge,
    metadata: { inputTypes: ["application/pdf"] },
  },
  {
    id: "pdf-split",
    name: "PDF Split",
    description: "Split a PDF into multiple files by page ranges",
    category: ToolCategory.PDF,
    icon: "Scissors",
    tags: ["pdf", "split", "separate", "extract", "pages"],
    component: PdfSplit,
    metadata: { inputTypes: ["application/pdf"] },
  },
  {
    id: "pdf-compress",
    name: "PDF Compress",
    description: "Reduce PDF file size by compressing content",
    category: ToolCategory.PDF,
    icon: "Minimize2",
    tags: ["pdf", "compress", "reduce", "size", "optimize"],
    component: PdfCompress,
    metadata: { inputTypes: ["application/pdf"] },
  },
  {
    id: "pdf-to-images",
    name: "PDF to Images",
    description: "Convert PDF pages to PNG or JPG images",
    category: ToolCategory.PDF,
    icon: "ImageIcon",
    tags: ["pdf", "image", "png", "jpg", "convert", "export"],
    component: PdfToImages,
    metadata: { inputTypes: ["application/pdf"], outputTypes: ["image/png", "image/jpeg"] },
  },
];

// ============ IMAGE TOOLS ============

export const imageTools: ToolDefinition[] = [
  {
    id: "favicon-generator",
    name: "Favicon Assets Generator",
    description: "Generate favicon images in all standard sizes",
    category: ToolCategory.IMAGE,
    icon: "ImageIcon",
    tags: ["favicon", "icon", "sizes", "generate", "web"],
    component: FaviconGenerator,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "png-optimizer",
    name: "PNG Optimizer",
    description: "Optimize PNG files for smaller sizes",
    category: ToolCategory.IMAGE,
    icon: "Minimize2",
    tags: ["png", "optimize", "compress", "lossless"],
    component: PngOptimizer,
    metadata: { inputTypes: ["image/png"] },
  },
  {
    id: "svg-optimizer",
    name: "SVG Optimizer",
    description: "Optimize SVG files by removing unnecessary metadata",
    category: ToolCategory.IMAGE,
    icon: "Code2",
    tags: ["svg", "optimize", "clean", "minify"],
    component: SvgOptimizer,
    metadata: { inputTypes: ["image/svg+xml"] },
  },
  {
    id: "exif-viewer",
    name: "EXIF Viewer",
    description: "Extract and display all EXIF metadata from images",
    category: ToolCategory.IMAGE,
    icon: "Info",
    tags: ["exif", "metadata", "gps", "camera", "photo"],
    component: ExifViewer,
    metadata: { inputTypes: ["image/jpeg", "image/tiff"] },
  },
  {
    id: "qr-code-generator",
    name: "QR Code Generator",
    description: "Generate QR codes for text, URLs, WiFi, contacts, and more",
    category: ToolCategory.IMAGE,
    icon: "QrCode",
    tags: ["qr", "qrcode", "generate", "wifi", "url", "vcard"],
    component: QrCodeGenerator,
  },
  {
    id: "qr-code-reader",
    name: "QR Code Reader",
    description: "Read QR codes from images or camera",
    category: ToolCategory.IMAGE,
    icon: "ScanLine",
    tags: ["qr", "qrcode", "read", "scan", "decode", "camera"],
    component: QrCodeReader,
    metadata: { inputTypes: ["image/*"], requiresCamera: true },
  },
  {
    id: "barcode-generator",
    name: "Barcode Generator",
    description: "Generate barcodes in CODE128, EAN, UPC, and more",
    category: ToolCategory.IMAGE,
    icon: "BarChart3",
    tags: ["barcode", "code128", "ean", "upc", "generate"],
    component: BarcodeGenerator,
  },
  {
    id: "image-optimizer",
    name: "Image Optimizer",
    description: "Compress images with quality control. Supports WebP, JPEG, PNG",
    category: ToolCategory.IMAGE,
    icon: "Minimize2",
    tags: ["image", "compress", "optimize", "webp", "jpeg", "quality"],
    component: ImageOptimizer,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "placeholder-generator",
    name: "Placeholder Image Generator",
    description: "Generate placeholder images with custom dimensions and colors",
    category: ToolCategory.IMAGE,
    icon: "ImageIcon",
    tags: ["placeholder", "image", "generate", "dimensions", "mock"],
    component: PlaceholderGenerator,
  },
  {
    id: "image-format-converter",
    name: "Image Format Converter",
    description: "Convert images between PNG, JPG, WebP, and BMP",
    category: ToolCategory.IMAGE,
    icon: "ArrowLeftRight",
    tags: ["image", "convert", "format", "png", "jpg", "webp"],
    component: ImageFormatConverter,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "image-resizer",
    name: "Image Resizer & Cropper",
    description: "Resize images with aspect ratio lock or crop to dimensions",
    category: ToolCategory.IMAGE,
    icon: "Maximize2",
    tags: ["image", "resize", "crop", "dimensions", "scale"],
    component: ImageResizer,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "color-picker-image",
    name: "Color Picker from Image",
    description: "Pick colors from uploaded images and build palettes",
    category: ToolCategory.IMAGE,
    icon: "Pipette",
    tags: ["color", "picker", "palette", "eyedropper", "hex", "rgb"],
    component: ColorPickerImage,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "image-watermark",
    name: "Image Watermark",
    description: "Add text watermarks to images with customizable position and opacity",
    category: ToolCategory.IMAGE,
    icon: "Stamp",
    tags: ["image", "watermark", "text", "overlay", "protect"],
    component: ImageWatermark,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "image-strip-metadata",
    name: "Image Metadata Stripper",
    description: "Remove EXIF and metadata from images for privacy",
    category: ToolCategory.IMAGE,
    icon: "ShieldOff",
    tags: ["image", "metadata", "exif", "strip", "privacy"],
    component: ImageStripMetadata,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "color-blindness-sim",
    name: "Color Blindness Simulator",
    description: "Simulate how images appear to people with color vision deficiency",
    category: ToolCategory.IMAGE,
    icon: "Eye",
    tags: ["image", "color", "blindness", "accessibility", "vision"],
    component: ColorBlindnessSim,
    metadata: { inputTypes: ["image/*"] },
  },
];

// ============ AI TOOLS ============

export const aiTools: ToolDefinition[] = [
  {
    id: "ai-background-remover",
    name: "AI Background Remover",
    description: "Remove backgrounds from images using AI",
    category: ToolCategory.AI,
    icon: "Eraser",
    tags: ["ai", "background", "remove", "transparent", "cutout"],
    isAI: true,
    modelSize: "~180MB",
    component: AiBackgroundRemover,
    metadata: { inputTypes: ["image/*"], requiresWebGPU: false },
  },
  {
    id: "ai-speech-to-text",
    name: "AI Speech to Text",
    description: "Transcribe audio and video using OpenAI Whisper",
    category: ToolCategory.AI,
    icon: "Mic",
    tags: ["ai", "speech", "transcribe", "whisper", "audio", "srt"],
    isAI: true,
    modelSize: "~75MB",
    component: AiSpeechToText,
    metadata: { inputTypes: ["audio/*", "video/*"], requiresMicrophone: true },
  },
  {
    id: "ai-text-to-speech",
    name: "AI Text to Speech",
    description: "Generate speech from text using SpeechT5",
    category: ToolCategory.AI,
    icon: "Volume2",
    tags: ["ai", "tts", "speech", "voice", "synthesize"],
    isAI: true,
    modelSize: "~120MB",
    component: AiTts,
    metadata: { outputTypes: ["audio/wav"] },
  },
  {
    id: "ai-ocr",
    name: "AI OCR / Text Extraction",
    description: "Extract text from images using Tesseract.js",
    category: ToolCategory.AI,
    icon: "ScanText",
    tags: ["ai", "ocr", "text", "extract", "image", "tesseract"],
    isAI: true,
    modelSize: "~15MB per language",
    component: AiOcr,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-image-captioning",
    name: "AI Image Captioning",
    description: "Generate natural language descriptions of images",
    category: ToolCategory.AI,
    icon: "MessageSquare",
    tags: ["ai", "caption", "describe", "image", "alt text"],
    isAI: true,
    modelSize: "~100MB",
    component: AiImageCaptioning,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-object-detection",
    name: "AI Object Detection",
    description: "Detect and label objects in images using DETR",
    category: ToolCategory.AI,
    icon: "Search",
    tags: ["ai", "detect", "object", "label", "detr", "yolo"],
    isAI: true,
    modelSize: "~160MB",
    component: AiObjectDetection,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-image-segmentation",
    name: "AI Image Segmentation",
    description: "Segment objects in images with colored overlays",
    category: ToolCategory.AI,
    icon: "Layers3",
    tags: ["ai", "segment", "mask", "panoptic", "image"],
    isAI: true,
    modelSize: "~100MB",
    component: AiImageSegmentation,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-depth-estimation",
    name: "AI Depth Estimation",
    description: "Generate depth maps from images using DPT",
    category: ToolCategory.AI,
    icon: "Layers",
    tags: ["ai", "depth", "3d", "map", "dpt", "midas"],
    isAI: true,
    modelSize: "~120MB",
    component: AiDepthEstimation,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-image-upscaler",
    name: "AI Image Upscaler",
    description: "Upscale images to higher resolution",
    category: ToolCategory.AI,
    icon: "ZoomIn",
    tags: ["ai", "upscale", "super resolution", "enlarge", "enhance"],
    isAI: true,
    modelSize: "Browser-based",
    component: AiImageUpscaler,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-text-summarizer",
    name: "AI Text Summarizer",
    description: "Summarize long text using DistilBART",
    category: ToolCategory.AI,
    icon: "FileText",
    tags: ["ai", "summarize", "text", "tldr", "abstract"],
    isAI: true,
    modelSize: "~120MB",
    component: AiTextSummarizer,
  },
  {
    id: "ai-translator",
    name: "AI Language Translator",
    description: "Translate text between languages using MarianMT",
    category: ToolCategory.AI,
    icon: "Languages",
    tags: ["ai", "translate", "language", "marian", "multilingual"],
    isAI: true,
    modelSize: "~60-80MB per pair",
    component: AiTranslator,
  },
  {
    id: "ai-sentiment-analyzer",
    name: "AI Sentiment Analyzer",
    description: "Analyze text sentiment: positive, negative, neutral",
    category: ToolCategory.AI,
    icon: "SmilePlus",
    tags: ["ai", "sentiment", "emotion", "positive", "negative"],
    isAI: true,
    modelSize: "~70MB",
    component: AiSentimentAnalyzer,
  },
  {
    id: "ai-zero-shot-classifier",
    name: "AI Zero-Shot Classifier",
    description: "Classify text into custom categories without training",
    category: ToolCategory.AI,
    icon: "Tags",
    tags: ["ai", "classify", "zero-shot", "category", "label"],
    isAI: true,
    modelSize: "~400MB",
    component: AiZeroShotClassifier,
  },
  {
    id: "ai-text-embeddings",
    name: "AI Text Embeddings",
    description: "Generate text embeddings and compute similarity",
    category: ToolCategory.AI,
    icon: "Binary",
    tags: ["ai", "embedding", "similarity", "vector", "semantic"],
    isAI: true,
    modelSize: "~25MB",
    component: AiTextEmbeddings,
  },
  {
    id: "ai-face-detection",
    name: "AI Face Detection",
    description: "Detect faces in images with bounding boxes",
    category: ToolCategory.AI,
    icon: "User",
    tags: ["ai", "face", "detect", "person", "landmark"],
    isAI: true,
    modelSize: "~50MB",
    component: AiFaceDetection,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-ner",
    name: "AI Named Entity Recognition",
    description: "Extract named entities (people, locations, organizations) from text",
    category: ToolCategory.AI,
    icon: "Tags",
    tags: ["ai", "ner", "entity", "extract", "bert"],
    isAI: true,
    modelSize: "~180MB",
    component: AiNer,
  },
  {
    id: "ai-qa",
    name: "AI Question Answering",
    description: "Ask questions about a passage of text using DistilBERT",
    category: ToolCategory.AI,
    icon: "HelpCircle",
    tags: ["ai", "qa", "question", "answer", "comprehension"],
    isAI: true,
    modelSize: "~65MB",
    component: AiQA,
  },
  {
    id: "ai-text-gen",
    name: "AI Text Generation",
    description: "Generate text continuations using DistilGPT-2",
    category: ToolCategory.AI,
    icon: "Wand2",
    tags: ["ai", "generate", "text", "gpt", "language model"],
    isAI: true,
    modelSize: "~85MB",
    component: AiTextGen,
  },
  {
    id: "ai-fill-mask",
    name: "AI Fill Mask / Word Prediction",
    description: "Predict masked words in text using BERT",
    category: ToolCategory.AI,
    icon: "TextCursorInput",
    tags: ["ai", "mask", "predict", "bert", "fill"],
    isAI: true,
    modelSize: "~110MB",
    component: AiFillMask,
  },
  {
    id: "ai-tokenizer",
    name: "AI Token Counter & Visualizer",
    description: "Tokenize text and visualize tokens for GPT-2 and BERT",
    category: ToolCategory.AI,
    icon: "Hash",
    tags: ["ai", "token", "tokenize", "count", "gpt", "bert"],
    isAI: true,
    modelSize: "~1MB",
    component: AiTokenizer,
  },
  {
    id: "ai-style-transfer",
    name: "Image Style Transfer",
    description: "Apply artistic style effects to images using canvas manipulation",
    category: ToolCategory.AI,
    icon: "Paintbrush",
    tags: ["ai", "style", "transfer", "art", "filter", "image"],
    isAI: true,
    modelSize: "Browser-based",
    component: AiStyleTransfer,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-image-similarity",
    name: "AI Image Similarity",
    description: "Compare two images using CLIP embeddings and cosine similarity",
    category: ToolCategory.AI,
    icon: "ScanSearch",
    tags: ["ai", "image", "similarity", "compare", "clip"],
    isAI: true,
    modelSize: "~90MB",
    component: AiImageSimilarity,
    metadata: { inputTypes: ["image/*"] },
  },
  {
    id: "ai-kmeans",
    name: "K-Means Clustering",
    description: "Cluster 2D data points using the K-Means algorithm",
    category: ToolCategory.AI,
    icon: "Crosshair",
    tags: ["ai", "ml", "kmeans", "cluster", "unsupervised"],
    component: AiKmeans,
  },
  {
    id: "ai-pca",
    name: "PCA Dimensionality Reduction",
    description: "Reduce high-dimensional data using Principal Component Analysis",
    category: ToolCategory.AI,
    icon: "Shrink",
    tags: ["ai", "ml", "pca", "dimensionality", "reduction"],
    component: AiPca,
  },
  {
    id: "ai-anomaly",
    name: "Anomaly Detection",
    description: "Detect anomalies/outliers using Z-score or IQR methods",
    category: ToolCategory.AI,
    icon: "AlertTriangle",
    tags: ["ai", "ml", "anomaly", "outlier", "detection"],
    component: AiAnomaly,
  },
  {
    id: "ai-normalizer",
    name: "Data Normalizer",
    description: "Normalize data using Min-Max, Z-score, Robust, or Log transforms",
    category: ToolCategory.AI,
    icon: "Scaling",
    tags: ["ai", "ml", "normalize", "scale", "transform"],
    component: AiNormalizer,
  },
  {
    id: "ai-semantic-search",
    name: "AI Semantic Search",
    description: "Search documents by meaning using sentence embeddings",
    category: ToolCategory.AI,
    icon: "SearchCode",
    tags: ["ai", "search", "semantic", "embedding", "similarity"],
    isAI: true,
    modelSize: "~25MB",
    component: AiSemanticSearch,
  },
  {
    id: "ai-pose-estimation",
    name: "AI Object & Pose Detection",
    description: "Detect objects and people with pose estimation using DETR",
    category: ToolCategory.AI,
    icon: "PersonStanding",
    tags: ["ai", "pose", "detect", "person", "skeleton"],
    isAI: true,
    modelSize: "~160MB",
    component: AiPoseEstimation,
    metadata: { inputTypes: ["image/*"] },
  },
];

/**
 * All tools managed by ai-dev (PDF + Image + AI = 33 tools)
 */
export const allAiDevTools: ToolDefinition[] = [
  ...pdfTools,
  ...imageTools,
  ...aiTools,
];
