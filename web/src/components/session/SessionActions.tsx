"use client";

import Link from "next/link";
import { Download, FileText, RefreshCw, Share2 } from "lucide-react";

interface SessionActionsProps {
  sessionId: string;
  trackId: string;
  coachingData: Record<string, any> | null;
  trackName?: string;
  daw?: string;
  genre?: string;
  bpm?: number | null;
  musicalKey?: string | null;
  completionScore?: number;
}

export default function SessionActions({
  sessionId,
  trackId,
  coachingData,
  trackName = "Coaching Session",
  daw = "",
  genre = "",
  bpm = null,
  musicalKey = null,
  completionScore = 0,
}: SessionActionsProps) {
  // Slugify the track name for use in the download filename
  const trackSlug = trackName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Build the shared structured content used by both exports
  const buildSections = (): string[] => {
    const lines: string[] = [];

    if (coachingData?.sections?.length > 0) {
      lines.push(`## Section-by-Section Feedback`, ``);
      for (const section of coachingData!.sections) {
        lines.push(
          `### ${section.name} (${section.timestamp_start} — ${section.timestamp_end})`,
          ``
        );
        if (section.arrangement)
          lines.push(`**Arrangement:** ${section.arrangement}`, ``);
        if (section.instrumentation)
          lines.push(`**Instrumentation:** ${section.instrumentation}`, ``);
        if (section.energy)
          lines.push(`**Energy & Dynamics:** ${section.energy}`, ``);
        if (section.rhythm)
          lines.push(`**Rhythm & Groove:** ${section.rhythm}`, ``);
        if (section.melody_harmony)
          lines.push(`**Melody & Harmony:** ${section.melody_harmony}`, ``);
        if (section.transitions)
          lines.push(`**Transitions:** ${section.transitions}`, ``);
      }
    }

    if (coachingData?.suggestions?.length > 0) {
      lines.push(`## What's Next`, ``);
      for (const suggestion of coachingData!.suggestions) {
        lines.push(
          `- [ ] ${suggestion.action}`,
          suggestion.daw_steps ? `  - DAW: ${suggestion.daw_steps}` : "",
          suggestion.impact ? `  - Impact: ${suggestion.impact}` : "",
          ``
        );
      }
    }

    if (coachingData?.strengths?.length > 0) {
      lines.push(`## Strengths`, ``);
      for (const s of coachingData!.strengths) {
        lines.push(`- ${s}`);
      }
      lines.push(``);
    }

    if (coachingData?.missing_elements?.length > 0) {
      lines.push(`## Missing Elements`, ``);
      for (const m of coachingData!.missing_elements) {
        lines.push(`- ${m}`);
      }
    }

    return lines;
  };

  const handleExportNotes = () => {
    if (!coachingData) return;

    const dateStr = new Date().toLocaleDateString();

    // Header with full track metadata
    const lines: string[] = [
      `# Leetrack Coaching Notes — ${trackName}`,
      ``,
      `**Track:** ${trackName}`,
      `**DAW:** ${daw || "Not specified"}`,
      `**Genre:** ${genre || "Not specified"}`,
      `**BPM:** ${bpm ?? "—"} | **Key:** ${musicalKey || "—"}`,
      `**Completion Score:** ${completionScore}%`,
      `**Date:** ${dateStr}`,
      ``,
      `---`,
      ``,
      `## Overall Summary`,
      coachingData!.overall_summary || "No summary available.",
      ``,
      ...buildSections(),
    ];

    const markdown = lines.filter((l) => l !== null).join("\n");
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leetrack-${trackSlug}-${sessionId.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    if (!coachingData) return;

    const dateStr = new Date().toLocaleDateString();

    // Build section HTML rows
    let sectionsHtml = "";
    if (coachingData!.sections?.length > 0) {
      sectionsHtml += `<h2>Section-by-Section Feedback</h2>`;
      for (const section of coachingData!.sections) {
        sectionsHtml += `<div class="section-card">`;
        sectionsHtml += `<h3>${section.name} <span class="timestamp">(${section.timestamp_start} — ${section.timestamp_end})</span></h3>`;
        if (section.arrangement)
          sectionsHtml += `<p><strong>Arrangement:</strong> ${section.arrangement}</p>`;
        if (section.instrumentation)
          sectionsHtml += `<p><strong>Instrumentation:</strong> ${section.instrumentation}</p>`;
        if (section.energy)
          sectionsHtml += `<p><strong>Energy &amp; Dynamics:</strong> ${section.energy}</p>`;
        if (section.rhythm)
          sectionsHtml += `<p><strong>Rhythm &amp; Groove:</strong> ${section.rhythm}</p>`;
        if (section.melody_harmony)
          sectionsHtml += `<p><strong>Melody &amp; Harmony:</strong> ${section.melody_harmony}</p>`;
        if (section.transitions)
          sectionsHtml += `<p><strong>Transitions:</strong> ${section.transitions}</p>`;
        sectionsHtml += `</div>`;
      }
    }

    let suggestionsHtml = "";
    if (coachingData!.suggestions?.length > 0) {
      suggestionsHtml += `<h2>What's Next</h2><ul>`;
      for (const suggestion of coachingData!.suggestions) {
        suggestionsHtml += `<li><span class="checkbox">&#9744;</span> ${suggestion.action}`;
        if (suggestion.daw_steps)
          suggestionsHtml += `<div class="sub-detail"><strong>DAW:</strong> ${suggestion.daw_steps}</div>`;
        if (suggestion.impact)
          suggestionsHtml += `<div class="sub-detail"><strong>Impact:</strong> ${suggestion.impact}</div>`;
        suggestionsHtml += `</li>`;
      }
      suggestionsHtml += `</ul>`;
    }

    let strengthsHtml = "";
    if (coachingData!.strengths?.length > 0) {
      strengthsHtml += `<h2>Strengths</h2><ul>`;
      for (const s of coachingData!.strengths) {
        strengthsHtml += `<li>${s}</li>`;
      }
      strengthsHtml += `</ul>`;
    }

    let missingHtml = "";
    if (coachingData!.missing_elements?.length > 0) {
      missingHtml += `<h2>Missing Elements</h2><ul>`;
      for (const m of coachingData!.missing_elements) {
        missingHtml += `<li>${m}</li>`;
      }
      missingHtml += `</ul>`;
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Leetrack Coaching Notes — ${trackName}</title>
  <style>
    @media print {
      body { margin: 1cm; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      color: #1a1a2e;
      line-height: 1.6;
      max-width: 780px;
      margin: 0 auto;
      padding: 24px 32px;
      background: #ffffff;
    }
    .brand-header {
      border-bottom: 2px solid #0496ff;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      align-items: baseline;
      gap: 12px;
    }
    .brand-name {
      font-size: 18px;
      font-variant: small-caps;
      font-weight: 800;
      color: #0b132b;
      letter-spacing: 0.12em;
    }
    .brand-subtitle {
      font-size: 12px;
      color: #6b7280;
      font-weight: 400;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px 16px;
      background: #f8f9fc;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 24px;
    }
    .meta-item label {
      display: block;
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #9ca3af;
      margin-bottom: 2px;
    }
    .meta-item span {
      font-size: 13px;
      font-weight: 600;
      color: #0b132b;
    }
    .score-badge {
      display: inline-block;
      background: #0496ff;
      color: #ffffff;
      font-size: 12px;
      font-weight: 800;
      padding: 2px 10px;
      border-radius: 999px;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      color: #0b132b;
      margin: 0 0 4px 0;
    }
    h2 {
      font-size: 14px;
      font-weight: 700;
      color: #0496ff;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin: 28px 0 10px 0;
      padding-bottom: 4px;
      border-bottom: 1px solid #e5e7eb;
    }
    h3 {
      font-size: 13px;
      font-weight: 700;
      color: #0b132b;
      margin: 0 0 6px 0;
    }
    .timestamp {
      font-size: 11px;
      font-weight: 400;
      color: #9ca3af;
    }
    .section-card {
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 12px;
      background: #fafafa;
    }
    .section-card p {
      margin: 4px 0;
      font-size: 12.5px;
    }
    .overall-summary {
      background: #f0f7ff;
      border-left: 3px solid #0496ff;
      border-radius: 0 6px 6px 0;
      padding: 10px 14px;
      margin-bottom: 4px;
      font-size: 13px;
      color: #1a1a2e;
    }
    ul {
      padding-left: 18px;
      margin: 6px 0;
    }
    li {
      margin-bottom: 6px;
      font-size: 12.5px;
    }
    .checkbox {
      font-size: 14px;
      margin-right: 6px;
      color: #0496ff;
    }
    .sub-detail {
      padding-left: 20px;
      font-size: 11.5px;
      color: #6b7280;
      margin-top: 2px;
    }
    .footer {
      margin-top: 36px;
      padding-top: 10px;
      border-top: 1px solid #e5e7eb;
      font-size: 10px;
      color: #9ca3af;
      text-align: right;
    }
  </style>
</head>
<body>
  <div class="brand-header">
    <span class="brand-name">Leetrack</span>
    <span class="brand-subtitle">AI Music Production Coach — Coaching Notes</span>
  </div>

  <h1>${trackName}</h1>

  <div class="meta-grid">
    <div class="meta-item">
      <label>DAW</label>
      <span>${daw || "Not specified"}</span>
    </div>
    <div class="meta-item">
      <label>Genre</label>
      <span>${genre || "Not specified"}</span>
    </div>
    <div class="meta-item">
      <label>BPM</label>
      <span>${bpm ?? "—"}</span>
    </div>
    <div class="meta-item">
      <label>Key</label>
      <span>${musicalKey || "—"}</span>
    </div>
    <div class="meta-item">
      <label>Date</label>
      <span>${dateStr}</span>
    </div>
    <div class="meta-item">
      <label>Completion Score</label>
      <span class="score-badge">${completionScore}%</span>
    </div>
  </div>

  <h2>Overall Summary</h2>
  <div class="overall-summary">${coachingData!.overall_summary || "No summary available."}</div>

  ${sectionsHtml}
  ${suggestionsHtml}
  ${strengthsHtml}
  ${missingHtml}

  <div class="footer">Generated by Leetrack &mdash; leetrack.com &mdash; Session ${sessionId.slice(0, 8)}</div>
</body>
</html>`;

    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.print();
  };

  return (
    <div className="border-t border-border-subtle bg-background/80 backdrop-blur-xl px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        {/* Export Notes (Markdown) */}
        <button
          onClick={handleExportNotes}
          disabled={!coachingData}
          className="flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-surface/80 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download className="w-3.5 h-3.5" />
          Export Notes
        </button>

        {/* Export PDF */}
        <button
          onClick={handleExportPDF}
          disabled={!coachingData}
          className="flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-surface/80 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FileText className="w-3.5 h-3.5" />
          Export PDF
        </button>

        {/* Re-upload */}
        <Link
          href="/app/new"
          className="flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-surface/80"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Re-upload New Version
        </Link>

        {/* Share — future feature */}
        <button
          disabled
          title="Coming soon — share your coaching session with a collaborator"
          className="flex items-center gap-2 text-xs font-semibold text-muted/40 cursor-not-allowed px-3 py-2 rounded-lg"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share
          <span className="text-[9px] bg-surface border border-border-subtle px-1.5 py-0.5 rounded-full">
            Soon
          </span>
        </button>
      </div>
    </div>
  );
}
