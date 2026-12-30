import React, { memo } from 'react';

/**
 * High-craft 3:2 (900x600) widescreen architectural showcase mockups for each AI/ML project.
 * Memoized with React.memo & zero SVG <filter> nodes for locked 60fps dragging and FLIP morphs.
 */
function ProjectArtwork({ project, panelIndex = 0 }) {
  const slideImage = project.galleryLabels?.[panelIndex]?.image;
  if (slideImage) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#181a24] select-none">
        <img
          src={slideImage}
          alt={project.galleryLabels?.[panelIndex]?.caption || project.title}
          loading={panelIndex === 0 ? 'eager' : 'lazy'}
          draggable={false}
          className="h-full w-full object-cover select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/15"
          style={{ boxShadow: 'inset 0 0 28px rgba(10, 11, 16, 0.22)' }}
        />
      </div>
    );
  }

  const { motif, accent, secondary } = project;
  const uid = `${project.id}-${panelIndex}`;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#181a24] select-none">
      {/* Layered studio lighting backdrop matching dusk palette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            panelIndex === 1
              ? `radial-gradient(85% 80% at 78% 22%, ${secondary}44 0%, transparent 62%), radial-gradient(75% 70% at 18% 85%, ${accent}32 0%, transparent 68%), linear-gradient(135deg, #1b1e29 0%, #151720 100%)`
              : panelIndex === 2
              ? `radial-gradient(80% 75% at 22% 20%, ${accent}3e 0%, transparent 62%), radial-gradient(75% 70% at 82% 82%, ${secondary}38 0%, transparent 68%), linear-gradient(145deg, #1d1e28 0%, #14161e 100%)`
              : `radial-gradient(82% 76% at 28% 22%, ${accent}42 0%, transparent 62%), radial-gradient(75% 70% at 84% 78%, ${secondary}36 0%, transparent 68%), linear-gradient(140deg, #1d2230 0%, #14151e 100%)`,
        }}
      />

      {/* Subtle architectural dot/grid texture */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(254,215,165,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(254,215,165,0.22) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <svg
        viewBox="0 0 900 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.95" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`panel-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#242736" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#161822" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        {/* Shifted -28px upward so bottom-left card captions have clean breathing room in Grid & Tiles */}
        <g transform="translate(0, -28)">
        {/* Zero-cost soft offset shadow rects (replaces expensive SVG <feDropShadow> filter) */}
        <rect x="97" y="88" width="706" height="436" rx="26" fill="rgba(5,6,11,0.34)" />
        <rect x="103" y="82" width="694" height="432" rx="24" fill="rgba(6,7,12,0.48)" />

        {/* Framed glass device mockup */}
        <g>
          <rect
            x="105"
            y="68"
            width="690"
            height="432"
            rx="22"
            fill={`url(#panel-${uid})`}
            stroke="rgba(254,215,165,0.22)"
            strokeWidth="1.5"
          />
          {/* Window chrome header */}
          <rect x="105" y="68" width="690" height="42" rx="22" fill="rgba(255,255,255,0.03)" />
          <line x1="105" y1="110" x2="795" y2="110" stroke="rgba(254,215,165,0.12)" />
          <circle cx="132" cy="89" r="5" fill="#9E6752" fillOpacity="0.8" />
          <circle cx="150" cy="89" r="5" fill="#FED7A5" fillOpacity="0.65" />
          <circle cx="168" cy="89" r="5" fill="#73766A" fillOpacity="0.7" />
          <text
            x="196"
            y="93"
            fill="rgba(244,237,226,0.52)"
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1.6"
          >
            {project.title.toUpperCase()} // {project.galleryLabels?.[panelIndex]?.tag || 'PIPELINE'}
          </text>
          <rect x="692" y="79" width="80" height="20" rx="10" fill={accent} fillOpacity="0.16" stroke={accent} strokeOpacity="0.45" />
          <text x="732" y="93" textAnchor="middle" fill={accent} fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            ACTIVE
          </text>
        </g>

        {/* === MOTIF 1: INVIGILATE AIPS (distinct visuals per Case Study gallery panelIndex 0/1/2) === */}
        {motif === 'vision-mesh' && (
          <g>
            {/* Left Live Feed Box */}
            <rect x="132" y="132" width="385" height="260" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.14)" />
            {panelIndex === 1 ? (
              <>
                {/* Slide 2: YOLOv8 Multi-Face Presence Bounding Detection */}
                <rect x="166" y="182" width="150" height="162" rx="10" fill={accent} fillOpacity="0.06" stroke={accent} strokeWidth="2.2" />
                <rect x="166" y="164" width="112" height="18" rx="4" fill={accent} />
                <text x="174" y="177" fill="#181a24" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">FACE #1 · 0.97</text>
                <circle cx="241" cy="252" r="34" stroke={accent} strokeOpacity="0.55" strokeDasharray="4 4" />
                <circle cx="229" cy="245" r="3" fill={accent} />
                <circle cx="253" cy="245" r="3" fill={accent} />

                <rect x="340" y="204" width="144" height="140" rx="10" fill="#D96B52" fillOpacity="0.1" stroke="#D96B52" strokeWidth="2.2" strokeDasharray="6 4" />
                <rect x="340" y="186" width="128" height="18" rx="4" fill="#D96B52" />
                <text x="348" y="199" fill="#181a24" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">FACE #2 · FLAG</text>
                <circle cx="412" cy="268" r="28" stroke="#D96B52" strokeOpacity="0.65" strokeDasharray="3 3" />

                <text x="150" y="154" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  YOLOv8m MULTI-FACE · 43.35 FPS CUDA
                </text>
                <text x="150" y="378" fill="#D96B52" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  WIDER FACE: 96.1% ACC · 0.73 mAP@50 · 3-FRAME FLAG
                </text>
              </>
            ) : panelIndex === 2 ? (
              <>
                {/* Slide 3: MediaPipe Gaze Vector + Head-Pose Mesh */}
                <circle cx="315" cy="262" r="66" stroke={secondary} strokeWidth="1.5" strokeDasharray="4 4" />
                <ellipse cx="315" cy="262" rx="44" ry="56" stroke="rgba(244,237,226,0.34)" strokeWidth="1.3" />
                <path d="M271 262 H359 M315 206 V318" stroke="rgba(254,215,165,0.22)" strokeWidth="1" />
                {/* Off-screen gaze vector arrows */}
                <line x1="298" y1="248" x2="438" y2="220" stroke={accent} strokeWidth="2.4" />
                <line x1="334" y1="248" x2="444" y2="232" stroke={accent} strokeWidth="2.4" />
                <polygon points="448,218 434,214 437,227" fill={accent} />
                <polygon points="454,230 440,226 442,238" fill={accent} />
                <circle cx="298" cy="248" r="4" fill={accent} />
                <circle cx="334" cy="248" r="4" fill={accent} />
                <circle cx="315" cy="270" r="3.5" fill="#F4EDE2" />
                <text x="150" y="156" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  MEDIAPIPE 478-PT PnP · YAW +28.4° · EAR 0.17
                </text>
                <text x="150" y="378" fill="rgba(244,237,226,0.65)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  PANNs CNN14: 0.995 mAP · 97.0% ACC · 84.96 FPS
                </text>
              </>
            ) : (
              <>
                {/* Slide 1: Teacher-Anchored ArcFace-R50 512-D Identity Verification */}
                <path d="M215 168 H248 M215 168 V201" stroke={accent} strokeWidth="2.5" />
                <path d="M435 168 H402 M435 168 V201" stroke={accent} strokeWidth="2.5" />
                <path d="M215 352 H248 M215 352 V319" stroke={secondary} strokeWidth="2.5" />
                <path d="M435 352 H402 M435 352 V319" stroke={secondary} strokeWidth="2.5" />
                <circle cx="325" cy="260" r="70" stroke={`url(#g-${uid})`} strokeWidth="1.4" strokeDasharray="5 5" />
                <circle cx="325" cy="260" r="42" stroke="#F4EDE2" strokeOpacity="0.28" />
                <ellipse cx="325" cy="260" rx="86" ry="26" stroke={accent} strokeOpacity="0.45" transform="rotate(-14 325 260)" />
                <ellipse cx="325" cy="260" rx="86" ry="26" stroke={secondary} strokeOpacity="0.45" transform="rotate(14 325 260)" />
                {[
                  [298, 246], [352, 246], [325, 265], [306, 286], [344, 286], [325, 212], [325, 308],
                ].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="3.5" fill={i % 2 === 0 ? accent : '#F4EDE2'} />
                ))}
                <text x="150" y="156" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  ARCFACE-R50 · CLEAN 99.70% · 97.18 FPS
                </text>
                <text x="150" y="378" fill="rgba(244,237,226,0.55)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  −44.4% HARD EXAM ERR · 5-PT ALIGN · λ=10
                </text>
              </>
            )}

            {/* Right Telemetry Cards (vary by panelIndex) */}
            <rect x="536" y="132" width="232" height="118" rx="14" fill="#171923" stroke="rgba(254,215,165,0.12)" />
            <text x="556" y="158" fill="rgba(244,237,226,0.55)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
              {panelIndex === 1 ? 'WIDER FACE ACC' : panelIndex === 2 ? 'PANNs CNN14 mAP' : 'HARD EXAM LFW'}
            </text>
            <text x="556" y="196" fill={panelIndex === 1 ? '#D96B52' : accent} fontSize="30" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              {panelIndex === 1 ? '96.1%' : panelIndex === 2 ? '0.995' : '98.70%'}
            </text>
            <rect x="556" y="216" width="192" height="8" rx="4" fill="rgba(255,255,255,0.08)" />
            <rect x="556" y="216" width={panelIndex === 1 ? 132 : panelIndex === 2 ? 158 : 176} height="8" rx="4" fill={panelIndex === 1 ? '#D96B52' : `url(#g-${uid})`} />

            <rect x="536" y="266" width="232" height="126" rx="14" fill="#171923" stroke="rgba(254,215,165,0.12)" />
            <text x="556" y="292" fill="rgba(244,237,226,0.55)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
              {panelIndex === 2 ? 'PANNs SPEECH SPIKE' : 'PANNs AUDIO STREAM'}
            </text>
            {Array.from({ length: 20 }).map((_, i) => {
              const h =
                panelIndex === 2
                  ? 18 + Math.abs(Math.sin(i * 0.95 + 1.4)) * 54
                  : panelIndex === 1
                  ? 8 + Math.abs(Math.cos(i * 0.55)) * 28
                  : 10 + Math.abs(Math.sin(i * 0.72)) * 42;
              return (
                <rect
                  key={i}
                  x={556 + i * 9.5}
                  y={342 - h / 2}
                  width="4.5"
                  height={h}
                  rx="2.2"
                  fill={panelIndex === 2 && i > 6 && i < 15 ? accent : i % 4 === 0 ? accent : secondary}
                  fillOpacity={panelIndex === 2 && i > 6 && i < 15 ? 0.95 : i % 4 === 0 ? 0.9 : 0.45}
                />
              );
            })}

            {/* Bottom pipeline bar */}
            <rect x="132" y="408" width="636" height="64" rx="12" fill="#13151e" stroke="rgba(254,215,165,0.1)" />
            {['RESNET-50 ARCFACE', 'YOLOv8 DETECTOR', 'MEDIAPIPE GAZE', 'PANNs AUDIO'].map((lbl, idx) => {
              const active = panelIndex === 2 ? idx >= 2 : idx === panelIndex % 4;
              return (
                <g key={lbl}>
                  <rect x={148 + idx * 154} y="424" width="142" height="32" rx="8" fill={active ? accent : 'rgba(255,255,255,0.04)'} fillOpacity={active ? 0.16 : 1} stroke={active ? accent : 'rgba(254,215,165,0.12)'} />
                  <text x={219 + idx * 154} y="444" textAnchor="middle" fill={active ? accent : 'rgba(244,237,226,0.68)'} fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    {lbl}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* === MOTIF 2: ICRT (Slide 0: ResNet-101 Patches, Slide 1: Real Caption Output Proof, Slide 2: Beam Search k=5 Log) === */}
        {motif === 'attention-grid' && (
          <g>
            {panelIndex === 2 ? (
              <>
                <rect x="132" y="132" width="636" height="278" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.14)" />
                <text x="156" y="162" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  LIVE INFERENCE OUTPUT · BEAM SEARCH (k=5) · GLOVE 6B 300D
                </text>
                {[
                  { rank: '#1', cap: '"a person working on a laptop at a wooden desk in soft light"', score: 'logP -1.14', best: true },
                  { rank: '#2', cap: '"a person typing on a laptop computer on a desk"', score: 'logP -1.42', best: false },
                  { rank: '#3', cap: '"someone using a laptop computer near a lamp"', score: 'logP -1.68', best: false },
                  { rank: '#4', cap: '"a laptop computer sitting on top of a wooden table"', score: 'logP -1.91', best: false },
                ].map((row, i) => (
                  <g key={row.rank}>
                    <rect x="156" y={182 + i * 54} width="588" height="42" rx="9" fill={row.best ? accent : 'rgba(255,255,255,0.03)'} fillOpacity={row.best ? 0.14 : 1} stroke={row.best ? accent : 'rgba(254,215,165,0.12)'} />
                    <text x="174" y={208 + i * 54} fill={row.best ? accent : 'rgba(244,237,226,0.5)'} fontSize="11" fontFamily="IBM Plex Mono, monospace">{row.rank}</text>
                    <text x="212" y={208 + i * 54} fill="#F4EDE2" fontSize="12" fontFamily="IBM Plex Mono, monospace">{row.cap}</text>
                    <text x="728" y={208 + i * 54} textAnchor="end" fill={row.best ? accent : secondary} fontSize="10.5" fontFamily="IBM Plex Mono, monospace">{row.score}</text>
                  </g>
                ))}
                <rect x="132" y="426" width="636" height="48" rx="10" fill="#171923" stroke="rgba(254,215,165,0.12)" />
                <text x="156" y="455" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  SELECTED CAPTION · STREAMLIT + MONGODB SESSION LOGGED · LATENCY: 142ms
                </text>
              </>
            ) : (
              <>
                <rect x="132" y="132" width="290" height="290" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.14)" />
                {Array.from({ length: 25 }).map((_, i) => {
                  const col = i % 5;
                  const row = Math.floor(i / 5);
                  const hot = panelIndex === 1
                    ? (col >= 1 && col <= 3 && row >= 1 && row <= 2)
                    : (col + row) % 3 === 0 || (col === 2 && row === 2);
                  return (
                    <rect
                      key={i}
                      x={156 + col * 49}
                      y={156 + row * 49}
                      width="39"
                      height="39"
                      rx="7"
                      fill={hot ? accent : '#F4EDE2'}
                      fillOpacity={hot ? 0.38 : 0.05}
                      stroke={hot ? accent : 'rgba(254,215,165,0.16)'}
                    />
                  );
                })}

                <path d="M432 210 C475 210, 475 245, 518 245" stroke={accent} strokeWidth="2" strokeOpacity="0.8" />
                <path d="M432 276 C475 276, 475 276, 518 276" stroke={secondary} strokeWidth="2" strokeOpacity="0.75" />
                <path d="M432 342 C475 342, 475 307, 518 307" stroke={accent} strokeWidth="1.5" strokeOpacity="0.55" />

                <rect x="526" y="132" width="242" height="290" rx="14" fill="#171923" stroke="rgba(254,215,165,0.14)" />
                <text x="548" y="160" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  {panelIndex === 1 ? 'CROSS-ATTENTION TOKENS' : 'BEAM SEARCH DECODER (k=5)'}
                </text>
                {[
                  { tok: 'a person working', p: 0.91 },
                  { tok: 'on a laptop at', p: 0.87 },
                  { tok: 'a wooden desk', p: 0.84 },
                  { tok: 'in soft warm light', p: 0.79 },
                ].map((row, idx) => (
                  <g key={row.tok}>
                    <rect x="548" y={182 + idx * 54} width="198" height="40" rx="9" fill="rgba(255,255,255,0.03)" stroke={idx === panelIndex % 4 ? accent : 'rgba(254,215,165,0.12)'} />
                    <text x="560" y={206 + idx * 54} fill="#F4EDE2" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                      {row.tok}
                    </text>
                    <text x="734" y={206 + idx * 54} textAnchor="end" fill={accent} fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                      {row.p}
                    </text>
                  </g>
                ))}

                <rect x="132" y="438" width="636" height="36" rx="10" fill="#13151e" stroke="rgba(254,215,165,0.1)" />
                <text x="152" y="460" fill="rgba(244,237,226,0.68)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  ENCODER: ResNet-101 (2048-D)  →  EMBED: GloVe 6B 300D  →  MULTI-HEAD CROSS-ATTENTION
                </text>
              </>
            )}
          </g>
        )}

        {/* === MOTIF 3: MINIGPT FROM SCRATCH (Slide 0/1: Causal Mask + Block, Slide 2: Real Autoregressive Sample Terminal) === */}
        {motif === 'causal-mask' && (
          <g>
            {panelIndex === 2 ? (
              <>
                <rect x="132" y="132" width="636" height="340" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.16)" />
                <text x="156" y="162" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  $ python sample.py --ckpt minigpt_scratch.pt --temp 0.8 --max_tokens 180
                </text>
                <line x1="156" y1="176" x2="744" y2="176" stroke="rgba(254,215,165,0.12)" />
                {[
                  { t: 'PROMPT  > First Citizen:', col: accent },
                  { t: 'OUTPUT  > Before we proceed any further, hear me speak.', col: '#F4EDE2' },
                  { t: '          Speak, speak. You are all resolved rather to die', col: 'rgba(244,237,226,0.86)' },
                  { t: '          than to famish? Resolved, resolved! First, you', col: 'rgba(244,237,226,0.82)' },
                  { t: '          know Caius Marcius is chief enemy to the people.', col: 'rgba(244,237,226,0.78)' },
                ].map((ln, i) => (
                  <text key={i} x="156" y={210 + i * 32} fill={ln.col} fontSize="13" fontFamily="IBM Plex Mono, monospace">
                    {ln.t}
                  </text>
                ))}
                <rect x="156" y="384" width="588" height="64" rx="10" fill="#171923" stroke="rgba(254,215,165,0.12)" />
                <text x="176" y="410" fill="rgba(244,237,226,0.58)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  PARAMS: 10.7M (PURE PYTORCH) · BLOCK_SIZE: 256 · N_LAYER: 6 · N_HEAD: 6
                </text>
                <text x="176" y="432" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  VAL LOSS: 1.482 · TOP-K SAMPLING · ZERO EXTERNAL TRANSFORMER WRAPPERS
                </text>
              </>
            ) : (
              <>
                <rect x="132" y="132" width="320" height="320" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.14)" />
                {Array.from({ length: 8 }).map((_, r) =>
                  Array.from({ length: 8 }).map((__, c) => {
                    const vis = c <= r;
                    const op = vis ? (r === c ? 0.82 : 0.16 + 0.36 / (r - c + 1)) : 0.04;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={154 + c * 35}
                        y={154 + r * 35}
                        width="27"
                        height="27"
                        rx="5"
                        fill={vis ? (panelIndex === 1 && r === 5 ? secondary : accent) : '#F4EDE2'}
                        fillOpacity={panelIndex === 1 && r === 5 && vis ? 0.85 : op}
                        stroke={vis ? accent : 'rgba(254,215,165,0.1)'}
                        strokeOpacity={vis ? 0.55 : 0.15}
                      />
                    );
                  })
                )}

                <rect x="476" y="132" width="292" height="150" rx="14" fill="#171923" stroke="rgba(254,215,165,0.14)" />
                <text x="498" y="160" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  DECODER BLOCK (PYTORCH)
                </text>
                {['MultiHeadAttention(n_head=6)', 'LayerNorm + Residual Skip', 'FeedForward MLP (4x d_model)'].map((line, idx) => (
                  <g key={line}>
                    <rect x="498" y={176 + idx * 32} width="248" height="24" rx="6" fill={idx === panelIndex ? accent : 'rgba(255,255,255,0.04)'} fillOpacity={idx === panelIndex ? 0.18 : 1} stroke={idx === panelIndex ? accent : 'none'} />
                    <text x="510" y={192 + idx * 32} fill={idx === panelIndex ? accent : 'rgba(244,237,226,0.8)'} fontSize="11" fontFamily="IBM Plex Mono, monospace">
                      {line}
                    </text>
                  </g>
                ))}

                <rect x="476" y="298" width="292" height="154" rx="14" fill="#171923" stroke="rgba(254,215,165,0.14)" />
                <text x="498" y="326" fill="rgba(244,237,226,0.55)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  TRAINING LOSS CURVE (VAL 1.48)
                </text>
                <path
                  d="M498 424 C540 370, 588 352, 646 344 C684 339, 718 335, 748 332"
                  stroke={`url(#g-${uid})`}
                  strokeWidth="3"
                  fill="none"
                />
                <circle cx="748" cy="332" r="5" fill={accent} />
              </>
            )}
          </g>
        )}

        {/* === MOTIF 4: SASREC RECOMMENDER === */}
        {motif === 'sequence-wave' && (
          <g>
            <rect x="132" y="132" width="636" height="218" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.14)" />
            <text x="156" y="162" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
              SELF-ATTENTIVE SEQUENTIAL HISTORY (SASRec v2)
            </text>
            {[205, 255, 305].map((y, idx) => (
              <g key={y}>
                <path
                  d={`M164 ${y} Q450 ${y - 54 - idx * 6}, 736 ${y}`}
                  stroke={`url(#g-${uid})`}
                  strokeWidth={idx === 1 ? 2.4 : 1.3}
                  strokeOpacity={0.35 + idx * 0.2}
                />
                {[180, 290, 400, 510, 620, 720].map((x, j) => (
                  <circle
                    key={j}
                    cx={x}
                    cy={y - Math.sin((j + 1) * 0.55) * 14}
                    r={j === 5 ? 8 : 5}
                    fill={j === 5 ? accent : '#F4EDE2'}
                    fillOpacity={j === 5 ? 0.95 : 0.45}
                  />
                ))}
              </g>
            ))}

            {[
              { k: 'MODEL', v: 'SASRec Improved v2' },
              { k: 'ATTENTION', v: 'Causal Multi-Head' },
              { k: 'OUTPUT', v: 'Top-K Next Item' },
            ].map((card, i) => (
              <g key={card.k}>
                <rect x={132 + i * 218} y="370" width="200" height="96" rx="14" fill="#171923" stroke="rgba(254,215,165,0.14)" />
                <text x={152 + i * 218} y="398" fill="rgba(244,237,226,0.5)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                  {card.k}
                </text>
                <text x={152 + i * 218} y="434" fill={i === 0 ? accent : '#F4EDE2'} fontSize="16" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                  {card.v}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* === MOTIF 5: NEWS SUMMARIZER === */}
        {motif === 'token-flow' && (
          <g>
            <rect x="132" y="132" width="265" height="334" rx="14" fill="#13151e" stroke="rgba(254,215,165,0.14)" />
            <text x="154" y="160" fill="rgba(244,237,226,0.55)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
              SOURCE ARTICLE TOKENS
            </text>
            {[182, 206, 230, 254, 278, 302, 326, 350, 374, 398, 422].map((y, i) => (
              <rect
                key={y}
                x="154"
                y={y}
                width={215 - (i % 3) * 32}
                height="9"
                rx="4.5"
                fill={i % 4 === 0 ? accent : '#F4EDE2'}
                fillOpacity={i % 4 === 0 ? 0.55 : 0.16}
              />
            ))}

            {/* Attention Convergence */}
            <path d="M406 205 C455 205, 455 298, 502 298" stroke={accent} strokeWidth="2" />
            <path d="M406 298 L502 298" stroke={secondary} strokeWidth="2" />
            <path d="M406 392 C455 392, 455 298, 502 298" stroke={accent} strokeWidth="1.6" strokeOpacity="0.6" />
            <circle cx="454" cy="298" r="22" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.8" />
            <text x="454" y="302" textAnchor="middle" fill={accent} fontSize="10" fontFamily="IBM Plex Mono, monospace">
              ATTN
            </text>

            <rect x="510" y="180" width="258" height="236" rx="14" fill="#171923" stroke={accent} strokeOpacity="0.35" />
            <text x="532" y="210" fill={accent} fontSize="11" fontFamily="IBM Plex Mono, monospace">
              ABSTRACTIVE SUMMARY
            </text>
            <rect x="532" y="232" width="214" height="12" rx="6" fill={accent} fillOpacity="0.82" />
            <rect x="532" y="256" width="184" height="12" rx="6" fill={secondary} fillOpacity="0.65" />
            <rect x="532" y="280" width="146" height="12" rx="6" fill="#F4EDE2" fillOpacity="0.38" />
            <text x="532" y="352" fill="rgba(244,237,226,0.55)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
              2-LAYER LSTM · 300D EMBED
            </text>
            <text x="532" y="378" fill="#F4EDE2" fontSize="12" fontFamily="IBM Plex Mono, monospace">
              EVALUATED WITH BLEU SCORE
            </text>
          </g>
        )}

        </g>
      </svg>
    </div>
  );
}

export default memo(
  ProjectArtwork,
  (prev, next) => prev.project.id === next.project.id && prev.panelIndex === next.panelIndex
);
