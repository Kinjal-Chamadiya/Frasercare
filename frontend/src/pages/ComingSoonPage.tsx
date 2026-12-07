import { useLocation } from "react-router-dom";
import { titleForPath } from "../navigation";
import { Button } from "../components/Button";
import { PageHeader } from "../components/PageHeader";

interface ComingSoonPageProps {
  title?: string;
  description?: string;
}

export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  const { pathname } = useLocation();
  const resolved = title ?? titleForPath(pathname) ?? "This module";

  return (
    <>
      <PageHeader
        title={resolved}
        crumbs={[{ label: "Dashboard", to: "/" }, { label: resolved }]}
      />
      <section className="fc-card fc-soon">
        <h2>Coming soon</h2>
        <p>
          {description ??
            (pathname.startsWith("/settings")
              ? `${resolved} is not part of pharmacy and location setup yet.`
              : `${resolved} is not part of the P1-01 prescription workflow.`)}
        </p>
        <Button to="/prescriptions">Go to prescriptions</Button>
      </section>
    </>
  );
}
