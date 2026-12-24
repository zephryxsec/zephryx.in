/**
 * Released tooling.
 */

import { SOCIALS } from './site';

const GITHUB = SOCIALS.find((s) => s.id === 'github')?.href ?? 'https://github.com/zephryxsec';

export type ToolStatus = 'active' | 'maintained' | 'archived' | 'private';

export type Tool = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  language: string;
  tags: string[];
  status: ToolStatus;
  /** Repository URL, or null for tooling that stays in-house. */
  repo: string | null;
  /** ATT&CK techniques the tool exercises or defends against. */
  techniques: string[];
};

export const TOOLS: Tool[] = [
  {
    id: 'sigmawarden',
    name: 'SigmaWarden',
    tagline: 'Lints a folder of Sigma rules before you ship them',
    description:
      "Built after shipping a rule to the detections page with an empty falsepositives list for the third time. Catches the mistakes that don't break the YAML but mean the rule isn't actually done: unrecognized logsource, a condition referencing a selection you renamed, an ATT&CK tag with a digit transposed. Bundled reference data, no network calls at lint time.",
    language: 'Python',
    tags: ['detection-engineering', 'sigma', 'linter', 'ci'],
    status: 'active',
    repo: `${GITHUB}/SigmaWarden`,
    techniques: [],
  },
];

/** Tools with a real detail page — private/in-house tooling has nothing to show. */
export function getPublicTools(): Tool[] {
  return TOOLS.filter((t) => t.repo !== null);
}

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((t) => t.id === id && t.repo !== null);
}
