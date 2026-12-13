import { AuraWeeklyDocument, type AuraWeeklyDocumentProps } from "./AuraWeeklyDocument";

export type VantaRiftLandingPageProps = AuraWeeklyDocumentProps & {
  firstPageOnly?: boolean;
};

export function VantaRiftLandingPage({
  firstPageOnly = false,
  ...props
}: VantaRiftLandingPageProps) {
  return (
    <AuraWeeklyDocument
      {...props}
      src={firstPageOnly ? "/landing-pages/vanta-rift-hero.html" : "/landing-pages/vanta-rift.html"}
      title={"Vanta Rift"}
    />
  );
}
