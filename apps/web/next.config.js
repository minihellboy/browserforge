/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    // TODO: Fix all type errors and remove this
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: [
    "@browserforge/tool-utils",
    "@browserforge/crypto-utils",
    "@browserforge/network-utils",
    "@browserforge/ai-utils",
  ],
  experimental: {
    serverComponentsExternalPackages: [
      "onnxruntime-node",
      "onnxruntime-web",
      "onnxruntime-common",
      "@huggingface/transformers",
      "tesseract.js",
      "tesseract.js-core",
      "sharp",
    ],
  },
  webpack: (config, { isServer }) => {
    // Handle WASM files
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    // Exclude ALL AI/ML packages from both server and client webpack bundles.
    // These are loaded at runtime via dynamic import() in "use client" components.
    // They will be served as separate chunks by Next.js.
    config.externals = config.externals || [];

    if (isServer) {
      if (Array.isArray(config.externals)) {
        config.externals.push(
          'onnxruntime-node',
          'onnxruntime-web',
          'onnxruntime-common',
          '@huggingface/transformers',
          'tesseract.js',
          'tesseract.js-core',
          'sharp',
        );
      }
    } else {
      // Client-side fallbacks for Node builtins
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
        os: false,
        child_process: false,
        worker_threads: false,
        perf_hooks: false,
      };

      // Ignore .node binary files
      config.module.rules.push({
        test: /\.node$/,
        use: 'ignore-loader',
        type: 'javascript/auto',
      });

      // Exclude onnxruntime packages from SWC processing and fix WASM handling.
      // SWC cannot handle import.meta in onnxruntime-web's ESM bundles.
      const onnxExclude = /[\\/]node_modules[\\/](onnxruntime-web|onnxruntime-common)[\\/]/;
      config.module.rules.forEach((rule) => {
        if (rule && rule.oneOf) {
          rule.oneOf.forEach((oneOfRule) => {
            // Exclude onnxruntime from SWC loader rules
            if (oneOfRule.use && (
              (typeof oneOfRule.use === 'object' && !Array.isArray(oneOfRule.use) && oneOfRule.use.loader && /next-swc-loader/.test(oneOfRule.use.loader)) ||
              (Array.isArray(oneOfRule.use) && oneOfRule.use.some(u => u.loader && /next-swc-loader/.test(u.loader)))
            )) {
              if (!oneOfRule.exclude) {
                oneOfRule.exclude = onnxExclude;
              } else if (Array.isArray(oneOfRule.exclude)) {
                oneOfRule.exclude.push(onnxExclude);
              } else {
                oneOfRule.exclude = [oneOfRule.exclude, onnxExclude];
              }
            }
          });

          // Add WASM and onnxruntime ESM rules at the START of oneOf so they match first
          rule.oneOf.unshift(
            {
              test: /\.wasm$/,
              type: 'asset/resource',
            },
            {
              test: /[\\/]node_modules[\\/](onnxruntime-web|onnxruntime-common)[\\/].*\.m?js$/,
              type: 'javascript/esm',
              resolve: {
                fullySpecified: false,
              },
            }
          );
        }
      });
    }

    // Always alias onnxruntime-node to false (browser-only project)
    config.resolve.alias = {
      ...config.resolve.alias,
      'onnxruntime-node': false,
    };

    return config;
  },
  // Allow loading ONNX models and WASM files from CDN
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "credentialless",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
