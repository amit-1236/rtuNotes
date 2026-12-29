import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSubject } from "../api";
import { getResourceUnit, UNITS } from "../resources";
import PageHead from "../components/PageHead";
import { subjectPage } from "../seo";
import { ordinals } from "../data/semesters";

const RESOURCE_TABS = [
  { id: "all", label: "All resources", icon: "▦" },
  { id: "notes", label: "Notes", icon: "▤" },
  { id: "book", label: "Books", icon: "▣" },
  { id: "pyq", label: "PYQ", icon: "▧" },
  { id: "other", label: "Other", icon: "⌁" },
];

function getResourceType(resource) {
  const type = String(resource.type || "other").toLowerCase();
  return ["notes", "book", "pyq"].includes(type) ? type : "other";
}

function getPreviewUrl(url) {
  if (!url) return null;
  try {
    const parsedUrl = new URL(url);
    const driveFile = parsedUrl.pathname.match(/\/file\/d\/([^/]+)/);
    const driveId = driveFile?.[1] || parsedUrl.searchParams.get("id");
    if (parsedUrl.hostname.endsWith("drive.google.com") && driveId) {
      return `https://drive.google.com/file/d/${driveId}/preview`;
    }
    if (parsedUrl.pathname.toLowerCase().endsWith(".pdf")) return url;
  } catch {
    return null;
  }
  return null;
}

function getPaperYear(resource) {
  const match = String(resource.title || "").match(/\b(?:19|20)\d{2}\b/);
  return match?.[0] || "—";
}

function getPaperType(resource) {
  const title = String(resource.title || "").toLowerCase();
  if (/supp|supply|back\s*paper/.test(title)) return "Supplementary";
  return "Regular";
}

function ResourceCard({ resource, kind }) {
  const previewUrl = getPreviewUrl(resource.url);
  const icon = kind === "notes" ? "▤" : "▣";
  const unit = getResourceUnit(resource);
  const unitLabel = unit ? `Unit ${unit}` : "All Units";

  return (
    <article className={`document-card document-card-${kind}`}>
      <div className="document-card-heading">
        <span className="document-icon" aria-hidden="true">{icon}</span>
        <div className="document-card-title">
          <h3>{resource.title}</h3>
          <p>{kind === "book" ? "Book" : "Notes"} · {unitLabel}</p>
        </div>
        <a className="document-open" href={resource.url} target="_blank" rel="noreferrer" aria-label={`Open ${resource.title}`}>
          ↗
        </a>
      </div>
      {previewUrl ? (
        <iframe
          className="document-preview"
          src={previewUrl}
          title={`Preview: ${resource.title}`}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="document-preview-placeholder">
          <span aria-hidden="true">{icon}</span>
          <strong>Document preview</strong>
          <small>Open the file to view this resource.</small>
        </div>
      )}
      <div className="document-card-footer">
        <span>{previewUrl ? "Preview available" : "External resource"}</span>
        <a href={resource.url} target="_blank" rel="noreferrer">Open resource <span aria-hidden="true">↗</span></a>
      </div>
    </article>
  );
}

function UnitResourceList({ resources, kind }) {
  const resourcesByUnit = Object.fromEntries(UNITS.map((unit) => [unit, []]));
  const allUnitResources = [];
  resources.forEach((resource) => {
    const unit = getResourceUnit(resource);
    if (unit) resourcesByUnit[unit].push(resource);
    else allUnitResources.push(resource);
  });

  const hasResources = resources.length > 0;
  if (!hasResources) {
    return (
      <div className="resource-empty glass">
        <span aria-hidden="true">{kind === "notes" ? "▤" : "▣"}</span>
        <h2>No {kind === "book" ? "books" : "notes"} available yet</h2>
        <p>Resources added for this subject will appear here, organized by unit.</p>
      </div>
    );
  }

  return (
    <div className="unit-list">
      {allUnitResources.length > 0 && (
        <section className="unit-section unit-section-all glass">
          <div className="unit-heading">
            <div className="unit-icon" aria-hidden="true">ALL</div>
            <div>
              <h2>All Units</h2>
              <p className="muted">
                {allUnitResources.length} {kind === "book" ? "book" : "note"}{allUnitResources.length === 1 ? "" : "s"} · Complete subject
              </p>
            </div>
          </div>
          <div className="document-grid">
            {allUnitResources.map((resource) => <ResourceCard key={resource._id} resource={resource} kind={kind} />)}
          </div>
        </section>
      )}
      {UNITS.filter((unit) => resourcesByUnit[unit].length > 0).map((unit) => (
        <section className="unit-section glass" key={unit}>
          <div className="unit-heading">
            <div className="unit-icon" aria-hidden="true">{String(unit).padStart(2, "0")}</div>
            <div>
              <h2>Unit {unit}</h2>
              <p className="muted">{resourcesByUnit[unit].length} {kind === "book" ? "book" : "note"}{resourcesByUnit[unit].length === 1 ? "" : "s"}</p>
            </div>
          </div>
          <div className="document-grid">
            {resourcesByUnit[unit].map((resource) => <ResourceCard key={resource._id} resource={resource} kind={kind} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function PyqTable({ resources }) {
  if (!resources.length) {
    return (
      <div className="resource-empty glass">
        <span aria-hidden="true">▧</span>
        <h2>No previous year papers available yet</h2>
        <p>Previous year papers added for this subject will appear here.</p>
      </div>
    );
  }

  return (
    <div className="pyq-table-wrap glass">
      <table className="pyq-table">
        <thead>
          <tr><th scope="col">Year</th><th scope="col">Paper</th><th scope="col">Type</th><th scope="col">Download</th></tr>
        </thead>
        <tbody>
          {resources.map((resource) => (
            <tr key={resource._id}>
              <td><span className="pyq-year">{getPaperYear(resource)}</span></td>
              <td className="pyq-paper-name">{resource.title}</td>
              <td><span className="pyq-type">{getPaperType(resource)}</span></td>
              <td><a className="pyq-download" href={resource.url} target="_blank" rel="noreferrer"><span aria-hidden="true">↓</span> Download</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OtherResources({ resources }) {
  if (!resources.length) {
    return (
      <div className="resource-empty glass">
        <span aria-hidden="true">⌁</span>
        <h2>No other resources available yet</h2>
        <p>Syllabi and other subject files will appear here.</p>
      </div>
    );
  }
  return (
    <div className="unit-resources other-resource-list">
      {resources.map((resource) => (
        <a key={resource._id} href={resource.url} target="_blank" rel="noreferrer" className="unit-resource">
          <span className="file-icon" aria-hidden="true">FILE</span>
          <span className="file-name"><strong>{resource.title}</strong><small>{resource.type}</small></span>
          <span className="file-open">Open ↗</span>
        </a>
      ))}
    </div>
  );
}

export default function Subject({ snapshot }) {
  const { slug } = useParams();
  const [data, setData] = useState(snapshot?.subject.slug === slug ? snapshot : null);
  const loadingLinks = data === snapshot;
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getSubject(slug, { signal: controller.signal }).then(setData).catch(error => {
      if (!controller.signal.aborted) setData({ error: true, missing: error.status === 404 });
    });
    return () => controller.abort();
  }, [slug]);

  const resources = data?.resources || [];

  if (!data) return <><PageHead page={{ title: "RTU subject resources" }} /><p>Loading subject resources...</p></>;
  if (data.error) {
    const title = data.missing ? "Subject not found" : "Could not load resources";
    return (
      <>
        <PageHead page={{ title, noindex: data.missing }} />
        <h1>{title}</h1>
        <Link className="link" to="/years">Browse RTU years →</Link>
      </>
    );
  }

  return (
    <article className="subject-page">
      <PageHead page={subjectPage(data)} />
      <Link to={`/year/${data.subject.year}`} className="back">← Back to subjects</Link>
      <header className="subject-heading">
        <div>
          <p className="subject-eyebrow">RTU B.Tech · {ordinals[data.subject.year]} year</p>
          <h1>{data.subject.name} <span>Resources</span></h1>
          <p className="muted subject-intro">
            {resources.length ? "Browse available study materials by type or unit." : "Materials are being added. "}
            {!resources.length && <Link to="/request-notes" className="link">Request notes or PYQs →</Link>}
          </p>
        </div>
        {!loadingLinks && <label className="resource-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search resources..." aria-label="Search resources" />
        </label>}
      </header>

      {loadingLinks ? (
        <section className="glass catalog-preview">
          <h2>Study materials</h2>
          <ul>{resources.map((item, index) => <li key={index}>{item.title} · {item.type}</li>)}</ul>
          <p role="status">Loading current links…</p>
        </section>
      ) : (
        <SubjectFiles resources={resources} activeTab={activeTab} setActiveTab={setActiveTab} search={search} />
      )}
    </article>
  );
}

function SubjectFiles({ resources, activeTab, setActiveTab, search }) {
  const filteredResources = useMemo(() => {
    const query = search.trim().toLowerCase();
    return resources.filter((resource) => {
      const matchesTab = activeTab === "all" || getResourceType(resource) === activeTab;
      const matchesSearch = !query || `${resource.title} ${resource.type}`.toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [resources, activeTab, search]);

  const resourcesByType = Object.fromEntries(["notes", "book", "pyq", "other"].map((type) => [
    type,
    filteredResources.filter((resource) => getResourceType(resource) === type),
  ]));

  return (
    <>
      <nav className="subject-resource-tabs" aria-label="Resource categories" role="tablist">
        {RESOURCE_TABS.map((tab) => {
          const count = tab.id === "all"
            ? resources.length
            : resources.filter((resource) => getResourceType(resource) === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`resource-tab${activeTab === tab.id ? " active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span aria-hidden="true">{tab.icon}</span>{tab.label}<small>{count}</small>
            </button>
          );
        })}
      </nav>

      {activeTab === "all" ? (
        <div className="resource-sections">
          {resourcesByType.notes.length > 0 && <section className="resource-category"><div className="resource-section-heading"><h2>Notes</h2><span>{resourcesByType.notes.length} files</span></div><UnitResourceList resources={resourcesByType.notes} kind="notes" /></section>}
          {resourcesByType.book.length > 0 && <section className="resource-category"><div className="resource-section-heading"><h2>Books</h2><span>{resourcesByType.book.length} files</span></div><UnitResourceList resources={resourcesByType.book} kind="book" /></section>}
          {resourcesByType.pyq.length > 0 && <section className="resource-category"><div className="resource-section-heading"><h2>Previous year papers</h2><span>{resourcesByType.pyq.length} papers</span></div><PyqTable resources={resourcesByType.pyq} /></section>}
          {resourcesByType.other.length > 0 && <section className="resource-category"><div className="resource-section-heading"><h2>Other resources</h2><span>{resourcesByType.other.length} files</span></div><OtherResources resources={resourcesByType.other} /></section>}
          {!filteredResources.length && <div className="resource-empty glass"><span aria-hidden="true">⌕</span><h2>No resources found</h2><p>Try another search, or check back later for new subject files.</p></div>}
        </div>
      ) : activeTab === "notes" || activeTab === "book" ? (
        <section className="selected-resource-view" role="tabpanel">
          <div className="resource-section-heading"><h2>{activeTab === "book" ? "Books" : "Notes"}</h2><span>{filteredResources.length} files</span></div>
          <UnitResourceList resources={filteredResources} kind={activeTab} />
        </section>
      ) : activeTab === "pyq" ? (
        <section className="selected-resource-view" role="tabpanel">
          <div className="resource-section-heading"><h2>Previous year papers</h2><span>{filteredResources.length} papers</span></div>
          <PyqTable resources={filteredResources} />
        </section>
      ) : (
        <section className="selected-resource-view" role="tabpanel">
          <div className="resource-section-heading"><h2>Other resources</h2><span>{filteredResources.length} files</span></div>
          <OtherResources resources={filteredResources} />
        </section>
      )}
    </>
  );
}
