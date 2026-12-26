import Sidfot from "./Sidfot";
import Toppnav from "./Toppnav";

export default function SiteFrame({
  children,
  centre,
  active,
}: {
  children: React.ReactNode;
  centre: string;
  active?: string;
}) {
  return (
    <div className="sidram">
      <Toppnav active={active} />
      <main id="ap-main" data-avdelning={active} aria-label={centre} className="flex-1 flex flex-col">
        {children}
      </main>
      <Sidfot />
    </div>
  );
}
