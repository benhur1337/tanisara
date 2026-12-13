import Link from "next/link";
import { getDictionary } from "@/lib/dictionary";

// Rendered for unknown pages inside a language. Uses Thai, the site's primary language,
// with English alongside, because the requested language may itself be the unknown part.
export default function NotFound() {
  const th = getDictionary("th");
  const en = getDictionary("en");
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <h1>{th.common.notFoundTitle}</h1>
      <p lang="en" className="mt-1 font-display text-xl text-muted">
        {en.common.notFoundTitle}
      </p>
      <p className="measure mt-4">{th.common.notFoundText}</p>
      <ul className="mt-6 flex flex-wrap gap-3">
        <li>
          <Link href="/th" className="btn-primary">
            {th.common.backHome}
          </Link>
        </li>
        <li>
          <Link href="/en" lang="en" className="btn-secondary">
            {en.common.backHome}
          </Link>
        </li>
      </ul>
    </div>
  );
}
