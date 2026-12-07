import MenuItems from "./menu-items";

export default function DesktopMenu({ authed }: { authed?: boolean }) {
  return (
    <div className="hidden xl:flex items-center">
      <MenuItems authed={authed} />
    </div>
  );
}
