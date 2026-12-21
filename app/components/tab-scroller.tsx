"use client";
import { useEffect, useRef } from "react";

/**
 * The scrolling row inside a `TabStrip`.
 *
 * On a phone the tabs can run past the folder's edge, and with the
 * scrollbar hidden a hard-cropped tab was the only clue that more sat
 * off-screen: the Contact tab, and the active one on /blog and
 * /contact, simply weren't visible. This marks which side has more
 * (`data-more`, which `global.css` turns into an edge fade) and brings
 * the active tab into view on mount and whenever it changes.
 *
 * Horizontal `scrollLeft` maths, not `scrollIntoView`, which would also
 * scroll the page vertically to reach a sticky header.
 */
export function TabScroller({ children }: { children: React.ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		const mark = () => {
			const max = el.scrollWidth - el.clientWidth;
			const left = el.scrollLeft > 2;
			const right = el.scrollLeft < max - 2;
			el.dataset.more =
				left && right ? "both" : left ? "left" : right ? "right" : "none";
		};

		const reveal = () => {
			const active = el.querySelector<HTMLElement>(
				'[aria-current="page"], [aria-pressed="true"]',
			);
			if (!active) return;
			const box = el.getBoundingClientRect();
			const tab = active.getBoundingClientRect();
			const start = tab.left - box.left + el.scrollLeft;
			const end = start + tab.width;
			if (start < el.scrollLeft) el.scrollLeft = start - 16;
			else if (end > el.scrollLeft + el.clientWidth)
				el.scrollLeft = end - el.clientWidth + 16;
		};

		reveal();
		mark();

		// The active tab moves when the route or the filter changes.
		const observer = new MutationObserver(() => {
			reveal();
			mark();
		});
		observer.observe(el, {
			subtree: true,
			attributes: true,
			attributeFilter: ["aria-current", "aria-pressed"],
		});

		el.addEventListener("scroll", mark, { passive: true });
		window.addEventListener("resize", mark);
		return () => {
			observer.disconnect();
			el.removeEventListener("scroll", mark);
			window.removeEventListener("resize", mark);
		};
	}, []);

	return (
		<div ref={ref} className="folder-tabs">
			{children}
		</div>
	);
}
