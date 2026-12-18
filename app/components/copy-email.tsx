"use client";
import { useEffect, useState } from "react";

/**
 * Copies the address for anyone whose mail client isn't the one a
 * `mailto:` opens. The confirmation is announced through a live region
 * as well as shown, so it reaches a screen reader too.
 */
export function CopyEmail({
	email,
	className = "",
}: {
	email: string;
	className?: string;
}) {
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timer);
	}, [copied]);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(email);
			setCopied(true);
		} catch {
			// Clipboard blocked (insecure origin, permissions): the address
			// is on screen and selectable, so there is nothing to recover.
		}
	};

	return (
		<button
			type="button"
			onClick={copy}
			className={`hit font-mono text-[12px] uppercase tracking-[.16em] text-graphite-faint transition-colors duration-200 hover:text-vermillion ${className}`}
		>
			<span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
		</button>
	);
}
