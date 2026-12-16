#!/usr/bin/env python3
"""Build the editable LaTeX and PDF for each application."""
from dataclasses import dataclass
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
GITHUB = "https://github.com/Vidit-01/"


@dataclass(frozen=True)
class Entry:
    title: str
    detail: str
    bullets: tuple[str, ...]
    url: str = ""


def project(title, detail, repo, *bullets):
    return Entry(title, detail, bullets, GITHUB + repo)


runtime = project(
    "Language Model Stack — Qwen3 Inference and Tool Use", "Python, PyTorch", "language-model-stack",
    "Built a token-level Qwen3 decoder with KV caching and a sampler interface for greedy, beam, nucleus, min-p, and locally typical decoding.",
    "Implemented a tool loop that pauses on a tool request, appends the result, and resumes decoding with the existing cache.",
    "Trained a separate 50M-parameter decoder from scratch using custom BPE, rotary embeddings, grouped-query attention, and a SwiGLU mixture of experts.",
)
runtime_short = Entry(runtime.title, runtime.detail, runtime.bullets[:2], runtime.url)
drift = project(
    "API Drift Agent", "Python, FastAPI, OpenAPI", "api-drift-agent",
    "Published a Python CLI that compares OpenAPI 3.x contracts against FastAPI routes and Pydantic schemas, including required fields, nullability, and status codes.",
    "Designed stable issue IDs, JSON output, and exit codes for CI. Added fixtures and tests for contract mismatches.",
    "Kept mismatch detection deterministic and added optional LangChain explanations and patch previews.",
)
drift_ci = Entry(drift.title, drift.detail, drift.bullets[:2], drift.url)
geom = Entry(
    "Representation Geometry", "PyTorch, Hugging Face",
    (
        "Published a model-agnostic Python library that captures activations using configurable hooks and estimates covariance in bounded memory.",
        "Implemented participation ratio, effective rank, linear CKA, and SVD metrics with reusable JSON and CSV outputs.",
        "Added tests for covariance estimation, metric correctness, and serialization so comparisons can be rerun across models.",
    ),
    "https://pypi.org/project/representation-geometry/",
)
geom_short = Entry(geom.title, geom.detail, geom.bullets[:2], geom.url)
attention = project(
    "Attention Geometry and Training Dynamics", "PyTorch, Experiment Design", "attention-geometry-dynamics",
    "Instrumented a 4M-parameter GPT-style model with 18 metrics over 87 epochs, including attention entropy, query/key participation ratios, and weight spectra.",
    "Logged per-epoch JSONL and produced plots that distinguish changes in attention logits from changes after softmax.",
)
aria = project(
    "Aria — Voice and WhatsApp Counseling", "LiveKit, Gemini, React", "aria-voice-agent",
    "Co-built a counseling prototype with a LiveKit/Gemini Realtime voice agent and a WhatsApp assistant that retrieves from a shared knowledge base.",
    "Connected the agent workflows to student and admin dashboards for session reporting, lead triage, and document review.",
    "Used FastAPI, React, and Supabase to connect the voice, messaging, and dashboard components.",
)
aria_short = Entry(aria.title, aria.detail, aria.bullets[:2], aria.url)
aria_web = Entry(aria.title, "React, FastAPI, Supabase", (
    "Co-built student and admin web apps for profile management, document review, and session reporting.",
    "Integrated React dashboard flows with FastAPI services and Supabase authentication and storage.",
), aria.url)
origin = project(
    "OriginTrace — Supply-Chain Risk Dashboard", "Next.js, FastAPI, Gemini", "OriginTrace",
    "Co-built a full-stack prototype that expands multi-tier supplier relationships and visualizes them in an interactive graph.",
    "Combined bill-of-materials inputs, web data, and model-assisted extraction. Used caching for repeated LLM and API lookups.",
    "Displayed sanctions, financial, and weather signals for individual nodes so reviewers could inspect where a risk flag came from.",
)
origin_short = Entry(origin.title, origin.detail, origin.bullets[:2], origin.url)
iso = project(
    "Torch-IsoFLOPs", "PyTorch, Regression", "torch-isoflops",
    "Built a reusable runner that estimates compute, generates model-size/token-budget grids, and records resumable experiment logs.",
    "Implemented robust curve fitting with Huber loss and RANSAC to estimate parameter and data trade-offs from fixed-compute runs.",
)
usgs = project(
    "USGS Earthquake Analysis — Evidence Cross-Check", "Python, Data Validation", "avaloka-earthquake-analysis",
    "Submitted an AI-assisted analysis of 514 distinct USGS events with a Python script that reproduces monthly UTC counts.",
    "The write-up cross-checks all 12 monthly counts and documents catalog filters, missing-data checks, and limits.",
    "The report computes a separate 500 km Kamchatka window and distinguishes geographic concentration from causal attribution.",
)
review = project(
    "Question Review — Faculty Console Prototype", "JavaScript, MathML, Python", "question-report-review",
    "Submitted an AI-assisted review-console prototype with grouped cases, field-level diffs, approve/edit/reject controls, and a local audit trail.",
    "The demo uses synthetic examples. Its patch guard checks permitted fields and requires a unique source match before proposing a text change.",
)
review_qa = Entry(review.title, review.detail, review.bullets + (
    "The browser demo renders allowlisted MathML, separates the sample workspace from imported cases, and records review decisions locally.",
), review.url)
recs = project(
    "Anime Recommendation System", "React, TensorFlow, REST", "Anime_Recommendation",
    "Built a React search and browsing interface backed by a REST service that loads trained recommendation weights and title metadata.",
    "Trained a collaborative-filtering embedding model to rank titles using user–item interactions.",
)
isls = Entry(
    "SignSense — Indian Sign Language Prototype", "MediaPipe, TensorFlow Lite",
    (
        "Built a prototype that recognizes signs from MediaPipe landmark sequences and exports the classifier and label map for on-device inference.",
        "Connected recognized sign sequences to a language-model step that produces sentences.",
    ),
)
cog = project(
    "CogniSense — Interaction Feedback Dashboard", "React, FastAPI, scikit-learn", "CogniSense",
    "Co-built a prototype that uses webcam landmarks and interaction signals to classify focus states and surface feedback in a React dashboard.",
    "Connected the dashboard to a FastAPI analysis service and added model-generated prompts based on the predicted state.",
)
paper = Entry(
    "Query Expansion and Key Specialization in Transformer Attention Geometry", "ACML 2026",
    (
        "First author. Across 36 small-model runs spanning three depths and three initializations, tracked query/key dimensionality and attention entropy.",
        "Intervened on the key spectrum across five seeds to test its effect on attention sharpness and checked where trends stopped generalizing across pretrained models.",
    ),
    "https://arxiv.org/abs/2609.34273",
)
paper_short = Entry(
    paper.title, paper.detail,
    ("First-author paper accepted at ACML 2026. Tested how key-spectrum interventions change attention entropy and checked whether trends persist across models.",),
    paper.url,
)
drought = Entry(
    "Research Assistant — IIT Roorkee", "May 2026–Present",
    (
        "Contribute to district-level drought forecasting research. Designed candidate models combining spatial attention and temporal sequence modeling.",
        "Developed TypeScript/Next.js interfaces for side-by-side drought event maps and comparison filters in a research dashboard.",
    ),
)
drought_web = Entry(drought.title, drought.detail, (
    "Implemented side-by-side drought event comparison, event selectors, and map filters in a TypeScript/Next.js dashboard.",
    "Reworked the homepage map layout and contributed drought-atlas views for inspecting district-level geospatial data.",
))
avl = Entry(
    "Collaborative Researcher — Advanced Vision Labs", "Aug 2026–Present",
    ("Reproduce representation-learning methods and study normalization and feature alignment across pretrained models.",),
)
ucf = Entry(
    "Research Collaboration — University of Central Florida", "Oct 2026–Present",
    ("Design experiments that vary model width and context length separately to test whether initialization-time attention patterns transfer across scales.",),
)
gavle = Entry(
    "Research Collaboration — University of Gävle", "Aug 2026–Present",
    ("Study occlusion-aware pedestrian intent prediction and survey attention-based and vision-language approaches for uncertain scenes.",),
)

ROLES = {
    "Lexsi_AI_Agent_Engineer": (
        "AI Agents and Research Engineering",
        "IT undergraduate building tool-using LLM runtimes and measuring when model behavior changes under controlled interventions.",
        (("Agent Systems and Tooling", (runtime, aria_short, drift, geom_short)),
         ("Research and Evaluation", (paper, avl, ucf))),
        "Python, PyTorch, Hugging Face, FastAPI, LangChain, LiveKit, Git, Linux. Tool dispatch, decode state, model instrumentation, reproducible evaluations.",
        "Vice Chairperson (Research), DJ InIT.ai — mentor student ML research groups.",
    ),
    "LucentraCode_AI_Engineer": (
        "LLM Developer Tools and Inference",
        "IT undergraduate building command-line developer tooling, model inference, and checks that make AI-assisted changes easier to review.",
        (("Developer Tools and LLM Systems", (drift, runtime, geom, iso, attention)),
         ("Research", (paper_short, ucf))),
        "Python, PyTorch, JavaScript, TypeScript, Git, Linux, FastAPI, Pydantic, OpenAPI. CLI tooling, CI checks, model sampling, and tool calling.",
        "DJS Codestars technical member — authored contest problems and helped run CodeUncode.",
    ),
    "Karya_AI_Evaluations": (
        "AI Evaluation and Research Engineering",
        "IT undergraduate focused on reproducible model evaluation, instrumentation, and language technology that serves Indian users.",
        (("Evaluation Projects", (geom, attention, isls, usgs)),
         ("Research Experience", (paper, avl, gavle))),
        "Python, PyTorch, Hugging Face, NumPy, pandas, MediaPipe, TensorFlow Lite, Git. Inference, data-quality checks, and experiment analysis.",
        "Vice Chairperson (Research), DJ InIT.ai — mentor student ML research groups.",
    ),
    "Broadcastwell_AI_Search_Research": (
        "AI Evidence Review and Reproducible Analysis",
        "IT undergraduate and first-author researcher interested in tracing AI-generated claims to evidence and documenting what a measurement supports.",
        (("Evidence Review and Measurement", (usgs, paper, attention, geom_short, iso)),
         ("Research Experience", (drought, avl))),
        "Python, pandas, NumPy, PyTorch, JSON/CSV, Git. Source verification, repeatable calculations, experimental controls, and technical writing.",
        "Vice Chairperson (Research), DJ InIT.ai — mentor ML paper groups and review experiment designs.",
    ),
    "Broadcastwell_TypeScript_Engineering": (
        "TypeScript and Software Engineering",
        "IT undergraduate with Next.js dashboard experience and a background in API contracts, test fixtures, and reproducible software checks.",
        (("Software Engineering Experience", (drought_web,)),
         ("Selected Web and Developer Tools", (drift, origin, review_qa, recs)),
         ("Research", (paper_short,))),
        "TypeScript, JavaScript, React, Next.js, Python, FastAPI, OpenAPI, Git, Linux. REST interfaces, UI state, regression fixtures, and CI reporting.",
        "DJS Codestars technical member — authored contest problems and helped run CodeUncode.",
    ),
    "Vestval_AI_Intern": (
        "Applied AI, Retrieval, and Agent Evaluation",
        "IT undergraduate building tool-using LLMs and applied AI prototypes, with a research background in measuring model behavior.",
        (("Applied AI Projects", (aria, runtime_short, origin_short, geom_short, review)),
         ("Research and Evaluation", (paper, drought))),
        "Python, PyTorch, FastAPI, LiveKit, Gemini, React, Next.js, Supabase, Git. Retrieval-augmented generation, tool calls, and reproducible evaluation.",
        "Vice Chairperson (Research), DJ InIT.ai — mentor student ML research groups.",
    ),
    "Predikt_Software_Engineering": (
        "Full-Stack Software Engineering",
        "IT undergraduate with experience building interactive web interfaces, connecting REST services, and testing API behavior against explicit contracts.",
        (("Web and Backend Projects", (origin, recs, drift_ci, aria_web, cog)),
         ("Engineering Experience", (drought_web, paper_short))),
        "JavaScript, TypeScript, React, Next.js, Python, FastAPI, OpenAPI, REST, Git, Linux. UI state, backend integration, and reproducible checks.",
        "DJS Codestars technical member — authored contest problems and helped run CodeUncode.",
    ),
    "RevSpot_AI_Automation": (
        "Conversational AI and Automation",
        "IT undergraduate with hands-on voice-agent, retrieval, and dashboard work and a research background in measuring model failures.",
        (("Voice Agents and Applied Engineering", (aria, runtime_short, review, drift_ci)),
         ("Research and Analysis", (paper, usgs))),
        "Python, FastAPI, LiveKit, Gemini Realtime, React, Supabase, PyTorch, Git. Conversational flows, tool calls, issue triage, and evidence checks.",
        "Vice Chairperson (Research), DJ InIT.ai — mentor student ML research groups.",
    ),
    "Vortizo_Applied_AI": (
        "Applied Machine Learning and AI Prototyping",
        "IT undergraduate building Python and PyTorch prototypes, running controlled ML experiments, and packaging results for reuse.",
        (("Applied ML Projects", (runtime, geom_short, origin_short, iso)),
         ("Research Experience", (paper, drought, gavle))),
        "Python, PyTorch, Hugging Face, TensorFlow, scikit-learn, pandas, NumPy, FastAPI, Git. Data analysis, model training, and evaluation tooling.",
        "Vice Chairperson (Research), DJ InIT.ai — mentor student ML research groups.",
    ),
}

PREAMBLE = r"""
\documentclass[11pt,a4paper]{article}
\usepackage[margin=0.60in,top=0.57in,bottom=0.55in]{geometry}
\usepackage[T1]{fontenc}
\usepackage{lmodern}
\usepackage{enumitem}
\usepackage{xcolor}
\usepackage{microtype}
\usepackage[colorlinks=true,urlcolor=blue!43!black]{hyperref}
\input{glyphtounicode}
\pdfgentounicode=1
\pagestyle{empty}
\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}
\setlength{\emergencystretch}{1em}
\setlist[itemize]{leftmargin=1.17em,itemsep=1.9pt,topsep=2.8pt,parsep=0pt,partopsep=0pt}
\newcommand{\resumesection}[1]{\vspace{7pt}{\large\bfseries #1}\par\vspace{2pt}{\color{black!55}\hrule}\vspace{3pt}}
\newcommand{\resumeentry}[2]{\vspace{3pt}{\bfseries #1}\hfill{\small #2}\par}
\begin{document}
\fontsize{10.5}{12.4}\selectfont
{\fontsize{24}{25}\selectfont\bfseries Vidit Gupta}\par
\vspace{3pt}
{\large\bfseries %HEADLINE%}\par
\vspace{4pt}
{\small Mumbai, India \quad
\href{mailto:viditanupgupta@gmail.com}{viditanupgupta@gmail.com} \quad
\href{https://www.vidit.tech}{Portfolio} \quad
\href{https://github.com/Vidit-01}{GitHub} \quad
\href{https://www.linkedin.com/in/vidit-gupta3001/}{LinkedIn}}\par
\vspace{5pt}
%INTRO%\par
\resumesection{Education}
\textbf{Dwarkadas J. Sanghvi College of Engineering} \hfill Mumbai, India\par
B.Tech. Information Technology, expected 2028 \hfill GPA 9.1/10\par
""".strip()

LATEX_ESCAPES = {
    "&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}",
    "–": "--", "—": "---", "’": "'", "“": "``", "”": "''",
}


def escape(s):
    return "".join(LATEX_ESCAPES.get(c, c) for c in s)


def source(role):
    headline, intro, sections, skills, leadership = role
    lines = [PREAMBLE.replace("%HEADLINE%", escape(headline)).replace("%INTRO%", escape(intro))]
    for heading, entries in sections:
        lines.append(r"\resumesection{" + escape(heading) + "}")
        for entry in entries:
            title = escape(entry.title)
            if entry.url:
                title = r"\href{" + entry.url + "}{" + title + "}"
            if len(entry.title) > 63:
                lines.append(r"\resumeentry{" + title + "}{}")
                lines.append(r"{\small " + escape(entry.detail) + r"}\par")
            else:
                lines.append(r"\resumeentry{" + title + "}{" + escape(entry.detail) + "}")
            lines.append(r"\begin{itemize}")
            lines.extend(r"\item " + escape(bullet) for bullet in entry.bullets)
            lines.append(r"\end{itemize}")
    lines.extend([
        r"\resumesection{Technical Skills and Leadership}",
        escape(skills) + r"\par\vspace{3pt}",
        escape(leadership) + r"\par",
        r"\end{document}",
    ])
    return "\n".join(lines) + "\n"


def main():
    source_dir = ROOT / "sources"
    pdf_dir = ROOT / "pdfs"
    source_dir.mkdir(exist_ok=True)
    pdf_dir.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="vidit-resumes-") as temp:
        build = Path(temp)
        for name, role in ROLES.items():
            stem = f"Vidit_Gupta_{name}"
            tex = source_dir / f"{stem}.tex"
            tex.write_text(source(role), encoding="utf-8")
            result = subprocess.run(
                ["pdflatex", "-no-shell-escape", "-halt-on-error", "-interaction=nonstopmode",
                 f"-output-directory={build}", str(tex)],
                cwd=build, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
            )
            if result.returncode:
                raise RuntimeError(result.stdout[-4000:])
            pdf = build / f"{stem}.pdf"
            info = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
            if not any(line.split() == ["Pages:", "1"] for line in info.splitlines()):
                raise RuntimeError(f"{stem} did not fit on one page")
            log = (build / f"{stem}.log").read_text(errors="replace")
            overfull = [line for line in log.splitlines() if "Overfull" in line]
            if overfull:
                raise RuntimeError(f"{stem}: {overfull}")
            shutil.copyfile(pdf, pdf_dir / pdf.name)
            print(pdf.name)


if __name__ == "__main__":
    main()
