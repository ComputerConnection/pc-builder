'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBuildStore } from '@/lib/stores/buildStore';
import { usePricing, formatPrice } from '@/lib/hooks/usePricing';
import { useCompatibility } from '@/lib/hooks/useCompatibility';
import { useComponents } from '@/lib/hooks/useComponents';
import { useBuildUrl } from '@/lib/hooks/useBuildUrl';
import { fadeInScaleVariants } from '@/lib/utils/animations';
import { Button } from '@/components/ui/Button';
import type { Component } from '@/server/schemas';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareModal({ isOpen, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [exportFormat, setExportFormat] = useState<'link' | 'text' | 'markdown' | 'json'>('link');

  const buildStore = useBuildStore();
  const { subtotal } = usePricing();
  const { isCompatible, hasWarnings } = useCompatibility();
  const { components: allComponents } = useComponents();
  const { generateShareUrl } = useBuildUrl();

  // Generate share URL (memoized to avoid regenerating on every render)
  const shareUrl = useMemo(() => {
    if (!isOpen) return '';
    return generateShareUrl();
  }, [isOpen, generateShareUrl]);

  // Get selected components
  const selectedIds = buildStore.getSelectedComponentIds();
  const selectedComponents = allComponents.filter((c) => selectedIds.includes(c.id));

  const getComponentByType = (type: string): Component | undefined => {
    return selectedComponents.find((c) => c.type === type);
  };

  const generateTextExport = () => {
    const lines: string[] = [
      `=== ${buildStore.buildName} ===`,
      '',
      'Components:',
    ];

    const componentOrder = ['cpu', 'motherboard', 'gpu', 'ram', 'storage', 'psu', 'cooling', 'case'];
    const labels: Record<string, string> = {
      cpu: 'CPU',
      motherboard: 'Motherboard',
      gpu: 'GPU',
      ram: 'RAM',
      storage: 'Storage',
      psu: 'PSU',
      cooling: 'Cooler',
      case: 'Case',
    };

    for (const type of componentOrder) {
      const component = getComponentByType(type);
      if (component) {
        lines.push(`  ${labels[type]}: ${component.name} - ${formatPrice(component.price)}`);
      } else {
        lines.push(`  ${labels[type]}: Not selected`);
      }
    }

    lines.push('');
    lines.push(`Total: ${formatPrice(subtotal)}`);
    lines.push(`Status: ${isCompatible ? (hasWarnings ? 'Compatible (with warnings)' : 'Fully Compatible') : 'Incompatible'}`);
    lines.push('');
    lines.push('Built with PC Builder');

    return lines.join('\n');
  };

  const generateMarkdownExport = () => {
    const lines: string[] = [
      `# ${buildStore.buildName}`,
      '',
      '## Components',
      '',
      '| Component | Model | Price |',
      '|-----------|-------|-------|',
    ];

    const componentOrder = ['cpu', 'motherboard', 'gpu', 'ram', 'storage', 'psu', 'cooling', 'case'];
    const labels: Record<string, string> = {
      cpu: 'CPU',
      motherboard: 'Motherboard',
      gpu: 'GPU',
      ram: 'RAM',
      storage: 'Storage',
      psu: 'PSU',
      cooling: 'Cooler',
      case: 'Case',
    };

    for (const type of componentOrder) {
      const component = getComponentByType(type);
      if (component) {
        lines.push(`| ${labels[type]} | ${component.name} | ${formatPrice(component.price)} |`);
      }
    }

    lines.push('');
    lines.push(`**Total: ${formatPrice(subtotal)}**`);
    lines.push('');
    lines.push(`*Status: ${isCompatible ? (hasWarnings ? 'Compatible (with warnings)' : 'Fully Compatible') : 'Incompatible'}*`);
    lines.push('');
    lines.push('---');
    lines.push('*Built with PC Builder*');

    return lines.join('\n');
  };

  const generateJsonExport = () => {
    const build = {
      name: buildStore.buildName,
      createdAt: new Date().toISOString(),
      components: {
        cpu: buildStore.cpu,
        gpu: buildStore.gpu,
        motherboard: buildStore.motherboard,
        ram: buildStore.ram,
        storage: buildStore.storage,
        psu: buildStore.psu,
        cooling: buildStore.cooling,
        case: buildStore.case,
      },
      total: subtotal,
      isCompatible,
      hasWarnings,
    };

    return JSON.stringify(build, null, 2);
  };

  const getExportContent = () => {
    switch (exportFormat) {
      case 'link':
        return shareUrl;
      case 'markdown':
        return generateMarkdownExport();
      case 'json':
        return generateJsonExport();
      default:
        return generateTextExport();
    }
  };

  const copyLinkToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(getExportContent());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadFile = () => {
    // Only downloadable formats
    if (exportFormat === 'link') return;

    const content = getExportContent();
    const extensions: Record<'text' | 'markdown' | 'json', string> = {
      text: 'txt',
      markdown: 'md',
      json: 'json',
    };
    const mimeTypes: Record<'text' | 'markdown' | 'json', string> = {
      text: 'text/plain',
      markdown: 'text/markdown',
      json: 'application/json',
    };

    const format = exportFormat as 'text' | 'markdown' | 'json';
    const blob = new Blob([content], { type: mimeTypes[format] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${buildStore.buildName.toLowerCase().replace(/\s+/g, '-')}.${extensions[format]}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-x-4 top-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-xl bg-slate-900 border border-slate-700 rounded-2xl z-50 overflow-hidden"
            variants={fadeInScaleVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-semibold text-white">Share Build</h2>
                <p className="text-sm text-slate-400 mt-1">Export your build configuration</p>
              </div>
              <motion.button
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Format Selector */}
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Share Method</label>
                <div className="flex gap-2 flex-wrap">
                  {(['link', 'text', 'markdown', 'json'] as const).map((format) => (
                    <button
                      key={format}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        exportFormat === format
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                      onClick={() => setExportFormat(format)}
                    >
                      {format === 'link' ? 'Share Link' : format.charAt(0).toUpperCase() + format.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Share Link Section */}
              {exportFormat === 'link' ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Shareable Link</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={shareUrl}
                        readOnly
                        className="flex-1 bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500"
                        aria-label="Shareable build URL"
                      />
                      <Button
                        variant={linkCopied ? 'secondary' : 'primary'}
                        onClick={copyLinkToClipboard}
                        leftIcon={
                          linkCopied ? (
                            <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                          )
                        }
                      >
                        {linkCopied ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    Share this link with others to let them view and load your build configuration.
                  </p>
                </div>
              ) : (
                <>
                  {/* Preview */}
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Preview</label>
                    <pre className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto max-h-60 whitespace-pre-wrap">
                      {getExportContent()}
                    </pre>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={copyToClipboard}
                      leftIcon={
                        copied ? (
                          <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        )
                      }
                    >
                      {copied ? 'Copied!' : 'Copy to Clipboard'}
                    </Button>
                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={downloadFile}
                      leftIcon={
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      }
                    >
                      Download File
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
