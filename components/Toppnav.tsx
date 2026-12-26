import Toppmeny from "./start/Toppmeny";

export default function Toppnav({ active }: { active?: string }) {
  return (
    <div className="startsida ap-rot ap-undersida">
      <Toppmeny active={active} navTema="light" />
    </div>
  );
}
