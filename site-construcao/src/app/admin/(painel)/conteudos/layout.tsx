import { PageTitle } from "@/components/admin/fields";
import { ContentTabs } from "./tabs";

export default function ConteudosLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageTitle title="Conteúdos do site" subtitle="Textos e imagens das secções fixas do website." />
      <ContentTabs />
      {children}
    </>
  );
}
