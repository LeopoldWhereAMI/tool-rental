import Link from "next/link";
import Navigation from "./Navigation/Navigation";
import Logo from "../ui/Logo/Logo";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  return (
    <aside className={styles.aside}>
      <div className={styles.logo}>
        <Link href="/">
          <Logo />
        </Link>
      </div>
      <Navigation />
    </aside>
  );
}
