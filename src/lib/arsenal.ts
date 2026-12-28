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
  /** Install command, when it isn't a plain clone. */
  install?: string;
  /** A real run, pasted as it was printed. Re-run it before changing a word. */
  run?: { command: string; output: string; note: string };
  /** For a rule pack: rule, ATT&CK id, and what it did on recorded attacks. */
  results?: ReadonlyArray<[rule: string, technique: string, result: string]>;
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
    install: 'pip install sigmawarden',
    run: {
      command: 'sigmawarden lint tests/fixtures',
      output: `tests/fixtures/bad_condition.yml
  error   SW010  condition 'seelction' references 'seelction', which isn't defined in 'detection'

tests/fixtures/bad_logsource.yml
  warning SW005  logsource product 'windowz' isn't in the known reference — check for a typo
  warning SW006  logsource category 'proces_creation' isn't in the known reference — check for a typo
  info    SW012  'falsepositives' is just 'Unknown' — fine as a placeholder, worth revisiting before this ships

tests/fixtures/bad_technique.yml
  error   SW015  tag 'attack.tX003' looks like an ATT&CK technique reference but isn't formatted as attack.tNNNN or attack.tNNNN.NNN
  warning SW016  tag 'attack.t1003.099' — T1003.099 isn't a current ATT&CK technique ID (typo, or it's been deprecated/revoked since this reference was last updated)

tests/fixtures/duplicate_id_b.yml
  error   SW017  'id' 5e9f5f7f-9f9d-4d5e-9f6f-6f9d0a2b31dd is also used by tests/fixtures/duplicate_id_a.yml

tests/fixtures/missing_falsepositives.yml
  warning SW011  missing 'falsepositives'

8 rule(s) across 8 file(s) — 3 error(s), 4 warning(s), 1 info`,
      note:
        "That's a real run, from a clone of the repo, on the broken rules in its test folder. A clean result means a rule is well formed, not that it works: the first DCSync rule in KillChainSigma passed this and could never fire.",
    },
  },
  {
    id: 'killchainsigma',
    name: 'KillChainSigma',
    tagline: 'Seven rules for one Active Directory attack chain',
    // The test results come from the pack's README. Change them there first.
    description:
      'Follows an attacker from the first stolen account to full control of the domain. Each rule lists what can set it off by mistake. Replayed on public attack recordings, every rule fires on at least one recorded attack. Some versions still get past: Kerberoasting with AES tickets, golden tickets made with Rubeus or Impacket, and some remote services and WMI commands.',
    language: 'Sigma',
    tags: ['detection-engineering', 'sigma', 'active-directory'],
    status: 'active',
    repo: `${GITHUB}/KillChainSigma`,
    techniques: ['T1558.003', 'T1558.004', 'T1550.002', 'T1021.002', 'T1047', 'T1003.006', 'T1558.001'],
    results: [
      ['DCSync', 'T1003.006', 'Fires on all 6 events of two recorded attacks. List your own domain controllers first, or it fires on them too'],
      ['WMI Execution', 'T1047', 'Fires, but misses one attack where Windows did not log the parent process'],
      ['Remote Service Creation', 'T1021.002', 'Fires on PsExec and SMBexec, misses some services with made-up names'],
      ['AS-REP Roasting', 'T1558.004', 'Fires on the recorded attack'],
      ['Pass-the-Hash', 'T1550.002', 'Noisy: 76 alerts from 21 recordings, only one labelled pass-the-hash'],
      ['Kerberoasting', 'T1558.003', 'Fires on both recorded attacks: 1 ticket gives a medium alert, 5 services in 5 minutes a high one. Misses AES tickets'],
      ['Golden Ticket', 'T1558.001', 'Fires on all 8 requests in the one recording found, because the domain name is in small letters. Misses tickets from Rubeus and Impacket'],
    ],
  },
];

/** Tools with a real detail page — private/in-house tooling has nothing to show. */
export function getPublicTools(): Tool[] {
  return TOOLS.filter((t) => t.repo !== null);
}

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((t) => t.id === id && t.repo !== null);
}
