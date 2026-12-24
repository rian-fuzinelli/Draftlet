/**
 * "Small by design": how Draftlet works, drawn on graph paper, and what it
 * cannot do, said plainly. Everything here must stay technically accurate.
 */
export function SmallByDesign() {
  return (
    <section id="tech" className="tech" aria-labelledby="tech-title">
      <div className="tech__intro">
        <h2 id="tech-title" className="section-title">
          Small by design.
        </h2>
        <p className="section-sub">
          Draftlet is a folder of static files. When it runs, it runs in your browser tab and nowhere else. Here is the
          whole architecture.
        </p>
      </div>

      <figure className="graph">
        <Diagram />
        <figcaption className="sr-only">
          You type in the Draftlet tab in your browser. The tab saves drafts to the browser’s local storage on the same
          device. Exports go to a file on your disk. There is no server.
        </figcaption>
      </figure>

      <div className="tech__cols">
        <dl className="specs">
          <Spec k="Backend" v="None. There is no server to send drafts to." />
          <Spec k="Accounts" v="None. Nobody signs in, so there is nothing to sign up for." />
          <Spec k="Storage" v="Your browser’s localStorage, on this device only. Not encrypted: anyone using this browser profile can read it." />
          <Spec k="Hosting" v="Static files. GitHub Pages, any web server, or a folder on your disk." />
          <Spec k="Tracking" v="None. No analytics, no cookies, no font or CDN requests." />
          <Spec k="License" v="MIT. Read it, fork it, change it." />
        </dl>

        <div className="limits">
          <h3 className="limits__title">Honest limits</h3>
          <ul>
            <li>
              <b>Clearing site data clears your drafts.</b> Export anything you want to keep for a long time.
            </li>
            <li>
              <b>No sync.</b> Drafts written on your laptop are not on your phone. That is the trade for having no
              server.
            </li>
            <li>
              <b>Private windows forget.</b> Most browsers erase local storage when a private window closes.
            </li>
            <li>
              <b>Space is limited.</b> Browsers give a site roughly 5 MB of local storage. That is a lot of text, but
              not unlimited; Draftlet tells you if a save fails.
            </li>
            <li>
              <b>Images are links.</b> Draftlet does not store image files; it shows images from the addresses you write.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function Spec({ k, v }: { k: string; v: string }) {
  return (
    <div className="specs__row">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Diagram() {
  const ink = 'var(--ink)';
  return (
    <svg className="diagram" viewBox="0 0 880 370" role="img" aria-label="Architecture diagram">
      <defs>
        <marker id="dg-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M1 1 8 5 1 9" fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      {/* You */}
      <g transform="translate(30 98)">
        <circle cx="42" cy="34" r="17" fill="var(--sheet)" stroke={ink} strokeWidth="1.6" />
        <path d="M14 98c0-22 12-38 28-38s28 16 28 38" fill="var(--sheet)" stroke={ink} strokeWidth="1.6" />
        <text x="42" y="126" className="dg-label" textAnchor="middle">
          you
        </text>
      </g>

      <path d="M118 150h84" stroke={ink} strokeWidth="1.5" markerEnd="url(#dg-head)" />
      <text x="160" y="138" className="dg-note" textAnchor="middle">
        type
      </text>

      {/* Browser tab */}
      <g transform="translate(214 60)">
        <rect x="0" y="0" width="250" height="176" rx="8" fill="var(--sheet)" stroke={ink} strokeWidth="1.6" />
        <path d="M0 30h250" stroke={ink} strokeWidth="1.2" />
        <circle cx="16" cy="15" r="3.5" fill="var(--line-strong)" />
        <circle cx="28" cy="15" r="3.5" fill="var(--line-strong)" />
        <rect x="44" y="7" width="140" height="16" rx="8" fill="var(--paper-deep)" />
        <text x="54" y="19" className="dg-mono">
          draftlet / app
        </text>
        <rect x="18" y="48" width="100" height="110" rx="3" fill="var(--paper)" stroke="var(--line-strong)" />
        <rect x="132" y="48" width="100" height="110" rx="3" fill="var(--paper)" stroke="var(--line-strong)" />
        {[66, 82, 98, 114].map((y, i) => (
          <path key={y} d={`M28 ${y}h${[60, 76, 50, 68][i]}`} stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" opacity=".55" />
        ))}
        <path d="M142 68h56" stroke={ink} strokeWidth="5" strokeLinecap="round" />
        {[88, 102, 116].map((y) => (
          <path key={y} d={`M142 ${y}h70`} stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" opacity=".55" />
        ))}
        <text x="125" y="-12" className="dg-label" textAnchor="middle">
          your browser tab
        </text>
      </g>

      {/* Local storage */}
      <path d="M478 120h120" stroke={ink} strokeWidth="1.5" markerEnd="url(#dg-head)" />
      <path d="M598 150H478" stroke={ink} strokeWidth="1.5" markerEnd="url(#dg-head)" strokeDasharray="5 5" />
      <text x="538" y="108" className="dg-note" textAnchor="middle">
        saves as you type
      </text>
      <text x="538" y="172" className="dg-note" textAnchor="middle">
        reopens next time
      </text>
      <g transform="translate(612 84)">
        <ellipse cx="90" cy="16" rx="78" ry="16" fill="var(--sage-wash)" stroke={ink} strokeWidth="1.6" />
        <path d="M12 16v70c0 9 35 16 78 16s78-7 78-16V16" fill="var(--sage-wash)" stroke={ink} strokeWidth="1.6" />
        <path d="M12 51c0 9 35 16 78 16s78-7 78-16" fill="none" stroke={ink} strokeWidth="1.2" opacity=".5" />
        <text x="90" y="134" className="dg-label" textAnchor="middle">
          localStorage
        </text>
        <text x="90" y="154" className="dg-small" textAnchor="middle">
          same device, same browser
        </text>
      </g>

      {/* Export */}
      <path d="M339 238v50h104" stroke={ink} strokeWidth="1.5" markerEnd="url(#dg-head)" fill="none" />
      <text x="356" y="276" className="dg-note">
        export
      </text>
      <g transform="translate(452 266)">
        <path d="M0 0h34l10 10v34H0Z" fill="var(--sheet)" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M34 0v10h10" fill="none" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
        <text x="58" y="20" className="dg-label">
          a file on your disk
        </text>
        <text x="58" y="39" className="dg-mono">
          .md / .html
        </text>
      </g>

      {/* The server that is not there */}
      <g transform="translate(672 270)" className="dg-cloud">
        <path
          d="M30 62h112a26 26 0 0 0 2-52 34 34 0 0 0-64-6 24 24 0 0 0-42 18A22 22 0 0 0 30 62Z"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <path d="M20 4 158 70" stroke="var(--clay)" strokeWidth="2" strokeLinecap="round" />
        <text x="88" y="88" className="dg-note dg-note--clay" textAnchor="middle">
          no server. nothing to send to.
        </text>
      </g>
    </svg>
  );
}
