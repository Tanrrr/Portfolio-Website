export const PROJECTS = [
  {
    id: "iceiq",
    title: "IceIQ",
    tagline: "Multi-user fantasy sports analytics SaaS",
    description:
      "IceIQ connects to a user's Yahoo Fantasy Hockey or ESPN Fantasy Football leagues and turns them into standings, power rankings, a luck index, performance heatmaps, and auto-generated weekly recaps. The backend is fully serverless: Lambda functions behind API Gateway link each provider, a daily EventBridge cron fans sync jobs out through SQS, and a compute stage publishes analytics into a single DynamoDB table, with dead-letter queues and cleanup on every stage. Clerk handles authentication (email, Google, Apple) and every API call is JWT-authorized and scoped to the user's own leagues.",
    stack: ["React", "Vite", "AWS Lambda", "API Gateway", "SQS", "EventBridge", "DynamoDB", "Clerk", "Yahoo & ESPN APIs"],
    metrics: [
      { label: "Active users", value: "100+" },
      { label: "Monthly infra cost", value: "$0" },
      { label: "Critical flows", value: "Playwright E2E" },
    ],
    live: "https://fantasy.tannerbronson.ca",
    featured: true,
  },
  {
    id: "fhprojections",
    title: "fhprojections",
    tagline: "NHL research database and projection engine",
    description:
      "Every NHL event, shot, shift, player-game and goalie-game since 2010-11, pulled from the public NHL API into DuckDB alongside MoneyPuck's shot data. On top of it sit an out-of-sample expected-goals model, a stat stability study, and rest-of-season projections simulated 2,000 times over each player's real remaining schedule.",
    stack: ["Python", "DuckDB", "pandas", "LightGBM", "SciPy", "NHL API"],
    outcome: "Every season of play-by-play since 2010-11 in one local database, with its own xG model and a backtest that replays past seasons to check the projections.",
    github: "https://github.com/Tanrrr/fhprojections",
    stat: { value: "2,000", label: "season simulations per player" },
  },
  {
    id: "hearth",
    title: "Hearth",
    tagline: "Local smart-home control panel",
    description:
      "A browser control panel that talks to every device in the house directly over the LAN, with no cloud accounts: Rokus, Bluesound speakers, Kasa dimmers, a Govee light, Marantz and Pioneer receivers, and Bond fans and shades, each over its own native protocol. Changes push to the browser live, with presence detection and offline alerts.",
    stack: ["Node.js", "LAN protocols (ECP, BluOS, eISCP, HEOS, UDP)"],
    outcome: "Talks to every device directly over the LAN with no cloud accounts, pushing changes live with presence detection and offline alerts.",
    github: "https://github.com/Tanrrr/Hearth",
    stat: { value: "7", label: "kinds of devices, zero npm dependencies" },
  },
  {
    id: "tanner-server",
    title: "Tanner-Server",
    tagline: "Self-hosted home server and dashboard",
    description:
      "A Debian box running a dozen Dockerized services (media, photos, password manager, DNS ad-blocking, game servers) behind Caddy and Tailscale, with uptime monitoring that alerts to Discord and a custom dashboard reading live GPU, drive and per-app load.",
    stack: ["Debian", "Docker", "Caddy", "Tailscale", "Uptime Kuma", "Glances"],
    outcome: "Dockerized behind Caddy and Tailscale, with uptime alerts to Discord and a custom dashboard reading live GPU, drive and per-app load.",
    github: "https://github.com/Tanrrr/Tanner-Server",
    stat: { value: "12", label: "self-hosted services" },
  },
  {
    id: "draftnight",
    title: "DraftNight",
    tagline: "Fantasy draft lottery platform",
    description:
      "A Next.js app that runs fantasy league draft lotteries with animated ball-draw results. Supabase handles auth and data with row-level security enforcing that league members can only see and act on their own league's data, backed by a full unit, integration, and Playwright E2E test suite.",
    stack: ["Next.js", "TypeScript", "Supabase", "Playwright"],
    outcome: "Full unit/integration/E2E coverage with Supabase RLS-enforced multi-tenant security.",
    github: "https://github.com/Tanrrr/DraftNight",
  },
  {
    id: "fantasytracker",
    title: "FantasyTracker",
    tagline: "Fantasy hockey stat visualizer",
    description:
      "A Python pipeline that pulls a season of Yahoo Fantasy Hockey data and turns it into shareable infographics — seasonal awards, stat leaderboards, and visual recaps generated automatically with pandas and matplotlib.",
    stack: ["Python", "pandas", "matplotlib", "Pillow"],
    outcome: "Automates a season's worth of league stats into ready-to-share visual recaps.",
    github: "https://github.com/Tanrrr/FantasyTracker",
  },
  {
    id: "chadgpt",
    title: "ChadGPT",
    tagline: "Local LLM chat app",
    description:
      "A self-hosted chat interface for a locally-running LLM (llama.cpp), with a FastAPI backend, streaming responses, and optional live web search grounding.",
    stack: ["Python", "FastAPI", "llama.cpp"],
    outcome: "Full chat experience — streaming, history, optional web search — running entirely on local infrastructure.",
    github: "https://github.com/Tanrrr/ChadGPT",
  },
];
