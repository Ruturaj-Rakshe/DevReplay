
<div align="center">

# DevReplay

### Record your work. Preserve your knowledge. Find it when you need it.

A developer-focused personal knowledge platform for recording coding sessions, documenting technical learnings, and revisiting them through a unified search experience.

[![Live Demo](https://img.shields.io/badge/Live_Demo-DevReplay-000000?style=for-the-badge&logo=vercel)](https://devreplay.vercel.app/)
![Status](https://img.shields.io/badge/Status-V1_Live-22c55e?style=for-the-badge)
![Development](https://img.shields.io/badge/Development-Active-blue?style=for-the-badge)

[Explore DevReplay](https://devreplay.vercel.app/) · [Report an Issue](https://github.com/Ruturaj-Rakshe/DevReplay/issues)

</div>

---

## Overview

As developers, we often spend hours debugging issues, experimenting with different approaches, and discovering solutions. A few weeks later, when we encounter a similar problem, much of that context is lost.

DevReplay was built to address this problem.

It provides a personal workspace where developers can record their coding sessions, document their learnings through standalone technical blogs, and search across their own knowledge.

Instead of rewatching an entire recording or reading through an entire article, developers can navigate directly to the relevant video timestamp or blog paragraph.

The long-term vision is to turn a developer's accumulated technical knowledge into an intelligent, searchable personal knowledge base.

---

## Features

### Screen and Voice Recording

- Record coding, debugging, and learning sessions directly from the browser.
- Capture screen activity alongside voice narration.
- Preview recordings before saving.
- Upload recordings directly to cloud storage using presigned URLs.

### Automated Transcription

- Convert recorded speech into text using Amazon Transcribe.
- Generate timestamped transcripts.
- Display synchronized WebVTT subtitles during video playback.
- Process transcription jobs asynchronously using an event-driven architecture.

### Technical Blogs

- Create standalone rich-text technical blogs.
- Document debugging experiences, solutions, and technical concepts.
- Maintain written knowledge independently of recorded sessions.

### Unified Search

- Search across video transcripts and technical blogs from a single interface.
- Navigate directly to relevant timestamps within recordings.
- Jump to matching paragraphs within blogs.
- Retrieve previously documented knowledge without manually reviewing entire sessions.

### Private Knowledge Workspace

- Authenticated access to recordings and blogs.
- Owner-scoped content retrieval.
- Secure media access through presigned URLs.
- Personal knowledge management with privacy as a core design consideration.

---

## Technology Stack

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazonwebservices&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js, React, TypeScript | User interface and application interactions |
| Browser APIs | MediaRecorder API | Screen and audio recording |
| Backend | Node.js, Express.js | REST APIs and application business logic |
| Database | PostgreSQL | Persistent storage and knowledge retrieval |
| ORM | Prisma | Database operations and schema management |
| Managed Database | Neon | Cloud-hosted PostgreSQL |
| Object Storage | Amazon S3 | Recording and media storage |
| Speech Processing | Amazon Transcribe | Automated speech-to-text conversion |
| Event Processing | Amazon EventBridge | Asynchronous transcription completion handling |
| Subtitles | WebVTT | Timestamp-synchronized video captions |
| Compute | Amazon EC2 | Backend application hosting |
| Reverse Proxy | Nginx | Request forwarding and HTTPS termination |
| Process Management | PM2 | Backend process lifecycle management |
| Frontend Hosting | Vercel | Frontend deployment |

---

## System Architecture

DevReplay separates the frontend, application backend, media storage, database, and transcription processing into distinct components.

Large media files are uploaded directly to Amazon S3, while long-running transcription operations are handled asynchronously.

```mermaid
flowchart TD

    USER["Developer"]

    subgraph Client["Frontend"]
        FE["Next.js / React"]
        MR["MediaRecorder API"]
        UI["Recordings, Blogs and Search"]
    end

    subgraph Backend["Backend - Amazon EC2"]
        NG["Nginx Reverse Proxy"]
        API["Node.js / Express.js"]
        AUTH["Authentication and Access Control"]
        SERVICES["Application Services"]
    end

    subgraph Storage["Data and Media Storage"]
        DB[("Neon PostgreSQL")]
        S3[("Amazon S3")]
    end

    subgraph Processing["Asynchronous Processing"]
        TR["Amazon Transcribe"]
        EB["Amazon EventBridge"]
    end

    USER --> FE
    FE --> MR
    FE --> UI

    FE -->|"HTTPS / REST APIs"| NG
    NG --> API
    API --> AUTH
    AUTH --> SERVICES

    SERVICES -->|"Prisma ORM"| DB
    SERVICES -->|"Presigned URL generation"| S3

    MR -->|"Direct media upload"| S3

    SERVICES -->|"Start transcription job"| TR
    S3 -->|"Recorded media"| TR
    TR -->|"Job completion event"| EB
    EB -->|"Completion handling"| API

    S3 -.->|"Authorized media playback"| FE
```

---

## Recording and Transcription Workflow

The recording pipeline is designed to avoid routing large media files through the application server and to keep transcription processing independent of synchronous user requests.

```mermaid
sequenceDiagram

    actor U as Developer
    participant F as Next.js Frontend
    participant B as Express Backend
    participant D as PostgreSQL
    participant S as Amazon S3
    participant T as Amazon Transcribe
    participant E as Amazon EventBridge

    U->>F: Record screen and voice
    U->>F: Preview and save recording

    F->>B: Create recording session
    B->>D: Persist session metadata
    D-->>B: Session details
    B-->>F: Session ID

    F->>B: Request presigned upload URL
    B->>B: Validate authentication and ownership
    B-->>F: Presigned URL and object key

    F->>S: Upload recording directly
    S-->>F: Upload successful

    F->>B: Notify upload completion
    B->>D: Update recording metadata

    B->>T: Initiate transcription job
    T->>S: Read recorded media

    Note over T: Asynchronous speech processing

    T-->>E: Transcription completion event
    E->>B: Handle completion
    B->>D: Update transcription metadata

    U->>F: Open recorded session
    F->>B: Request session and playback data
    B-->>F: Authorized media access and transcript
    F-->>U: Video playback with subtitles
```

---

## Unified Knowledge Retrieval

DevReplay brings two independent sources of developer knowledge into a single search experience.

```mermaid
flowchart LR

    A["Recorded Sessions"] --> B["Timestamped Transcripts"]
    C["Technical Blogs"] --> D["Blog Paragraphs"]

    B --> E[("PostgreSQL")]
    D --> E

    F["User Search Query"] --> G["Search API"]
    G --> H["Owner-Scoped Retrieval"]
    H --> E

    E --> I["Matching Results"]

    I --> J["Video Timestamp"]
    I --> K["Blog Paragraph"]

    J --> L["Video Playback"]
    K --> M["Blog Viewer"]
```

Search results preserve the context of the original knowledge source, allowing users to navigate directly to the relevant section.

---

## Engineering Decisions

### Direct-to-S3 Media Uploads

Recording files can become significantly larger than ordinary API request payloads.

Instead of transferring recording files through the Express backend, DevReplay generates presigned URLs that allow the browser to upload media directly to Amazon S3.

This approach:

- Reduces unnecessary backend bandwidth consumption.
- Avoids routing large recording payloads through the application server.
- Separates media storage from application business logic.
- Provides time-limited access to storage operations.

### Event-Driven Transcription

Speech transcription is a long-running operation whose completion time depends on the recording duration.

Keeping an HTTP request open until transcription finishes would introduce unnecessary coupling between the user experience and the processing workflow.

DevReplay uses Amazon Transcribe and Amazon EventBridge to handle transcription asynchronously.

This allows the application to initiate transcription independently and handle completion events when processing finishes.

### Timestamp-Aware Knowledge Retrieval

Finding a recording is not always enough.

A developer searching for a particular solution should not have to rewatch an entire coding session to find a few relevant minutes.

Timestamped transcripts allow DevReplay to associate matching search results with specific moments in the original recording.

The same principle applies to technical blogs, where results are associated with relevant paragraphs.

### Unified PostgreSQL-Based Search

Recorded sessions and standalone blogs represent different forms of knowledge, but they serve the same underlying purpose.

DevReplay provides a unified search experience across both content types using PostgreSQL.

This establishes the foundation for future semantic retrieval and AI-assisted knowledge discovery.

### Privacy by Design

DevReplay is primarily designed as a personal developer knowledge workspace rather than a public content-sharing platform.

Authentication and owner-scoped access are central to how recordings, blogs, and search results are retrieved.

The goal is to allow developers to preserve their technical knowledge without making their personal workspace publicly accessible.

---

## Deployment Architecture

```mermaid
flowchart LR

    U["Developer Browser"]

    subgraph Vercel["Vercel"]
        FE["Next.js Frontend"]
    end

    subgraph EC2["Amazon EC2"]
        NG["Nginx"]
        PM["PM2"]
        API["Express.js Backend"]

        NG --> API
        PM -.->|"Process management"| API
    end

    subgraph Cloud["Managed Cloud Services"]
        DB[("Neon PostgreSQL")]
        S3[("Amazon S3")]
        TR["Amazon Transcribe"]
        EB["Amazon EventBridge"]
    end

    U -->|"HTTPS"| FE
    FE -->|"HTTPS / REST APIs"| NG

    API --> DB
    API --> S3
    API --> TR

    TR --> EB
    EB -->|"Completion events"| API

    U -->|"Presigned media uploads"| S3
```

The frontend is deployed independently on Vercel, while the backend runs on Amazon EC2.

Nginx acts as a reverse proxy, PM2 manages the backend process, and Neon provides managed PostgreSQL persistence.

---

## Project Roadmap

DevReplay is under active development.

The first version focuses on building the core recording, documentation, transcription, and knowledge retrieval infrastructure.

### V1 — Core Knowledge Platform

- [x] Browser-based screen recording
- [x] Voice recording
- [x] Recording preview
- [x] Direct-to-S3 media uploads
- [x] Authenticated video playback
- [x] Automated speech transcription
- [x] Timestamped transcripts
- [x] Synchronized WebVTT subtitles
- [x] Event-driven transcription completion
- [x] Standalone rich-text technical blogs
- [x] Unified search across recordings and blogs
- [x] Timestamp-level video navigation
- [x] Paragraph-level blog navigation
- [x] Private, owner-scoped knowledge access
- [x] Cloud deployment

### Next Phase — AI-Assisted Knowledge Retrieval

- [ ] Transcript and blog content chunking
- [ ] Vector embedding generation
- [ ] Vector storage and indexing
- [ ] Semantic search
- [ ] Hybrid keyword and semantic retrieval
- [ ] Retrieval-Augmented Generation (RAG)
- [ ] Natural-language knowledge queries
- [ ] AI-generated answers with source citations
- [ ] Timestamp-aware AI responses
- [ ] Retrieval and response evaluation

### Future Improvements

- [ ] Enhanced upload and processing reliability
- [ ] Automated testing and CI/CD
- [ ] Application observability
- [ ] Performance benchmarking
- [ ] Improved search ranking
- [ ] Knowledge organization and tagging
- [ ] Improved recording management
- [ ] Optional team-based knowledge workspaces

---

## The Next Phase: AI-Assisted Knowledge Retrieval

Traditional keyword search requires users to remember specific words or phrases from their previous recordings or blogs.

The upcoming AI layer aims to remove that limitation.

Instead of searching for an exact keyword, developers will be able to ask questions such as:

> How did I resolve the AWS credentials issue in my previous coding session?

> What was the approach I used to optimize that database query?

> Where did I explain the authentication flow in my application?

DevReplay will aim to retrieve relevant information from the developer's own knowledge base and generate contextual answers with references to the original sources.

### Proposed AI Architecture

```mermaid
flowchart TD

    subgraph Sources["Knowledge Sources"]
        A["Video Transcripts"]
        B["Technical Blogs"]
    end

    subgraph Indexing["Proposed Indexing Pipeline"]
        C["Content Chunking"]
        D["Metadata Extraction"]
        E["Embedding Generation"]
        F[("Vector Index")]
    end

    subgraph Retrieval["Proposed Retrieval Pipeline"]
        Q["Natural-Language Query"]
        QE["Query Embedding"]
        R["Semantic / Hybrid Retrieval"]
        CTX["Relevant Knowledge Chunks"]
    end

    subgraph Generation["Proposed Generation Pipeline"]
        LLM["Large Language Model"]
        ANS["Grounded Answer"]
        CIT["Source Citations"]
    end

    A --> C
    B --> C
    C --> D
    D --> E
    E --> F

    Q --> QE
    QE --> R
    F --> R
    R --> CTX

    Q --> LLM
    CTX --> LLM
    LLM --> ANS
    ANS --> CIT

    CIT --> V["Relevant Video Timestamp"]
    CIT --> P["Relevant Blog Paragraph"]
```

The AI layer is planned for future releases and is not part of the currently deployed V1.

---

## What I Learned Building DevReplay

Building DevReplay has been an opportunity to work beyond conventional full-stack application development and explore the challenges involved in connecting multiple independent systems.

Some of the engineering areas explored throughout development include:

- Browser-based media capture and processing.
- Secure direct-to-cloud file uploads.
- AWS credential management and IAM permissions.
- Asynchronous, event-driven application workflows.
- Speech-to-text processing and subtitle synchronization.
- PostgreSQL schema management and database migrations.
- Timestamp-aware information retrieval.
- Authentication and resource ownership.
- Cloud infrastructure and application deployment.
- Reverse proxy configuration and backend process management.
- Designing an extensible foundation for future AI capabilities.

DevReplay continues to evolve as both a product and an engineering learning experience.

---

## Feedback

DevReplay is an independently developed project under active development.

Feedback, feature suggestions, architectural discussions, and bug reports are welcome.

If you encounter an issue or have an idea that could improve the platform, feel free to open an issue in this repository.

[Open an Issue](https://github.com/Ruturaj-Rakshe/DevReplay/issues)

---

## Author

**Ruturaj Rakshe**

Software Developer | Full-Stack Engineering | Cloud Computing | Applied AI

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ruturaj-rakshe-portfolio/)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Ruturaj-Rakshe)
[![Email](https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:ruturaj.rakshe.dev@gmail.com)

---

<div align="center">

**Built for developers who believe their knowledge is worth preserving.**

DevReplay — V1 is live. The journey continues.

[Try DevReplay](https://devreplay.vercel.app/)

</div>
