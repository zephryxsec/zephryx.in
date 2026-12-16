/**
 * Single source of truth for identity, links and metadata.
 * Nothing else in the app should hardcode a handle or an email address.
 */

export const SITE = {
  /**
   * `name` is the brand and stays the handle — it is the wordmark, the page
   * titles and the terminal prompt, and renaming it would throw away the
   * recognition the handle already has.
   *
   * The handle is also the author and copyright credit everywhere — the
   * schema.org Person `name`, the footer and the whoami page. No legal name is
   * published on purpose; `aliases` and the `sameAs` social links carry the
   * identity instead.
   */
  name: 'Zephryx',
  aliases: ['Zephryx', 'Zeph'],
  handle: 'zephryx',
  /**
   * Three claims, deliberately kept apart.
   *
   * `craft` is what this site is *about* and what most of my week goes on —
   * the subject of the writeups and the tools. It leads on
   * titles, social cards and the footer, because that is what a reader is
   * here for.
   *
   * `role` is the title I present under. It backs the structured-data
   * jobTitle and the social-card alt text.
   *
   * `dayJob` is who signs the cheque. It appears exactly twice — the id card
   * on /whoami and the terminal's `day job` line — and is never promoted
   * above the craft. It is an employment fact, not the subject of this site,
   * so nothing here should read as though the SOC is what I mostly do.
   */
  craft: 'Ethical Hacker & Penetration Tester',
  role: 'Ethical Hacker & Penetration Tester',
  dayJob: 'SOC Analyst & Threat Hunter',
  subrole: 'Offensive Security Researcher',
  domain: 'zephryx.in',
  url: 'https://zephryx.in',
  tagline: "I break into things for a living, and write up exactly how — dead ends included.",
  description:
    "I'm Zephryx — a penetration tester and security researcher. This is where I post the research, the boxes I break, the Active Directory attack paths I chase, and the detection rules that come out of them.",
  locale: 'en_IN',
} as const;

export type SocialLink = {
  id: string;
  label: string;
  handle: string;
  href: string;
  blurb: string;
  /** Simple-icons style path, drawn at 24x24. */
  icon: string;
  accent: string;
};

export const SOCIALS: SocialLink[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@zephryxacademy',
    href: 'https://www.youtube.com/@zephryxacademy',
    blurb: "Long-form videos when I actually finish editing them — box walkthroughs, mostly.",
    accent: '#ff0033',
    icon: 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z',
  },
  {
    id: 'instagram',
    label: 'Instagram Personal',
    handle: '@zephryx.sec',
    href: 'https://www.instagram.com/zephryx.sec',
    blurb: "The non-work stuff. Desk setup, conference trips, occasionally my face.",
    accent: '#e1306c',
    icon: 'M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2ZM12 0C8.7 0 8.3 0 7 .1 5.7.1 4.8.3 4.1.6c-.8.3-1.4.7-2.1 1.4C1.3 2.7.9 3.3.6 4.1.3 4.8.1 5.7.1 7 0 8.3 0 8.7 0 12s0 3.7.1 5c0 1.3.2 2.2.5 2.9.3.8.7 1.4 1.4 2.1.7.7 1.3 1.1 2.1 1.4.7.3 1.6.5 2.9.5 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3 0 2.2-.2 2.9-.5.8-.3 1.4-.7 2.1-1.4.7-.7 1.1-1.3 1.4-2.1.3-.7.5-1.6.5-2.9.1-1.3.1-1.7.1-5s0-3.7-.1-5c0-1.3-.2-2.2-.5-2.9-.3-.8-.7-1.4-1.4-2.1C21.3 1.3 20.7.9 19.9.6 19.2.3 18.3.1 17 .1 15.7 0 15.3 0 12 0Zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.8-10.4a1.4 1.4 0 1 1-2.9 0 1.4 1.4 0 0 1 2.9 0Z',
  },
  {
    id: 'instagram-academy',
    label: 'Instagram Academy',
    handle: '@zephryx.academy',
    href: 'https://www.instagram.com/zephryx.academy',
    blurb: "Short-form training clips and cheatsheet drops from the Academy.",
    accent: '#e1306c',
    icon: 'M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2ZM12 0C8.7 0 8.3 0 7 .1 5.7.1 4.8.3 4.1.6c-.8.3-1.4.7-2.1 1.4C1.3 2.7.9 3.3.6 4.1.3 4.8.1 5.7.1 7 0 8.3 0 8.7 0 12s0 3.7.1 5c0 1.3.2 2.2.5 2.9.3.8.7 1.4 1.4 2.1.7.7 1.3 1.1 2.1 1.4.7.3 1.6.5 2.9.5 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3 0 2.2-.2 2.9-.5.8-.3 1.4-.7 2.1-1.4.7-.7 1.1-1.3 1.4-2.1.3-.7.5-1.6.5-2.9.1-1.3.1-1.7.1-5s0-3.7-.1-5c0-1.3-.2-2.2-.5-2.9-.3-.8-.7-1.4-1.4-2.1C21.3 1.3 20.7.9 19.9.6 19.2.3 18.3.1 17 .1 15.7 0 15.3 0 12 0Zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.8-10.4a1.4 1.4 0 1 1-2.9 0 1.4 1.4 0 0 1 2.9 0Z',
  },
  {
    id: 'x',
    label: 'X / Twitter',
    handle: '@zephryxsec',
    href: 'https://x.com/zephryxsec',
    blurb: "I end up posting most of my in-progress notes here before they turn into a full writeup.",
    accent: '#e7e9ea',
    icon: 'M18.9 1.2h3.7l-8.1 9.2 9.5 12.4h-7.4l-5.8-7.6-6.7 7.6H.4l8.6-9.9L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.4h2L6.5 3.3H4.4l13.2 17.3Z',
  },
  {
    id: 'threads',
    label: 'Threads',
    handle: '@zephryx.academy',
    href: 'https://www.threads.com/@zephryx.academy',
    blurb: "Shorter, rougher notes than X gets — half of it is just \"today I learned.\"",
    accent: '#f0f6fc',
    icon: 'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z',
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: '@zephryxsec',
    href: 'https://github.com/zephryxsec',
    blurb: "Where the actual code lives — tools I've built, PoCs, and the Sigma rules from this site.",
    accent: '#f0f6fc',
    icon: 'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.2 1.9 1.2 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z',
  },
  {
    id: 'medium',
    label: 'Medium',
    handle: '@zephryxsec',
    href: 'https://medium.com/@zephryxsec',
    blurb: "Longer-form writing that outgrew a site post — same research, more room to explain the reasoning.",
    accent: '#f0f6fc',
    icon: 'M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12ZM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12Z',
  },
  {
    id: 'tryhackme',
    label: 'TryHackMe',
    handle: 'zephryx',
    href: 'https://tryhackme.com/p/zephryx',
    blurb: "Rooms, rank, and badges — receipts if you want proof I actually do this and not just write about it.",
    accent: '#c6002b',
    icon: 'M10.705 0C7.54 0 4.902 2.285 4.349 5.291a4.525 4.525 0 0 0-4.107 4.5 4.525 4.525 0 0 0 4.52 4.52h6.761a.625.625 0 1 0 0-1.25H4.761a3.273 3.273 0 0 1-3.27-3.27A3.273 3.273 0 0 1 6.59 7.08a.625.625 0 0 0 .7-1.035 4.488 4.488 0 0 0-1.68-.69 5.223 5.223 0 0 1 5.096-4.104 5.221 5.221 0 0 1 5.174 4.57 4.489 4.489 0 0 0-.488.305.625.625 0 1 0 .731 1.013 3.245 3.245 0 0 1 1.912-.616 3.278 3.278 0 0 1 3.203 2.61.625.625 0 0 0 1.225-.251 4.533 4.533 0 0 0-4.428-3.61 4.54 4.54 0 0 0-.958.105C16.556 2.328 13.9 0 10.705 0zm5.192 10.64a.925.925 0 0 0-.462.108.913.913 0 0 0-.313.29 1.27 1.27 0 0 0-.175.427 2.39 2.39 0 0 0-.054.514c0 .181.018.353.054.517.036.164.095.307.175.43a.899.899 0 0 0 .313.297c.127.073.281.11.462.11.18 0 .334-.037.46-.11a.897.897 0 0 0 .309-.296c.08-.124.137-.267.173-.431.036-.164.054-.336.054-.517 0-.18-.018-.352-.054-.514a1.271 1.271 0 0 0-.173-.426.901.901 0 0 0-.309-.291.917.917 0 0 0-.46-.108zm6.486 0a.925.925 0 0 0-.462.108.913.913 0 0 0-.313.29 1.27 1.27 0 0 0-.175.427 2.39 2.39 0 0 0-.053.514c0 .181.017.353.053.517.036.164.095.307.175.43a.899.899 0 0 0 .313.297c.127.073.281.11.462.11.18 0 .334-.037.46-.11a.897.897 0 0 0 .31-.296c.078-.124.136-.267.172-.431.036-.164.054-.336.054-.517 0-.18-.018-.352-.054-.514a1.271 1.271 0 0 0-.173-.426.901.901 0 0 0-.308-.291.916.916 0 0 0-.461-.108zm-8.537.068l-.84.618.313.43.476-.368v1.877h.603v-2.557zm6.486 0l-.841.618.314.43.477-.368v1.877h.603v-2.557zm-4.435.445c.08 0 .143.028.193.084.05.057.087.127.114.21.026.083.044.173.054.269a2.541 2.541 0 0 1 0 .533c-.01.097-.028.187-.054.27a.584.584 0 0 1-.114.21.243.243 0 0 1-.193.085.248.248 0 0 1-.195-.086.584.584 0 0 1-.118-.209 1.245 1.245 0 0 1-.056-.27 2.645 2.645 0 0 1 0-.533c.01-.096.029-.186.056-.27a.583.583 0 0 1 .118-.209.25.25 0 0 1 .195-.084zm6.486 0c.08 0 .144.028.193.084.05.057.087.127.114.21.027.083.044.173.054.269a2.541 2.541 0 0 1 0 .533c-.01.097-.027.187-.054.27a.584.584 0 0 1-.114.21.243.243 0 0 1-.193.085.249.249 0 0 1-.195-.086.581.581 0 0 1-.117-.209 1.245 1.245 0 0 1-.056-.27 2.642 2.642 0 0 1 0-.533c.01-.096.028-.186.056-.27a.58.58 0 0 1 .117-.209.25.25 0 0 1 .195-.084zm-2.191 3.51a.93.93 0 0 0-.463.109.908.908 0 0 0-.312.291c-.08.122-.139.263-.175.426a2.383 2.383 0 0 0-.054.514c0 .18.018.353.054.516.036.164.094.308.175.432a.91.91 0 0 0 .312.296.92.92 0 0 0 .463.11c.18 0 .333-.037.46-.11a.892.892 0 0 0 .308-.296 1.32 1.32 0 0 0 .174-.432c.036-.163.054-.335.054-.516 0-.18-.018-.352-.054-.514a1.274 1.274 0 0 0-.174-.426.89.89 0 0 0-.309-.291.918.918 0 0 0-.46-.108zm-6.402.07l-.841.617.314.43.476-.369v1.878h.604v-2.557zm2.125 0l-.841.617.314.43.477-.369v1.878h.603v-2.557zm2.116 0l-.84.617.313.43.477-.369v1.878h.603v-2.557zm2.16.443c.08 0 .144.028.194.085a.605.605 0 0 1 .114.21c.026.083.044.172.053.269a2.639 2.639 0 0 1 0 .532 1.28 1.28 0 0 1-.053.27.585.585 0 0 1-.114.21.244.244 0 0 1-.193.085.25.25 0 0 1-.196-.085.589.589 0 0 1-.117-.21 1.245 1.245 0 0 1-.056-.27 2.597 2.597 0 0 1 0-.532c.01-.097.028-.186.056-.27a.589.589 0 0 1 .117-.209.249.249 0 0 1 .196-.085zm-6.729 3.073a.676.676 0 0 0-.335.078.661.661 0 0 0-.227.211.91.91 0 0 0-.127.31c-.027.118-.04.242-.04.373s.013.256.04.375a.93.93 0 0 0 .127.313.65.65 0 0 0 .227.215c.092.053.204.08.335.08a.655.655 0 0 0 .334-.08.65.65 0 0 0 .225-.215c.057-.09.1-.194.125-.313a1.75 1.75 0 0 0 .04-.375c0-.13-.014-.255-.04-.373a.931.931 0 0 0-.125-.31.658.658 0 0 0-.225-.21.667.667 0 0 0-.334-.08zm3.086 0a.675.675 0 0 0-.336.078.661.661 0 0 0-.226.211.907.907 0 0 0-.127.31 1.69 1.69 0 0 0-.04.373c0 .131.013.256.04.375a.928.928 0 0 0 .127.313c.058.09.134.162.226.215.093.053.205.08.336.08a.655.655 0 0 0 .334-.08.65.65 0 0 0 .224-.215c.058-.09.1-.194.126-.313a1.752 1.752 0 0 0 0-.748.94.94 0 0 0-.126-.31.657.657 0 0 0-.224-.21.667.667 0 0 0-.334-.08zm5.108 0a.675.675 0 0 0-.336.078.661.661 0 0 0-.226.211.91.91 0 0 0-.127.31c-.027.118-.04.242-.04.373s.013.256.04.375a.931.931 0 0 0 .127.313c.058.09.134.162.226.215.093.053.205.08.336.08.13 0 .243-.027.334-.08a.65.65 0 0 0 .224-.215c.058-.09.1-.194.126-.313a1.75 1.75 0 0 0 .04-.375c0-.13-.014-.255-.04-.373a.943.943 0 0 0-.126-.31.657.657 0 0 0-.224-.21.668.668 0 0 0-.334-.08zm-6.658.05l-.61.448.227.311.346-.266v1.362h.438v-1.856zm3.068 0l-.61.448.227.311.346-.266v1.362h.438v-1.856zm5.108 0l-.611.448.228.311.346-.266v1.362h.438v-1.856zm-9.712.322c.058 0 .105.02.14.062a.421.421 0 0 1 .083.151.96.96 0 0 1 .04.196 1.932 1.932 0 0 1 0 .386.954.954 0 0 1-.04.197.421.421 0 0 1-.083.152.176.176 0 0 1-.14.061.18.18 0 0 1-.141-.06.427.427 0 0 1-.085-.153.887.887 0 0 1-.041-.197 1.96 1.96 0 0 1 0-.386.893.893 0 0 1 .04-.196.42.42 0 0 1 .086-.151.181.181 0 0 1 .141-.062zm3.086 0c.058 0 .104.02.14.062a.421.421 0 0 1 .082.151.94.94 0 0 1 .04.196 1.906 1.906 0 0 1 0 .386.93.93 0 0 1-.04.197.421.421 0 0 1-.082.152.176.176 0 0 1-.14.061.18.18 0 0 1-.141-.06.42.42 0 0 1-.086-.153.846.846 0 0 1-.04-.197 1.965 1.965 0 0 1-.011-.195c0-.057.004-.121.01-.191a.849.849 0 0 1 .041-.196.42.42 0 0 1 .086-.151.182.182 0 0 1 .141-.062zm5.108 0c.058 0 .104.02.14.062a.421.421 0 0 1 .082.151.92.92 0 0 1 .04.196 1.963 1.963 0 0 1 0 .386.943.943 0 0 1-.04.197.421.421 0 0 1-.082.152.177.177 0 0 1-.14.061.18.18 0 0 1-.142-.06.437.437 0 0 1-.085-.153.95.95 0 0 1-.04-.197 1.965 1.965 0 0 1-.011-.195c0-.057.004-.121.01-.191a.959.959 0 0 1 .04-.196.47.47 0 0 1 .086-.151.181.181 0 0 1 .142-.062zm-1.684 1.814a.675.675 0 0 0-.336.079.66.66 0 0 0-.227.21.91.91 0 0 0-.127.31 1.731 1.731 0 0 0 0 .748.939.939 0 0 0 .127.314c.059.09.134.162.227.215.093.053.205.08.336.08a.66.66 0 0 0 .334-.08.648.648 0 0 0 .224-.215c.058-.09.1-.195.126-.314a1.737 1.737 0 0 0-.001-.747.928.928 0 0 0-.125-.31.65.65 0 0 0-.224-.211.668.668 0 0 0-.334-.079zm3.063 0a.676.676 0 0 0-.336.079.664.664 0 0 0-.227.21.906.906 0 0 0-.127.31 1.74 1.74 0 0 0 0 .748.936.936 0 0 0 .127.314.66.66 0 0 0 .227.215c.092.053.204.08.336.08a.654.654 0 0 0 .334-.08.648.648 0 0 0 .223-.215c.058-.09.1-.195.126-.314a1.74 1.74 0 0 0 0-.747.928.928 0 0 0-.126-.31.65.65 0 0 0-.223-.211.666.666 0 0 0-.334-.079zm-1.545.05l-.611.448.228.312.346-.267v1.363h.438v-1.856zm-1.518.323c.057 0 .104.02.14.061a.42.42 0 0 1 .082.152.91.91 0 0 1 .04.195 1.966 1.966 0 0 1 0 .387.951.951 0 0 1-.04.197.421.421 0 0 1-.082.152.177.177 0 0 1-.14.06.18.18 0 0 1-.142-.06.428.428 0 0 1-.085-.152.914.914 0 0 1-.04-.197 1.96 1.96 0 0 1-.011-.195c0-.058.003-.122.01-.192a.923.923 0 0 1 .041-.195c.02-.06.048-.11.085-.152a.181.181 0 0 1 .142-.061zm3.063 0c.057 0 .104.02.14.061a.42.42 0 0 1 .082.152.94.94 0 0 1 .04.195 1.91 1.91 0 0 1 0 .387.93.93 0 0 1-.04.197.422.422 0 0 1-.083.152.175.175 0 0 1-.14.06.18.18 0 0 1-.141-.06.423.423 0 0 1-.085-.152.907.907 0 0 1-.04-.197 1.95 1.95 0 0 1 0-.387.915.915 0 0 1 .04-.195c.02-.06.048-.11.085-.152a.182.182 0 0 1 .142-.061zm-9.713.185a.465.465 0 0 0-.232.055.456.456 0 0 0-.157.146.627.627 0 0 0-.089.215 1.168 1.168 0 0 0-.027.259c0 .09.009.177.027.26a.648.648 0 0 0 .089.216c.04.063.093.112.157.149a.459.459 0 0 0 .232.056c.09 0 .168-.02.231-.056a.45.45 0 0 0 .156-.149.67.67 0 0 0 .087-.217 1.218 1.218 0 0 0 0-.518.647.647 0 0 0-.087-.215.448.448 0 0 0-.156-.146.458.458 0 0 0-.23-.055zm1.052.035l-.423.31.158.217.24-.185v.944h.303v-1.286zm-1.052.224c.04 0 .073.014.097.042a.284.284 0 0 1 .057.105.69.69 0 0 1 .028.136c.004.049.007.092.007.133 0 .04-.003.086-.007.135a.684.684 0 0 1-.028.136.285.285 0 0 1-.057.105.123.123 0 0 1-.097.043.125.125 0 0 1-.098-.043.298.298 0 0 1-.059-.105.612.612 0 0 1-.028-.136 1.39 1.39 0 0 1 0-.268.62.62 0 0 1 .028-.136.297.297 0 0 1 .06-.105.125.125 0 0 1 .097-.042zm3.775 1.394a.463.463 0 0 0-.232.054.452.452 0 0 0-.157.146.621.621 0 0 0-.088.214 1.19 1.19 0 0 0 0 .519.641.641 0 0 0 .088.217.46.46 0 0 0 .157.15.458.458 0 0 0 .232.054.454.454 0 0 0 .232-.055.45.45 0 0 0 .155-.149.664.664 0 0 0 .087-.217 1.189 1.189 0 0 0 0-.519.642.642 0 0 0-.087-.214.446.446 0 0 0-.155-.146.459.459 0 0 0-.232-.054zm1.052.034l-.423.31.158.216.24-.185v.945h.303V22.68zm-1.052.223c.04 0 .073.014.098.043a.3.3 0 0 1 .057.105.643.643 0 0 1 .027.135 1.31 1.31 0 0 1 0 .268.654.654 0 0 1-.027.137.307.307 0 0 1-.057.105.124.124 0 0 1-.098.042.125.125 0 0 1-.098-.042.293.293 0 0 1-.059-.105.618.618 0 0 1-.028-.137 1.364 1.364 0 0 1 0-.268.612.612 0 0 1 .028-.135.287.287 0 0 1 .06-.105.123.123 0 0 1 .097-.043z',
  },
  {
    id: 'hackthebox',
    label: 'HackTheBox',
    handle: 'zephryx',
    href: 'https://profile.hackthebox.com/profile/01a01c0d-96cc-7136-8160-fe54d9ff1c52',
    blurb: "Boxes, ranks, and challenges — the other half of the CTF receipts.",
    accent: '#9fef00',
    icon: 'm22.5106 6.4566.0008-.0123a.888.888 0 0 0-.2717-.6384c-.0084-.0084-.018-.0155-.0267-.0235-.0186-.0166-.0371-.0333-.0572-.0484-.0193-.0147-.04-.0276-.0607-.0406-.0096-.006-.0182-.0131-.0281-.0188L12.4576.1266a.891.891 0 0 0-.9223.0043L1.933 5.6744c-.0107.0062-.0203.014-.0307.0205-.0073.0047-.015.008-.0223.0128-.007.0047-.013.0106-.02.0155a.8769.8769 0 0 0-.147.1333l-.0026.003a.8872.8872 0 0 0-.2218.5847l.0009.014c-.0002.0088-.0015.0176-.0015.0264v11.0708c0 .3277.1802.6288.469.7836l9.5986 5.5417c.0076.0044.0158.0075.0236.0117a.8754.8754 0 0 0 .166.0687c.0134.004.0266.0083.0401.0117a.8793.8793 0 0 0 .072.0142c.0117.0019.0232.0045.0349.006a.835.835 0 0 0 .2157 0c.0117-.0015.0232-.0041.0348-.006a.9.9 0 0 0 .072-.0142c.0135-.0034.0267-.0077.04-.0117a.895.895 0 0 0 .0646-.0217.9134.9134 0 0 0 .1015-.047c.0078-.0042.016-.0072.0236-.0117l9.5986-5.5417a.8888.8888 0 0 0 .469-.7836V6.4779c0-.0071-.0012-.0142-.0014-.0213zM5.2543 6.0822l6.5367-3.774a.4182.4182 0 0 1 .4182 0l6.5366 3.774a.4182.4182 0 0 1 0 .7243l-6.5367 3.774a.4182.4182 0 0 1-.4182 0l-6.5366-3.774a.4182.4182 0 0 1 0-.7243zm5.6134 14.3449a.4172.4172 0 0 1-.626.3613L3.718 17.0218a.4173.4173 0 0 1-.2086-.3613V9.1279a.4172.4172 0 0 1 .6258-.3613l6.524 3.7666a.4172.4172 0 0 1 .2086.3614v7.5325zm9.623-3.7666a.4173.4173 0 0 1-.2086.3613l-6.5239 3.7666a.4172.4172 0 0 1-.6259-.3613v-7.5325c0-.149.0796-.2868.2087-.3614l6.5239-3.7666a.4172.4172 0 0 1 .6258.3613v7.5326z',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: '/in/zephryx',
    href: 'https://www.linkedin.com/in/zephryx/',
    blurb: "The boring-but-necessary one — work history, and how to reach me if it's actually business.",
    accent: '#0a66c2',
    icon: 'M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1a3.8 3.8 0 0 1 3.4-1.9c3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm1.8 13H3.5V9h3.6v11.4ZM22.2 0H1.8A1.8 1.8 0 0 0 0 1.8v20.4C0 23.2.8 24 1.8 24h20.4c1 0 1.8-.8 1.8-1.8V1.8c0-1-.8-1.8-1.8-1.8Z',
  },
  {
    id: 'mastodon',
    label: 'Mastodon',
    handle: '@zephryx',
    href: 'https://mastodon.social/@zephryx',
    blurb: "Where the actual infosec community hangs out — most of my raw thoughts land here first.",
    accent: '#6364ff',
    icon: 'M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.837 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.523.363 3.084.546 4.65.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.34V9.396c0-1.133-.477-1.708-1.431-1.708-1.053 0-1.582.68-1.582 2.022v2.929h-2.327v-2.93c0-1.34-.529-2.021-1.582-2.021-.954 0-1.43.575-1.43 1.708v5.112H6.487V9.211c0-1.133.288-2.033.867-2.699.596-.666 1.377-1.008 2.345-1.008 1.12 0 1.967.43 2.529 1.29l.545.915.546-.915c.562-.86 1.41-1.29 2.529-1.29.968 0 1.749.342 2.345 1.008.579.666.867 1.566.867 2.699z',
  },
];

export type MailBox = {
  address: string;
  purpose: string;
  detail: string;
  pgp: boolean;
};

export const MAILBOXES: MailBox[] = [
  {
    address: 'contact@zephryx.in',
    purpose: 'General',
    detail: "Engagement inquiries, collabs, speaking, press — the normal stuff.",
    pgp: false,
  },
  {
    address: 'services@zephryx.in',
    purpose: 'Disclosure',
    detail: "Found something? This is the address. Please encrypt anything sensitive before you send it.",
    pgp: true,
  },
  {
    address: 'support@zephryx.in',
    purpose: 'Support',
    detail: "Questions about a tool, a writeup, or something I published that didn't make sense.",
    pgp: false,
  },
];

/**
 * Where vulnerability reports go. Read from MAILBOXES so the security page, the
 * handshake page and security.txt's text all name one address.
 * (public/.well-known/security.txt is a static file and has to be kept in step by hand.)
 */
const disclosure = MAILBOXES.find((m) => m.purpose === 'Disclosure');
if (!disclosure) throw new Error('MAILBOXES has no Disclosure entry');
export const DISCLOSURE_ADDRESS: string = disclosure.address;

/**
 * Primary navigation.
 *
 * `label` is the plain word — it has to tell a first-time visitor where the
 * link goes without them having to guess. `cmd` is the terminal name for the
 * same destination, rendered in the dim slot beside it on every surface, so
 * the voice stays and the meaning arrives first.
 *
 * `primary` marks the destinations that earn a slot in the desktop top bar.
 * Everything else is one tap away in the mobile drawer and the footer — but
 * the drawer is mobile-only, so a page demoted here needs a cross-link from
 * the content that relates to it or the footer becomes its only way in on
 * desktop. Techniques has those (home, the Detections index, every detection).
 * Search is demoted for the same reason it is always reachable: the nav
 * renders it as a dedicated icon button beside the theme toggle, and every
 * content index links into it, so a seventh word in the bar would be
 * redundant.
 *
 * `external` marks a link to a different origin (a sibling site, not a page
 * on this one) — rendered as a plain anchor opened in a new tab, same as
 * `FOOTER_LINKS`, so it never enters client-side routing and never carries a
 * reader away from whatever they were reading.
 */
/**
 * Whether the pentest business is taking work. `false` hides the Services nav
 * entry and the homepage's Services card, swaps the availability badge (page
 * and OG image) and drops the services-oriented CTA copy. `true` restores all
 * of it. Read at build time — it's a static export, so flipping it means a
 * rebuild and redeploy.
 */
export const SERVICES_OPEN = false;

export const NAV = [
  { href: '/', label: 'Home', cmd: '~', primary: false, external: false },
  { href: '/whoami/', label: 'About', cmd: 'whoami', primary: true, external: false },
  { href: '/arsenal/', label: 'Tools & CVEs', cmd: 'arsenal', primary: true, external: false },
  {
    href: 'https://writeups.zephryx.in/',
    label: 'Writeups',
    cmd: 'cat',
    primary: true,
    external: true,
  },
  {
    href: 'https://academy.zephryx.in/',
    label: 'Academy',
    cmd: 'train',
    primary: true,
    external: true,
  },
  ...(SERVICES_OPEN
    ? [
        {
          href: 'https://security.zephryx.in/',
          label: 'Services',
          cmd: 'pentest',
          primary: true,
          external: true,
        },
      ]
    : []),
  { href: '/handshake/', label: 'Contact', cmd: 'handshake', primary: true, external: false },
] as const;

/**
 * Secondary destinations: reachable from the footer and the terminal,
 * deliberately kept out of the primary nav so it stays legible.
 *
 * `asset: true` marks a static file that lives outside the router — those must
 * be rendered as a plain anchor, because client-side navigation cannot serve
 * them and would 404 into the app shell.
 *
 * `external: true` marks a link to a different origin (a sibling site, not a
 * file on this one) — also a plain anchor for the same reason, but opened in
 * a new tab so it doesn't carry a reader away from whatever they were reading.
 */
export const FOOTER_LINKS = [
  { href: '/security/', label: 'disclosure policy', asset: false, external: false },
  { href: '/.well-known/security.txt', label: 'security.txt', asset: true, external: false },
  // The feed moved with the writeups and detections it carries. The Worker
  // still 301s /feed.xml for existing subscribers, but a link rendered today
  // should point at where the content actually is rather than take the hop.
  {
    href: 'https://writeups.zephryx.in/feed.xml',
    label: 'rss feed',
    asset: false,
    external: true,
  },
] as const;

/**
 * The rest of the network, for the footer's cross-site block.
 *
 * Each sibling does exactly one job, and this site is the hub that introduces
 * them — so all three are surfaced together rather than one being singled out.
 * The footer used to carry a lone card for the pentest business, which left
 * Academy and the research site reachable only from the top nav.
 *
 * `blurb` is what the site is *for*, in a few words. It exists because a bare
 * hostname makes a reader guess, and three hostnames off the same domain are
 * exactly the case where guessing goes wrong.
 *
 * Unlike `NAV`, this list is not gated by `SERVICES_OPEN`: the footer is a
 * sitemap of the whole network, not an availability claim, and the other
 * three sites (academy, writeups, security) already list each other
 * unconditionally in their own footers. Gating it here just made this site's
 * footer the one inconsistent one — the homepage's `NETWORK_STRIP` card for
 * Services was never gated either.
 */
export const NETWORK = [
  {
    href: 'https://writeups.zephryx.in/',
    host: 'writeups.zephryx.in',
    label: 'Research',
    blurb: 'Writeups, detection rules, and the ATT&CK coverage board.',
  },
  {
    href: 'https://academy.zephryx.in/',
    host: 'academy.zephryx.in',
    label: 'Training',
    blurb: 'Written guides and free cheatsheets.',
  },
  {
    href: 'https://security.zephryx.in/',
    host: 'security.zephryx.in',
    label: 'Services',
    blurb: 'Penetration testing for startups and growing businesses.',
  },
] as const;
