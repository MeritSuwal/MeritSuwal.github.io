export const PROFILE = {
  fullName: 'Merit Singh Suwal',
  shortName: 'Merit Suwal',
  roleTitle: 'AI / ML ENGINEER',
  tagline: 'Computer Engineer building intelligent systems across Computer Vision, NLP, Audio, and production .NET 8.',
  bio: 'End-to-end AI / ML Engineer building deep learning systems across Computer Vision, NLP, and Audio Classification (PyTorch, TensorFlow, scikit-learn) — covering data preprocessing, architecture design, training optimization, evaluation, and deployment, backed by production backend & full-stack engineering (.NET, ASP.NET Core, Blazor, SQL Server) for reliable, scalable software delivery.',
  location: 'Kathmandu, Nepal',
  timezone: 'Asia/Kathmandu',
  email: 'meritssuwal@gmail.com',
  contactEndpoint: 'https://formsubmit.co/ajax/meritssuwal@gmail.com',
  resumeUrl: '/resume.pdf',
  github: 'https://github.com/MeritSuwal',
  linkedin: 'https://www.linkedin.com/in/merit-ss/',
  domain: 'meritsuwal.com.np',
  education: [
    {
      degree: 'B.E. in Computer Engineering',
      institution: 'Kathmandu Engineering College, Kalimati',
      period: '2022 – 2026',
      score: '83.70%',
    },
    {
      degree: 'NEB (+2), Science',
      institution: 'D.A.V College, Lalitpur',
      period: '2019 – 2021',
      score: 'GPA 3.64',
    },
  ],
  highlights: [
    { label: 'End-to-End ML', value: 'Vision · NLP · Audio · PyTorch / TensorFlow' },
    { label: 'Backend & .NET', value: 'ASP.NET Core · Blazor · SQL Server · REST APIs' },
  ],
  focusAreas: [
    {
      title: 'Computer Vision & Audio',
      items: [
        'Multi-Face Detection & Verification (YOLOv8, ArcFace)',
        'Gaze & Landmark Tracking (MediaPipe, OpenCV)',
        'Audio Event Classification (PANNs / CNN14 fine-tuning)',
        'CNN Visual Encoders (ResNet-50 / 101, Transfer Learning)',
      ],
    },
    {
      title: 'NLP & Generative AI',
      items: [
        'Decoder-Only Transformers from Scratch (PyTorch)',
        'Vision–Language Captioning (CNN–Transformer, Beam Search)',
        'Abstractive Summarization (Seq2Seq LSTM + Bahdanau Attention)',
        'Sequential Attention & Embeddings (SASRec, GloVe, NLTK)',
      ],
    },
    {
      title: 'ML Engineering & Data',
      items: [
        'PyTorch, TensorFlow / Keras, Scikit-learn',
        'End-to-End Pipelines (NumPy, Pandas, Matplotlib)',
        'Model Optimization (LR Scheduling, Gradient Clipping, Cross-Val)',
        'ML Inference & App Delivery (FastAPI, Flask, Streamlit, MongoDB)',
      ],
    },
    {
      title: 'Backend & Web Systems (.NET)',
      items: [
        'REST APIs & Role-Based Authentication (ASP.NET Core)',
        'Interactive Web Dashboards, Filtering & Data Export (Blazor)',
        'Relational Databases, SQL Queries & Schema Migrations (SQL Server)',
        'Scheduled Background Jobs & Automated Unit Testing (xUnit)',
      ],
    },
  ],
};

export const SKILL_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'backend', label: 'Backend & .NET' },
  { id: 'data', label: 'Data & Ops' },
];

export const SKILL_GROUPS = [
  {
    index: '01',
    category: 'Languages',
    items: [
      { name: 'Python', domain: ['ai', 'backend', 'data'], primary: true, headline: true, proof: 'Invigilate, ICRT, MiniGPT, News Summarizer' },
      { name: 'C#', domain: ['backend'], primary: true, headline: true, proof: 'Production .NET 8 REST APIs & Blazor UIs' },
      { name: 'C / C++', domain: [], proof: 'Systems programming & core computer engineering' },
      { name: 'SQL', domain: ['backend', 'data'], primary: true, headline: true, proof: 'SQL Server Migrations, Dapper & Analytics' },
      { name: 'JavaScript', domain: ['backend'], proof: 'MERN Proctoring Frontend & Web UI' },
    ],
  },
  {
    index: '02',
    category: 'AI / ML & Deep Learning',
    items: [
      { name: 'PyTorch', domain: ['ai'], primary: true, headline: true, proof: 'ICRT (84.86% Top-5), MiniGPT, Invigilate' },
      { name: 'TensorFlow / Keras', domain: ['ai'], primary: true, headline: true, proof: 'News Summarizer (0.94 BLEU-1 on 130k samples)' },
      { name: 'Scikit-learn', domain: ['ai', 'data'], proof: 'Cross-validation, preprocessing, classification & clustering' },
      { name: 'YOLOv8', domain: ['ai'], proof: 'WIDER FACE (96.1% acc, 0.73 mAP@50, 60 ep)' },
      { name: 'ArcFace & ResNet', domain: ['ai'], proof: 'ResNet-50 512-D Verification & ResNet-101 Encoder' },
      { name: 'PANNs / CNN14', domain: ['ai'], proof: '3-class audio anomaly (97% acc, 0.97 F1)' },
      { name: 'MediaPipe & OpenCV', domain: ['ai'], proof: 'Real-time gaze & facial landmark tracking' },
      { name: 'Transformers & Attention', domain: ['ai'], primary: true, proof: 'MiniGPT from scratch, ICRT 4-layer decoder, SASRec' },
      { name: 'Seq2Seq LSTM', domain: ['ai'], proof: 'Dual-layer LSTM + Bahdanau attention' },
      { name: 'Transfer Learning', domain: ['ai'], proof: 'Fine-tuned ResNet-101, YOLOv8 & CNN14' },
      { name: 'Beam Search & Optimization', domain: ['ai'], proof: 'Adam, LR scheduling, gradient clipping & beam decoding' },
      { name: 'Supervised & Unsupervised ML', domain: ['ai'], proof: 'Cross-validation, preprocessing, classification & clustering' },
    ],
  },
  {
    index: '03',
    category: 'Backend & Web APIs',
    items: [
      { name: 'ASP.NET Core', domain: ['backend'], primary: true, headline: true, proof: 'REST APIs, role-based auth & multi-tenant architecture' },
      { name: 'Blazor', domain: ['backend'], primary: true, proof: 'Interactive web dashboards, filtering & data export' },
      { name: 'FastAPI', domain: ['ai', 'backend'], primary: true, headline: true, proof: 'Real-time WebSocket inference server for Invigilate' },
      { name: 'Flask', domain: ['ai', 'backend'], proof: 'Lightweight Python ML API services' },
      { name: 'SQL Server', domain: ['backend', 'data'], primary: true, proof: 'Dapper parameterized SQL, stored procs & schema migrations' },
      { name: 'MongoDB', domain: ['backend', 'data'], proof: 'Invigilate exam/alert schema & ICRT sessions' },
      { name: 'Background Jobs', domain: ['backend', 'data'], proof: 'Async workers & scheduled background sync jobs' },
      { name: 'REST APIs & Auth', domain: ['backend'], proof: 'JWT authentication, role-based access & API logging' },
    ],
  },
  {
    index: '04',
    category: 'Data, NLP & ML Apps',
    items: [
      { name: 'NumPy', domain: ['ai', 'data'], primary: true, headline: true, proof: 'Vectorized preprocessing & tensor pipelines' },
      { name: 'Pandas', domain: ['ai', 'data'], primary: true, headline: true, proof: '130,578-sample cleaning & feature pipelines' },
      { name: 'Matplotlib', domain: ['ai', 'data'], primary: true, headline: true, proof: 'Training diagnostics, curves & evaluation plots' },
      { name: 'GloVe (300D)', domain: ['ai'], proof: 'Pretrained semantic vectors in ICRT captioning' },
      { name: 'NLTK', domain: ['ai'], proof: 'Tokenization, text normalization & BLEU scoring' },
      { name: 'Streamlit', domain: ['ai', 'data'], primary: true, proof: 'Interactive ICRT image captioning demo' },
      { name: 'Model Evaluation', domain: ['ai', 'data'], proof: 'BLEU-1, mAP@50, Weighted F1 & Cross-Validation' },
    ],
  },
  {
    index: '05',
    category: 'Testing, Notebooks & Tooling',
    items: [
      { name: 'Unit Testing (xUnit)', domain: ['backend', 'data'], primary: true, proof: 'Automated .NET unit, integration & concurrency tests' },
      { name: 'Git / GitHub', domain: ['ai', 'backend', 'data'], primary: true, proof: 'Branching, PR reviews & migration workflows' },
      { name: 'Jupyter Notebook', domain: ['ai', 'data'], proof: 'MiniGPT, SASRec & PyTorch model experiments' },
      { name: 'Google Colab', domain: ['ai'], proof: 'GPU training for MS COCO & summarization' },
      { name: 'Kaggle', domain: ['ai', 'data'], proof: 'Dataset pipelines & GPU experimentation' },
      { name: 'Docker', domain: ['backend', 'data'], proof: 'Containerized service packaging & environments' },
    ],
  },
];

export const PROJECTS = [
  {
    id: 'invigilate-aips',
    index: '01',
    title: 'Invigilate (AIPS)',
    subtitle: 'Real-Time Multimodal AI Proctoring with Teacher-Anchored ArcFace Domain Adaptation',
    category: 'Computer Vision & Audio',
    year: '2025–2026',
    domain: 'EdTech · Multimodal AI Research',
    stage: 'Research Preprint & Production System',
    accent: '#FED7A5',
    secondary: '#4E7A96',
    motif: 'vision-mesh',
    summary:
      'Browser-based multimodal AI proctoring framework uniting teacher-anchored IResNet-50 ArcFace identity verification, YOLOv8m multi-face detection, MediaPipe/OpenCV 3D head-pose & iris gaze tracking, and silence-gated PANNs CNN14 acoustic anomaly detection — running at 43.35–97.18 FPS on consumer CUDA hardware without OS lockdowns.',
    repoUrl: 'https://github.com/MeritSuwal/AIPS-An-Intelligent-Proctoring-System',
    paperUrl: '/invigilate-preprint.pdf',
    paperLabel: 'Read Preprint PDF',
    paperMeta: {
      badge: 'Research Preprint',
      title: 'Invigilate: A Real-Time Multimodal AI Proctoring System for Remote Examinations',
      affiliation: 'Dept. of Computer Engineering, Kathmandu Engineering College, Tribhuvan University',
      authors: 'Merit Singh Suwal*, Aarya Maghaia, Mandip Shrestha*, Manjit K Maharjan',
    },
    stack: [
      'PyTorch',
      'IResNet-50 ArcFace',
      'MTCNN (5-Pt Align)',
      'YOLOv8m',
      'MediaPipe Face Mesh',
      'OpenCV PnP',
      'PANNs CNN14',
      'FastAPI',
      'WebSockets',
      'MERN',
      'MongoDB',
    ],
    metrics: [
      { value: '98.70%', label: 'Hard Exam-Degraded LFW Acc (0.9979 AUC · −44.4% Errors)' },
      { value: '99.70%', label: 'Clean 10-Fold LFW Acc (0.9995 AUC · 0.10% FAR)' },
      { value: '96.1%', label: 'YOLOv8m Multi-Face Acc (WIDER FACE · 0.73 mAP@50)' },
      { value: '0.995 mAP', label: 'PANNs CNN14 Audio (97.0% Acc · 0.97 F1 · 84.96 FPS)' },
    ],
    sections: [
      {
        heading: 'Problem & Asymmetric Webcam Domain Shift',
        body: 'Commercial proctoring tools depend on intrusive OS lockdowns or auxiliary cameras while still faltering in dim home lighting. Crucially, face verification models pretrained on studio portraits suffer asymmetric domain shift when matching a clean enrollment photo against dim, motion-blurred, 32×32 downscaled, tilted, or partially occluded laptop-webcam frames — causing triplet-loss FaceNet baselines to lose 25–33 percentage points and even Glint360K-pretrained ArcFace-R100 to accumulate 188 errors on degraded probes.',
      },
      {
        heading: 'Teacher-Anchored Two-Stage ArcFace-R50 Adaptation',
        body: 'We initialize a self-contained fused-BN IResNet-50 backbone (43.59M parameters, 512-D L2-normalized embeddings, exact 5-point similarity alignment to 112×112) from WebFace600K weights and freeze an identical copy as a clean-image teacher. Trained on 15,922 curated VGGFace2 crops across 328 identities (80:20 stratified split) where 80% of probes undergo synthetic webcam degradation (brightness 0.25–1.30, 5×5 Gaussian blur, 32×32 downscaling, ±15° tilt, 5%–22% random erasing), Stage 1 (3 epochs, lr = 5e-3) warms up the 328-class ArcFace head while Stage 2 (10 epochs, upper 40% backbone unfrozen at 5e-5 / 5e-4 differential LR, cosine annealing, FP16, grad-clip 1.0) minimizes joint ArcFace + teacher cosine anchoring (λ = 10.0) with BatchNorm statistics frozen in evaluation mode to prevent clean-domain drift.',
      },
      {
        heading: 'Error-Mode Analysis, Visibility Floor & Twin Boundary Probe',
        body: 'Across the 6,000-pair 10-fold LFW protocol, our teacher-anchored model preserves 99.70% ± 0.18% Clean accuracy (0.9995 AUC, 0.10% FAR / 0.33% FRR at T = 0.230) while lifting Hard Exam-Degraded accuracy from 97.63% to 98.70% ± 0.35% (0.9979 AUC) — halving false acceptances (44 → 22 FP), cutting false rejections by 41.6% (89 → 52 FN), and nearly halving cross-fold variance (±0.66% → ±0.35%). Beyond Table 1, an Extreme Exam near-blackout stress sweep (24×24 downscale, JPEG Q=25, heavy occlusion) establishes the visual floor at 63.97% (0.6854 AUC), and a diagnostic monozygotic twin study (28 pairs across 3 twin sets) shows clean genuine vs. identical-twin separation at T = 0.70 (0.7070–0.8975 vs. 0.1768–0.6903; unrelated mean 0.0316).',
      },
      {
        heading: 'YOLOv8m Multi-Face & MediaPipe 478-Landmark Gaze Tracking',
        body: 'Continuous scene monitoring pairs a fine-tuned YOLOv8m detector (25.9M params, 640×640, 60 epochs on WIDER FACE: 12,880 train / 3,226 val) achieving 96.1% binary single-vs-multi-face violation accuracy (97.2% precision, 96.8% recall; 59 FP / 68 FN; 0.73 mAP@50) with an isolated per-session MediaPipe Face Mesh (478 landmarks + refined iris centers 468/473) and 6-point OpenCV PnP head-pose estimator. Five-frame automatic neutral-pose calibration compensates for off-center webcams, EMA smoothing (α = 0.70) and blink filtering (EAR < 0.16 for < 450 ms) reject natural motion, and sustained off-screen/side-eye timers (≥ 1.8–2.0 s) drive a decaying suspicion score (+0.30 side-eye, +0.60 off-screen, ×0.92 decay, alert at 3.0).',
      },
      {
        heading: 'Silence-Gated PANNs CNN14 Acoustic Anomaly Detection',
        body: 'To catch off-camera verbal coaching and whispering, we fine-tuned AudioSet-pretrained PANNs CNN14 (81.86M params, 64-bin log-mel spectrograms at 32 kHz) for 100 epochs on 4,226 peak-normalized 10 s clips (1,892 Speech, 2,098 Background Noise, 236 Silence) — reaching 0.995 mAP, 97.0% (96.92%) accuracy, 0.97 weighted F1, and 1.00 silence recall. Global temporal pooling lets 10 s weights transfer directly to rolling 3 s WebSocket windows: incoming 1 s microphone chunks pass an RMS energy gate (< 0.003), soft-limited AGC (up to 3× gain with tanh clipping to boost faint whispers without distortion), and polyphase 32 kHz resampling.',
      },
      {
        heading: 'Asynchronous FastAPI WebSocket & Production Runtime Architecture',
        body: 'Invigilate decouples the MERN candidate/proctor browser interface and MongoDB Atlas flag store from a FastAPI GPU inference server over dual WebSockets (/ws/proctor and /ws/audio). Inference runs off the asyncio event loop via asyncio.to_thread with staggered polling (0.3 s gaze, 0.8 s YOLO, periodic ArcFace re-verification, 3 s audio window), hierarchical violation priority (3-frame multi-face > absence > gaze), browser tab-switch telemetry, and 3 s cooldowns that persist timestamped JPEG/WAV evidence snapshots — sustaining 43.35–97.18 FPS (6.26×–8.87× CUDA speedup on an RTX 2060).',
      },
    ],
    tables: [
      {
        id: 'lfw-benchmark',
        kicker: 'Table 1 · Face Verification (6,000 Pairs, 10-Fold LFW)',
        caption: 'Head-to-head comparison across 7 architectures on Clean vs. Hard Exam-Degraded LFW probes.',
        columns: ['Model', 'Clean Acc.', 'Clean AUC', 'Hard Exam Acc.', 'Hard AUC', 'Hard Errors (FP/FN)', 'Err. Red.'],
        rows: [
          { cells: ['ResNet-50 (From Scratch)', '82.37 ± 1.42%', '0.8954', '59.53 ± 2.09%', '0.6315', '2,406 (637 / 1,769)', '96.9%'] },
          { cells: ['FaceNet (CASIA-WebFace)', '98.00 ± 0.71%', '0.9978', '64.77 ± 1.64%', '0.6992', '2,114 (655 / 1,459)', '96.5%'] },
          { cells: ['FaceNet (VGGFace2)', '99.08 ± 0.56%', '0.9993', '73.68 ± 1.16%', '0.8034', '1,579 (450 / 1,129)', '95.3%'] },
          { cells: ['MobileFaceNet', '99.65 ± 0.23%', '0.9992', '94.18 ± 0.72%', '0.9834', '347 (126 / 221)', '78.7%'] },
          { cells: ['ArcFace-R100 (Glint360K)', '99.83 ± 0.20%', '0.9993', '96.67 ± 0.57%', '0.9927', '188 (61 / 127)', '60.6%'] },
          { cells: ['Pretrained ArcFace-R50', '99.87 ± 0.18%', '0.9996', '97.63 ± 0.66%', '0.9960', '133 (44 / 89)', '44.4%'] },
          { cells: ['Fine-Tuned ArcFace-R50 (Proposed)', '99.70 ± 0.18%', '0.9995', '98.70 ± 0.35%', '0.9979', '74 (22 / 52)', 'Baseline'], highlight: true },
        ],
      },
      {
        id: 'panns-audio',
        kicker: 'Table 2 · Audio Anomaly Classification (PANNs CNN14 · 845 Validation Clips)',
        caption: 'Class-wise validation metrics after 100 epochs on 4,226 curated 32 kHz mono clips (0.995 mAP, 96.92% Acc).',
        columns: ['Audio Class', 'Precision', 'Recall', 'F1-Score', 'Validation Clips'],
        rows: [
          { cells: ['Speech / Whispering', '0.98', '0.96', '0.97', '378'] },
          { cells: ['Silence', '0.96', '1.00', '0.98', '46'] },
          { cells: ['Background Noise', '0.96', '0.98', '0.97', '421'] },
          { cells: ['Macro / Weighted Avg.', '0.97 / 0.97', '0.98 / 0.97', '0.97 / 0.97', '845'], highlight: true },
        ],
      },
      {
        id: 'hardware-latency',
        kicker: 'Table 3 · Real-Time Inference Latency (B = 1, 50-Run Avg · Ryzen 7 4800H vs. RTX 2060 6GB)',
        caption: 'Single-sample throughput across all three neural pipelines on consumer laptop hardware.',
        columns: ['Proctoring Module (Input)', 'CPU Latency', 'CPU FPS', 'CUDA Latency', 'CUDA FPS', 'Speedup'],
        rows: [
          { cells: ['ArcFace-R50 (112×112)', '76.83 ± 10.64 ms', '13.02', '10.29 ± 1.27 ms', '97.18', '7.47×'], highlight: true },
          { cells: ['PANNs CNN14 (32 kHz Audio)', '73.63 ± 6.36 ms', '13.58', '11.77 ± 9.12 ms', '84.96', '6.26×'] },
          { cells: ['YOLOv8m (640×640)', '204.60 ± 9.04 ms', '4.89', '23.07 ± 0.51 ms', '43.35', '8.87×'] },
        ],
      },
    ],
    galleryLabels: [
      {
        tag: 'IDENTITY',
        caption: 'Pre-exam ArcFace-R50 face verification',
        image: '/invigilate-slide-1-verify.png',
      },
      {
        tag: 'MULTI-FACE',
        caption: 'YOLOv8m multi-face detection (96.1% acc)',
      },
      {
        tag: 'GAZE & AUDIO',
        caption: 'MediaPipe gaze tracking & PANNs audio',
      },
    ],
  },
  {
    id: 'icrt',
    index: '02',
    title: 'ICRT Captioning',
    subtitle: 'ResNet-101 & Multi-Head Transformer Image Captioning Engine',
    category: 'Vision-Language',
    year: '2025',
    domain: 'Multimodal Deep Learning',
    stage: 'PyTorch · Streamlit · MongoDB',
    accent: '#D28B6B',
    secondary: '#FED7A5',
    motif: 'attention-grid',
    summary:
      'End-to-end 107.6M-parameter hybrid CNN–Transformer image captioning system pairing a modified ResNet-101 spatial encoder (14×14×2048) with a custom 2-encoder / 4-decoder multi-head Transformer, GloVe 6B 300D embeddings, and beam search decoding (84.86% Top-5 accuracy, 0.7336 peak BLEU-1 on MS COCO) inside a live Streamlit + MongoDB app.',
    repoUrl: 'https://github.com/MeritSuwal/ICRT',
    stack: [
      'PyTorch',
      'Torchvision',
      'ResNet-101',
      '2E/4D Transformer',
      'GloVe 6B 300D',
      'Beam Search (k=3)',
      'Streamlit',
      'MongoDB Atlas',
    ],
    metrics: [
      { value: '84.86%', label: 'MS COCO Top-5 Accuracy (28 Epochs)' },
      { value: '0.7336', label: 'Peak BLEU-1 (Ep 22 · 0.2484 BLEU-4)' },
      { value: '107.6M', label: 'Params (42.5M ResNet-101 + 65.1M Transf.)' },
      { value: '9,490', label: 'MS COCO Vocab · 14×14 Grid · 8 Heads' },
    ],
    sections: [
      {
        heading: 'Spatial Visual Encoding (Modified ResNet-101)',
        body: 'Instead of collapsing an image into a single pooled vector, ICRT strips the classification head and global pooling off ImageNet-pretrained ResNet-101 (42.5M parameters, [3, 4, 23, 3] bottleneck blocks) and applies AdaptiveAvgPool2d(14, 14) to preserve a 14×14×2048 (196-token) spatial feature grid. 2D sinusoidal positional encodings are injected before Transformer self-attention, with convolutional blocks 2–4 unfrozen for joint fine-tuning at Epoch 17.',
      },
      {
        heading: 'Custom 2E/4D Vision–Language Transformer & GloVe 300D',
        body: 'A 65.1M-parameter custom PyTorch Transformer (2 encoder layers, 4 decoder layers, 8 attention heads, QKVdim = 64, ByPixel spatial cross-attention, dropout = 0.5) pairs pretrained GloVe 6B 300D embeddings over a 9,490-word MS COCO vocabulary with doubly-stochastic cross-attention regularization so decoder heads ground each generated word onto distinct image regions.',
      },
      {
        heading: 'MS COCO Convergence & Beam Search Decoding',
        body: 'Trained for 28 epochs on MS COCO Karpathy splits (256×256 ImageNet-normalized HDF5 tensors, Adam lr = 1e-4, batch size 32), the model reached 84.86% Top-5 token accuracy and 0.7336 peak BLEU-1 at Epoch 22 (saved Epoch 25 checkpoint: 0.7316 BLEU-1, 0.5313 BLEU-2, 0.3633 BLEU-3, 0.2484 BLEU-4). Beam search (k = 3 in deployment) balances fluency and speed (0.61s GPU at k = 1, 1.08s GPU at k = 5, ~3.15s live on CPU).',
      },
      {
        heading: 'Live Conversational Streamlit & MongoDB Interface',
        body: 'Packaged as a dark-theme conversational Streamlit web app (app.py) supporting both local image uploads and remote image URLs, streaming generated captions word by word into chat history backed by MongoDB Atlas (ImageCaptioningDB.chat_history) for multi-session persistence.',
      },
    ],
    tablesSubtitle:
      'Verified MS COCO Karpathy metrics from checkpoint_ep25_b32lr_0.0001_rn101_.pth.tar and training logs, alongside exact parameter and latency benchmarks.',
    tables: [
      {
        id: 'icrt-metrics',
        kicker: 'Table 1 · MS COCO Karpathy Quality & Beam Decoding Latency',
        caption: 'Exact checkpoint metrics (Epoch 25 & Epoch 22 peak) alongside GPU and live CPU beam-search timing.',
        columns: ['Metric / Benchmark', 'Result', 'Evaluation Context'],
        rows: [
          { cells: ['Top-5 Token Accuracy', '84.86%', 'MS COCO Validation (28-epoch training run)'], highlight: true },
          { cells: ['Peak BLEU-1 (Epoch 22)', '0.7336', 'Best validation BLEU before fine-tune divergence'], highlight: true },
          { cells: ['Checkpoint BLEU-1 / BLEU-2', '0.7316 / 0.5313', 'checkpoint_ep25_b32lr_0.0001_rn101_.pth.tar'] },
          { cells: ['Checkpoint BLEU-3 / BLEU-4', '0.3633 / 0.2484', 'Higher-order n-gram precision (Karpathy split)'] },
          { cells: ['GPU Beam Latency (k=1 / k=5)', '0.6122 s / 1.0832 s', 'Accuracy vs. decoding speed trade-off'] },
          { cells: ['Live CPU Latency (k=3)', '3.15 s avg', 'Measured across 11 test images (2.89–3.60 s)'] },
        ],
      },
      {
        id: 'icrt-architecture',
        kicker: 'Table 2 · Model Architecture & Training Specification',
        caption: 'Inspected directly from the trained PyTorch checkpoint and train/icrt-final.ipynb.',
        columns: ['Component', 'Specification', 'Parameters / Scale'],
        rows: [
          { cells: ['Visual Encoder', 'Modified ResNet-101 · AdaptiveAvgPool2d(14, 14)', '42,500,160 params · 196 × 2048 grid'] },
          { cells: ['Transformer Stack', '2 Encoder + 4 Decoder Layers · 8 Heads · ByPixel', '65,087,792 params · 107.6M total'], highlight: true },
          { cells: ['Embeddings & Vocab', 'GloVe 6B 300D · 2D Spatial + 1D Sinusoidal PosEnc', '9,490 COCO tokens · max_len = 52'] },
          { cells: ['Training Setup', 'MS COCO (256×256 HDF5) · Adam lr = 1e-4 · Batch 32', '28 epochs · ResNet unfreeze at Ep 17'] },
        ],
      },
    ],
    galleryLabels: [
      {
        tag: 'LIVE APP',
        caption: 'Streamlit captioning demo on unseen image',
        image: '/icrt-slide-1-app.png',
      },
      {
        tag: 'ATTENTION',
        caption: '14×14 spatial token grounding across words',
        image: '/icrt-slide-2-attention.png',
      },
      {
        tag: 'TRAINING',
        caption: '28-epoch MS COCO convergence (0.7336 BLEU-1)',
        image: '/icrt-slide-3-metrics.png',
      },
    ],
  },
  {
    id: 'minigpt-scratch',
    index: '03',
    title: 'MiniGPT from Scratch',
    subtitle: '10.79M-Parameter Pre-Norm Decoder-Only Transformer in Pure PyTorch',
    category: 'LLMs & Deep Learning',
    year: '2025',
    domain: 'Autoregressive Language Modeling',
    stage: 'PyTorch · Tesla P100 · Scratch Build',
    accent: '#8FA38B',
    secondary: '#FED7A5',
    motif: 'causal-mask',
    summary:
      'Ground-up 10.79M-parameter GPT-style decoder-only Transformer implemented purely in PyTorch with zero high-level LLM wrappers — featuring 6 Pre-Norm blocks, 6-head causal masked self-attention (d = 384, 256-token context), and character-level multinomial sampling trained for 5,000 steps on Tiny Shakespeare (1.11M chars), achieving 1.5523 best validation loss (4.72 perplexity).',
    repoUrl: 'https://github.com/MeritSuwal/decoder-only-transformer',
    stack: [
      'PyTorch',
      'Pre-Norm Decoder (6L/6H)',
      'Causal Self-Attention',
      'Learned Pos Embeddings',
      'AdamW (lr=3e-4)',
      'Multinomial Sampling',
      'Tiny Shakespeare (1.11M)',
    ],
    metrics: [
      { value: '10.79M', label: 'Exact Parameters (Zero LLM Wrappers)' },
      { value: '1.5523', label: 'Best Val Loss at Step 2,500 (PPL 4.72)' },
      { value: '6L · 6H', label: 'Pre-Norm Blocks · d=384 · 256 Context' },
      { value: '1.11M', label: 'Tiny Shakespeare Chars (65-Char Vocab)' },
    ],
    sections: [
      {
        heading: 'Zero-Wrapper First-Principles GPT Architecture',
        body: 'Built directly on PyTorch tensor primitives without torch.nn.Transformer or HuggingFace wrappers, the model implements learned token (65 × 384) and positional (256 × 384) embedding tables feeding 6 stacked Pre-Norm Transformer blocks (10,788,929 parameters total: 7.09M in 4× feed-forward MLPs, 3.54M in multi-head self-attention, 0.12M in embeddings, and 35k in LayerNorms & LM head).',
      },
      {
        heading: 'Lower-Triangular Causal Self-Attention & Residuals',
        body: 'Each block applies Pre-LayerNorm before 6 parallel attention heads (head_size = 64) with registered lower-triangular masks (tril == 0 → −∞) so position i attends strictly to past context j ≤ i, followed by output projection, residual addition, Pre-LayerNorm, and a 384 → 1536 → 384 ReLU MLP with dropout (0.2).',
      },
      {
        heading: '5,000-Step Kaggle Tesla P100 Convergence Analysis',
        body: 'Trained on a 90/10 split of Tiny Shakespeare (1,003,854 train / 111,540 val characters, batch size 64, AdamW lr = 3e-4, eval_iters = 200), validation loss fell from 4.3233 at initialization (near theoretical uniform ln(65) = 4.174) down to an optimal 1.5523 (perplexity 4.72 — a 16× reduction in next-character uncertainty) at step 2,500 before gradual overfitting began (train 0.9642 vs. val 1.6514 at step 4,500).',
      },
      {
        heading: 'Autoregressive Shakespearean Dialogue Sampling',
        body: 'At inference, generate() slides a 256-character context window, projects final-step logits over the 65-character vocabulary, and samples iteratively via torch.multinomial — spontaneously producing formatted character cues (ROMEO:, JULIET:, Nurse:, CORIOLANUS:, KING RICHARD II:), punctuation, and blank-verse rhythm from a single zero-token seed.',
      },
    ],
    tablesSubtitle:
      'Logged 5,000-step Tesla P100 training checkpoints from decoder-transformer.ipynb (Cell 32) alongside exact PyTorch parameter breakdown.',
    tables: [
      {
        id: 'minigpt-convergence',
        kicker: 'Table 1 · 5,000-Step Tesla P100 Training & Validation Log (Cell 32)',
        caption: 'Evaluated every 500 steps over 200 validation mini-batches (Tiny Shakespeare 90/10 split).',
        columns: ['Step', 'Train Loss', 'Val Loss', 'Val Perplexity', 'Regime / Notes'],
        rows: [
          { cells: ['0', '4.3190', '4.3233', '75.44', 'Random init (uniform ln(65) = 4.174)'] },
          { cells: ['500', '1.9406', '2.0402', '7.69', 'Rapid character & word-boundary learning'] },
          { cells: ['1,500', '1.3954', '1.6138', '5.02', 'Speaker cues & dialogue syntax emerge'] },
          { cells: ['2,500', '1.2260', '1.5523', '4.72', 'Best generalization checkpoint (16× PPL drop)'], highlight: true },
          { cells: ['3,500', '1.1041', '1.5675', '4.79', 'Mild divergence begins (+0.463 gap)'] },
          { cells: ['4,500', '0.9642', '1.6514', '5.21', 'Memorization regime (+0.687 train/val gap)'] },
        ],
      },
      {
        id: 'minigpt-architecture',
        kicker: 'Table 2 · Exact Architecture & Parameter Budget (10,788,929 Total)',
        caption: 'Verified directly by instantiating the exact 6L / 6H / 384D architecture in PyTorch.',
        columns: ['Component', 'Tensor Specification', 'Exact Parameters', 'Share'],
        rows: [
          { cells: ['6× Feed-Forward MLPs', 'Linear(384→1536) → ReLU → Linear(1536→384)', '7,089,408', '65.7%'], highlight: true },
          { cells: ['6× Multi-Head Attention', '6 heads × Q/K/V(384→64) + W_O(384→384)', '3,541,248', '32.8%'] },
          { cells: ['Token + Pos Embeddings', 'Embedding(65, 384) + Embedding(256, 384)', '123,264', '1.1%'] },
          { cells: ['LM Head + 13 LayerNorms', 'Linear(384→65) + Pre-Norm / Final LN(384)', '35,009', '0.3%'] },
        ],
      },
    ],
    galleryLabels: [
      {
        tag: 'SAMPLE',
        caption: 'Unconditional Shakespeare generation (10.8M)',
        image: '/minigpt-slide-1-sample.png',
      },
      {
        tag: 'ATTENTION',
        caption: '6-head causal mask & pre-norm decoder flow',
        image: '/minigpt-slide-2-attention.png',
      },
      {
        tag: 'CONVERGENCE',
        caption: '5,000-step loss curve (val 1.55 · PPL 4.72)',
        image: '/minigpt-slide-3-loss.png',
      },
    ],
  },
  {
    id: 'movie-recommender',
    index: '04',
    title: 'Movie Recommender',
    subtitle: 'Hybrid Multi-Stage MovieLens 25M Recommender (EASE · SASRec · LightGCN · LambdaRank)',
    category: 'RecSys & Ranking',
    year: '2026',
    domain: 'Recommender Systems · Learning-to-Rank',
    stage: 'PyTorch · LightGBM · Streamlit',
    accent: '#C48478',
    secondary: '#5B8098',
    motif: 'sequence-wave',
    summary:
      'Production-style multi-stage MovieLens 25M recommendation engine uniting four complementary retrieval families — sparse EASE + ItemKNN collaborative filtering, MiniLM semantic Content KNN, a Pre-Norm SASRec Transformer, and 2-layer LightGCN — reranked by a dual-mode 11-feature LightGBM LambdaRank stacker (31.51% HitRate@10, 0.0673 NDCG@10, 30.1% coverage) inside a live TMDB-powered Streamlit app.',
    repoUrl: 'https://github.com/MeritSuwal/movie_recommender',
    stack: [
      'PyTorch',
      'LightGBM LambdaRank',
      'SASRec',
      'LightGCN',
      'EASE + ItemKNN',
      'Sentence-Transformers',
      'SciPy Sparse',
      'Streamlit',
    ],
    metrics: [
      { value: '31.51%', label: 'HitRate@10 (Stacked LambdaRank · MovieLens 25M)' },
      { value: '0.0673', label: 'NDCG@10 (+17.3% vs. EASE · 0.0927 NDCG@20)' },
      { value: '0.1422', label: 'Recall@20 (30.1% Catalogue Coverage · 2.4× EASE)' },
      { value: '154,019', label: 'Trained Users · 12,126 Items · 62,423 Catalogue' },
    ],
    sections: [
      {
        heading: 'Four Complementary Retrieval Signals',
        body: 'Rather than relying on a single recommender family, the pipeline combines four distinct candidate generators over 154,019 MovieLens 25M users and 12,126 trained titles: (1) closed-form EASE (λ = 200) blended with ItemKNN (β = 0.9) as a top-500-per-column sparse matrix, (2) Content KNN built from sentence-transformers/all-MiniLM-L6-v2 title, genre, and tag embeddings, (3) a 2-block, 4-head Pre-Norm SASRec Transformer (d = 128, max_len = 50, dropout = 0.3) with learned gated content residual fusion, and (4) a 2-layer LightGCN (d = 128) capturing high-order user–item graph neighborhoods.',
      },
      {
        heading: 'Dual-Mode 11-Feature LambdaRank Stacking',
        body: 'For every query, candidate pools (top-120 per CF/neural model + top-100 content candidates) are merged and scored with 11 meta-features: raw scores and normalized ranks from all four families, cross-model agreement count (n_models_agree), log item popularity, and log user history length. Separate LightGBM LambdaRank rankers optimize listwise NDCG for existing MovieLens users (0.0673 NDCG@10, 31.51% HitRate@10, 30.1% coverage — 2.4× EASE) and cold-start new users (0.0681 NDCG@10, 31.23% HitRate@10).',
      },
      {
        heading: 'Inductive Cold-Start & Order-Aware Inference',
        body: 'Anonymous visitors build a custom watch history across the 62,423-movie catalogue, reorder titles chronologically so SASRec attends to recency, and receive instant personalized rankings without retraining. For unseen users, LightGCN computes an inductive user vector by mean-pooling the trained final item embeddings of their watched titles, seamlessly feeding the new-user LambdaRank stacker.',
      },
      {
        heading: 'Crash-Free Pure-NumPy Tree Scorer & TMDB UI',
        body: 'To eliminate PyTorch + LightGBM OpenMP runtime collisions on Windows Streamlit deployments, trained LightGBM boosters are parsed and evaluated through a dedicated pure-NumPy tree traversal engine (lgbm_numpy.py). The live Streamlit app supports both New User and Existing MovieLens User modes, real-time poster fetching via TMDB API with local JSON caching (poster_cache.json), and instant match-percentage badges.',
      },
    ],
    tablesSubtitle:
      'Verified offline evaluation across 11 models on MovieLens 25M (results_summary_v6.csv) alongside exact retrieval & LambdaRank hyperparameters (model_config_v6.json).',
    tables: [
      {
        id: 'movielens-benchmarks',
        kicker: 'Table 1 · MovieLens 25M Offline Benchmark (results_summary_v6.csv)',
        caption: 'Multi-stage LambdaRank stackers outperform every standalone CF, graph, sequential, and content baseline on both accuracy and catalogue diversity.',
        columns: ['Model', 'Recall@10', 'Recall@20', 'NDCG@10', 'HitRate@10', 'Coverage', 'Novelty'],
        rows: [
          { cells: ['Stacked (Proposed)', '0.0824', '0.1422', '0.0673', '31.51%', '30.08%', '9.93'], highlight: true },
          { cells: ['New-User Profile Stacked', '0.0826', '0.1408', '0.0681', '31.23%', '29.21%', '9.91'], highlight: true },
          { cells: ['AdaptiveHybrid', '0.0694', '0.1147', '0.0583', '26.39%', '9.14%', '8.91'] },
          { cells: ['EASE (λ = 200)', '0.0686', '0.1155', '0.0574', '27.22%', '12.51%', '9.37'] },
          { cells: ['ItemKNN', '0.0591', '0.1033', '0.0489', '22.57%', '5.57%', '8.75'] },
          { cells: ['LightGCN (2-Layer)', '0.0527', '0.0917', '0.0427', '20.20%', '2.70%', '8.27'] },
          { cells: ['PureSVD', '0.0494', '0.0834', '0.0406', '20.61%', '10.63%', '10.66'] },
          { cells: ['Popularity Baseline', '0.0436', '0.0753', '0.0364', '17.27%', '0.82%', '7.99'] },
          { cells: ['SASRec (Standalone)', '0.0265', '0.0470', '0.0215', '10.56%', '46.09%', '11.06'] },
          { cells: ['Content KNN (MiniLM)', '0.0155', '0.0277', '0.0124', '7.28%', '19.57%', '12.88'] },
        ],
      },
      {
        id: 'movielens-architecture',
        kicker: 'Table 2 · 4-Signal Architecture & Dual-Mode Stacker Spec (model_config_v6.json)',
        caption: 'Exact retrieval, fusion, and deployment configuration serving the Streamlit app.',
        columns: ['Pipeline Stage', 'Architecture / Config', 'Key Role in Ensemble'],
        rows: [
          { cells: ['Sparse CF Ensemble', 'EASE (λ = 200) + ItemKNN (β = 0.9), top-500/col', 'High-precision item–item co-occurrence backbone'] },
          { cells: ['Semantic Content KNN', 'all-MiniLM-L6-v2 embeddings (top-100 candidates)', 'Cold-item & niche genre/tag recall'] },
          { cells: ['Sequential Transformer', 'SASRec · 2 blocks · 4 heads · d = 128 · len = 50 · Pre-Norm', 'Order-aware intent & 46.1% tail coverage boost'] },
          { cells: ['Graph Collaborative', 'LightGCN · 2 layers · d = 128 + mean item-pool fallback', 'Multi-hop graph signals & inductive new-user vector'] },
          { cells: ['Listwise Reranker', 'LightGBM LambdaRank (11 features) · Pure-NumPy scorer', 'Fuses scores, ranks & agreement (+17.3% NDCG@10)'], highlight: true },
        ],
      },
    ],
    galleryLabels: [
      {
        tag: 'LIVE APP',
        caption: 'Ranked top-12 recommendations with TMDB posters',
        image: '/recommender-slide-1-recs.png',
      },
      {
        tag: 'COLD START',
        caption: 'Watch-history builder across 12.1K movies',
        image: '/recommender-slide-2-browse.png',
      },
      {
        tag: 'BENCHMARKS',
        caption: 'Stacked LambdaRank vs. 8 baselines (NDCG@10)',
        image: '/recommender-slide-3-benchmarks.png',
      },
    ],
  },
  {
    id: 'news-summarizer',
    index: '05',
    title: 'News Summarizer',
    subtitle: 'Fine-Tuned BART-Base Abstractive News Summarizer & Streamlit App',
    category: 'Natural Language Processing',
    year: '2025–2026',
    domain: 'Abstractive Summarization · Seq2Seq Transformers',
    stage: 'PyTorch · HuggingFace · Streamlit',
    accent: '#6395B0',
    secondary: '#FED7A5',
    motif: 'token-flow',
    summary:
      'End-to-end abstractive news summarization pipeline upgrading from an earlier Seq2Seq LSTM baseline to a fine-tuned facebook/bart-base encoder–decoder Transformer (139.4M parameters, 1,024-token context) trained across 35,133 steps on CNN/DailyMail v3.0.0 — paired with regex boilerplate cleaning, 4-beam decoding with 3-gram repetition blocking, and a live Streamlit inference app.',
    repoUrl: 'https://github.com/MeritSuwal/New-Summarization',
    stack: [
      'PyTorch',
      'HuggingFace Transformers',
      'BART-Base (139.4M)',
      'CNN/DailyMail v3.0.0',
      '4-Beam Search',
      'Regex Cleaning',
      'Streamlit',
      'SafeTensors',
    ],
    metrics: [
      { value: '139.4M', label: 'Fine-Tuned BART-Base Parameters (6E / 6D)' },
      { value: '1.6186', label: 'Best Val Loss at Step 35,133 (−11.1% NLL)' },
      { value: '1,024', label: 'Max Input Context Tokens (40–128 Out)' },
      { value: '~75%', label: 'Live Abstractive Compression (4-Beam)' },
    ],
    sections: [
      {
        heading: 'Upgrading From Seq2Seq LSTM to Fine-Tuned BART-Base',
        body: 'Evolving beyond an earlier 2-layer LSTM + Bahdanau attention prototype, this system fine-tunes facebook/bart-base (BartForConditionalGeneration: 6 encoder + 6 decoder layers, d_model = 768, 12 attention heads, 3,072 FFN dim, 50,265 BPE vocabulary) on the full abisee/cnn_dailymail v3.0.0 corpus (~287k train / 13.4k val / 11.5k test articles) for markedly stronger factual grounding and long-context coherence up to 1,024 input tokens.',
      },
      {
        heading: 'Domain-Specific News Boilerplate Cleaning',
        body: 'Real news feeds and CNN/DailyMail crawls contain noisy wire metadata that degrades abstractive decoders. A deterministic preprocessing stage (norm_ws + clean_article) strips multi-line DailyMail PUBLISHED/UPDATED timestamps, "Last updated at..." banners, (CNN) -- dateline headers, ||||| delimiters, and "Scroll down for the video" prompts before BPE tokenization.',
      },
      {
        heading: 'Validation Convergence & Constrained 4-Beam Decoding',
        body: 'Across 24 validation checkpoints spanning 35,133 optimization steps (models/val_history.csv), validation cross-entropy loss dropped monotonically from 1.8215 (step 1,500) to 1.6186 (step 35,133 — a −0.2030 / −11.1% reduction). Inference uses 4-beam search with length_penalty = 2.0, no_repeat_ngram_size = 3, min_length = 40, max_length = 128, and early stopping to block phrase loops while favoring crisp 3-sentence summaries.',
      },
      {
        heading: 'Interactive Streamlit App & Live CPU Inference',
        body: 'The fine-tuned SafeTensors weights (558 MB) are deployed inside a responsive Streamlit interface (app.py) with @st.cache_resource single-load caching and a 30-word input guard — summarizing 150–190 word English news articles in ~2.8–2.9 seconds on CPU with 71–76% abstractive compression.',
      },
    ],
    tablesSubtitle:
      'Verified architecture specs, validation checkpoints from models/val_history.csv, and live CPU inference runs on the fine-tuned BART-base checkpoint.',
    tables: [
      {
        id: 'bart-config',
        kicker: 'Table 1 · Fine-Tuned BART-Base Architecture & Decoding Spec',
        caption: 'Exact configuration loaded from models/news_summarizer_bart/config.json and generation_settings_used.json.',
        columns: ['Component', 'Setting / Value', 'Details'],
        rows: [
          { cells: ['Backbone', 'facebook/bart-base', '139,420,416 params · 6E / 6D · d=768 · 12 heads'], highlight: true },
          { cells: ['Training Dataset', 'CNN / DailyMail v3.0.0', 'Regex-cleaned news articles (1,024 max src tokens)'] },
          { cells: ['Decoding Strategy', '4-Beam Search', 'length_penalty = 2.0 · early_stopping = True'] },
          { cells: ['Output Constraints', '40 – 128 Tokens', 'no_repeat_ngram_size = 3 · 50,265 BPE vocab'] },
        ],
      },
      {
        id: 'bart-convergence',
        kicker: 'Table 2 · Validation Convergence & Live CPU Inference Runs',
        caption: 'Selected checkpoints from models/val_history.csv alongside live Streamlit summarization outputs on unseen articles.',
        columns: ['Checkpoint / Live Test', 'Metric', 'Result', 'Notes'],
        rows: [
          { cells: ['Step 1,500 (Initial Val)', 'Val NLL Loss', '1.8215', 'Early fine-tuning baseline'] },
          { cells: ['Step 15,000 (Midpoint)', 'Val NLL Loss', '1.6657', '−8.6% loss reduction'] },
          { cells: ['Step 35,133 (Best Ckpt)', 'Val NLL Loss', '1.6186', '−11.1% total reduction (−0.2030)'], highlight: true },
          { cells: ['Live Test 01 · Global Renewables', 'Compression', '186 → 45 words (−75.8%)', '2.93s CPU · 3 grounded sentences'] },
          { cells: ['Live Test 02 · Optical Laser Relay', 'Compression', '150 → 44 words (−70.7%)', '2.80s CPU · CNN/video noise stripped'] },
        ],
      },
    ],
    galleryLabels: [
      {
        tag: 'DEMO · ENERGY',
        caption: 'Renewable power article (186 → 45 words, −76%)',
        image: '/summarizer-slide-1-live.png',
      },
      {
        tag: 'CONVERGENCE',
        caption: 'BART-base validation loss (−11.1% over 35K steps)',
        image: '/summarizer-slide-2-curve.png',
      },
      {
        tag: 'DEMO · SPACE',
        caption: 'Optical laser relay article (150 → 44 words, −71%)',
        image: '/summarizer-slide-3-optical.png',
      },
    ],
  },
];
