import { Suspense, ViewTransition, type ReactNode } from "react";
import Loading from "@/app/loading";

/**
 * Page wrapper: directional slide on tagged navigations (#11) plus a
 * skeleton-to-content rise when data streams in. Header and tab bar stay put.
 */
export function AnimatedPage({ children, fallback = <Loading /> }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      default="none"
    >
      <div>
        <Suspense fallback={fallback}>
          <ViewTransition enter="slide-up" default="none">
            <div>{children}</div>
          </ViewTransition>
        </Suspense>
      </div>
    </ViewTransition>
  );
}
