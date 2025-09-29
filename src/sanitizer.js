// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const ENTITY_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const UNSAFE_PROTO = /^(javascript|vbscript|data):/i;

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ENTITY_MAP[c]);
}

function unescapeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (!trimmed) return '#';
  let decoded = trimmed;
  try { decoded = decodeURIComponent(trimmed); } catch (_) {}
  // Strip zero-width and soft-hyphen chars before proto check
  if (UNSAFE_PROTO.test(decoded.replace(/[\s​­‌‍﻿]/g, ''))) return '#';
  return trimmed;
}

function buildAttrs(obj) {
  return Object.entries(obj)
    .filter(([, v]) => v != null && v !== false && v !== '')
    .map(([k, v]) => v === true
      ? ` ${escapeHtml(k)}`
      : ` ${escapeHtml(k)}="${escapeHtml(String(v))}"`)
    .join('');
}

module.exports = { escapeHtml, unescapeHtml, sanitizeUrl, buildAttrs };
