import Link from "next/link";

export default function NotFound() {
  return (
    <div className="av-hero fade-in">
      <h1 className="flicker">404</h1>
      <div className="sub">
        GAME NOT FOUND <span className="blink">_</span>
      </div>
      <div style={{ marginTop: 32 }}>
        <Link href="/" className="btn lg">BACK TO VAULT</Link>
      </div>
    </div>
  );
}
