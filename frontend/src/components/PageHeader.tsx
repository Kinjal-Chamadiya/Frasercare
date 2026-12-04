import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";

export interface Crumb {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  icon?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
}

export function PageHeader({ title, icon, crumbs = [], actions }: PageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · FraserCare PMS`;
  }, [title]);

  return (
    <header className="fc-page-head">
      <div>
        <h1 className="fc-page-title">
          {icon ? <span className="fc-title-icon">{icon}</span> : null}
          {title}
        </h1>
        {crumbs.length > 0 ? (
          <nav aria-label="Breadcrumb">
            <ol className="fc-crumbs">
              {crumbs.map((crumb, index) => (
                <li key={crumb.label}>
                  {index > 0 ? (
                    <span className="fc-crumb-sep" aria-hidden="true">
                      &gt;
                    </span>
                  ) : null}
                  {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>
      {actions ? <div className="fc-page-actions">{actions}</div> : null}
    </header>
  );
}
