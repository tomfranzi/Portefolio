import { useId } from 'react';
import { Check, Fingerprint, LockKeyhole, ShieldCheck, UserRound, UsersRound } from 'lucide-react';

function Rack({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-78 24 0 52 78 24 0 -4Z" fill="#060d1f" opacity=".58" />
      {[16, 0, -16].map((offset) => (
        <g transform={`translate(0 ${offset})`} key={offset}>
          <path
            d="M-74 0 0 26 74 0 74 12 0 39 -74 12Z"
            fill="#183c60"
            stroke="currentColor"
            strokeWidth=".8"
          />
          <path d="M-74 0 0 26 74 0 0 -26Z" fill="#28567d" stroke="currentColor" strokeWidth="1.2" />
          <path d="M0 26 74 0 74 12 0 39Z" fill="#071d37" stroke="currentColor" strokeWidth=".8" />
          <path d="M-64 9 -32 20" stroke="#90d5ff" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M16 27 60 11" stroke="currentColor" strokeWidth="4" strokeDasharray="2 4" />
          <circle className="blink" cx="-10" cy="29" r="2" fill="#8affdd" />
        </g>
      ))}
      <g transform="translate(-18 -74)">
        <ShieldCheck size={36} strokeWidth={1.5} />
      </g>
      <text x="0" y="84">
        {label}
      </text>
    </g>
  );
}

function Cluster({ connected }: { connected: boolean }) {
  return (
    <>
      <g stroke="currentColor" opacity=".23" fill="none">
        {[0, 1, 2].map((n) => (
          <path
            key={n}
            d={`M-20 ${70 + n * 18} 270 ${175 + n * 18} 560 ${70 + n * 18} M-20 ${218 + n * 18} 270 ${113 + n * 18} 560 ${218 + n * 18}`}
          />
        ))}
      </g>
      <Rack x={122} y={142} label="FortiGate A" />
      <Rack x={418} y={142} label="FortiGate B" />
      <path d="M196 146 H344" stroke="currentColor" opacity=".45" strokeDasharray="4 5" />
      <path
        className="relay"
        d={connected ? 'M196 146 H344' : 'M196 146 H249 M344 146 H291'}
        stroke={connected ? '#75efda' : '#ffc28e'}
        strokeWidth="3"
        strokeDasharray="10 42"
      />
      <circle cx="270" cy="146" r="19" fill="#101c31" stroke={connected ? '#75efda' : '#ffc28e'} />
      <path
        d={connected ? 'M262 145l6 6 10-11' : 'M264 140l12 12m0-12-12 12'}
        fill="none"
        stroke={connected ? '#75efda' : '#ffc28e'}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <text x="270" y="109" fill={connected ? '#75efda' : '#ffc28e'}>
        {connected ? 'Lien actif' : 'Lien HA'}
      </text>
    </>
  );
}

function Deploy({ offline }: { offline: boolean }) {
  return (
    <>
      <rect x="194" y="25" width="152" height="48" rx="9" stroke="currentColor" fill="#112d43" />
      <text x="270" y="55">
        Terraform
      </text>
      <path
        d="M270 73V95Q270 113 252 113H141Q123 113 123 131V149 M270 73V95Q270 113 288 113H399Q417 113 417 131V149"
        stroke="currentColor"
        fill="none"
        opacity=".55"
      />
      <path
        className="relay"
        d="M270 73V113H123V149 M270 73V113H417V149"
        stroke="currentColor"
        strokeDasharray="20 150"
        strokeWidth="3"
        fill="none"
      />
      <text x="270" y="142">
        Ansible
      </text>
      {[123, 417].map((x, i) => (
        <g key={x} transform={`translate(${x} 149)`}>
          <rect x="-78" width="156" height="98" rx="13" stroke="currentColor" fill="#122d42" />
          <text y="28">{i ? 'TEST' : 'DEV'}</text>
          <text className="small-label" y="51">
            Flask · PostgreSQL
          </text>
          <text y="80" fill={offline && i ? '#ffc28e' : '#88f3da'}>
            {offline && i ? 'HTTP 503' : 'HTTP 200'}
          </text>
        </g>
      ))}
    </>
  );
}

function Handoff({ stage }: { stage: number }) {
  return (
    <>
      <path d="M90 140H450" stroke="currentColor" opacity=".3" />
      <path className="relay" d="M90 140H450" stroke="currentColor" strokeWidth="3" strokeDasharray="11 84" />
      {[UserRound, UsersRound, LockKeyhole].map((Icon, index) => (
        <g key={index} transform={`translate(${90 + index * 180} 140)`}>
          <circle r="55" opacity={index === stage ? 0.6 : 0.16} stroke="currentColor" fill="none" />
          <circle r="44" stroke="currentColor" fill={stage === index ? 'currentColor' : '#1a2043'} />
          <Icon
            x="-21"
            y="-21"
            size={42}
            strokeWidth={1.5}
            color={stage === index ? '#101b33' : 'currentColor'}
          />
          <text y="91">{['Attribution', 'Transfert', 'Reprise'][index]}</text>
        </g>
      ))}
    </>
  );
}

function Signal() {
  return (
    <>
      {[40, 66, 92, 118].map((r) => (
        <circle key={r} cx="270" cy="140" r={r} fill="none" stroke="currentColor" opacity=".17" />
      ))}
      {Array.from({ length: 75 }, (_, i) => {
        const amplitude =
          5 + Math.abs(Math.sin(i * 5.3) * Math.sin(i * 0.21)) * (90 - Math.abs(i - 37) * 2.2);
        return (
          <path
            key={i}
            className="bar"
            d={`M${48 + i * 6} ${140 - amplitude}v${amplitude * 2}`}
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ animationDelay: `${-i * 0.078}s` }}
          />
        );
      })}
      <text x="270" y="252">
        YAMNet · MQTT
      </text>
    </>
  );
}

function Versions() {
  return (
    <>
      <Fingerprint x="55" y="69" size={142} strokeWidth={0.85} />
      <path d="M55 140H197" className="scan-line" stroke="currentColor" strokeWidth="2" />
      {['FortiOS 7.6.x', 'FortiClient Windows'].map((name, i) => (
        <g key={name} transform={`translate(225 ${66 + 84 * i})`}>
          <rect width="280" height="62" rx="9" fill="#0b2337" stroke="currentColor" opacity=".78" />
          <Check x="17" y="18" size={26} />
          <text x="155" y="37">
            {name}
          </text>
        </g>
      ))}
    </>
  );
}

export function CaseArt({ slug, variant = 0 }: { slug: string; variant?: number }) {
  const pattern = useId();
  const image =
    slug === 'terrarium'
      ? 'terrarium'
      : slug === 'expressions'
        ? 'emotion'
        : slug === 'portfolio'
          ? 'site'
          : null;
  return (
    <div className={'study-art art-' + slug} aria-hidden="true">
      {image ? (
        <img src={`/images/${image}.webp`} loading="lazy" decoding="async" alt="" />
      ) : (
        <svg viewBox="0 0 540 280" focusable="false">
          <defs>
            <pattern id={pattern} width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r=".9" fill="currentColor" opacity=".24" />
            </pattern>
          </defs>
          <rect width="540" height="280" fill={`url(#${pattern})`} />
          {slug === 'fortigate' && <Cluster connected={variant === 1} />}
          {slug === 'quicknotes' && <Deploy offline={variant === 1} />}
          {slug === 'tickets' && <Handoff stage={variant} />}
          {slug === 'heimdall' && <Signal />}
          {slug === 'veille' && <Versions />}
        </svg>
      )}
    </div>
  );
}
