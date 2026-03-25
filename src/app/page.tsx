import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <h1>Mango Test</h1>
      <p>Exercises:</p>
      <ul>
        <li>
          <Link href="/exercise1">exercise1</Link>
        </li>
        <li>
          <Link href="/exercise2">exercise2</Link>
        </li>
      </ul>
    </main>
  );
}

