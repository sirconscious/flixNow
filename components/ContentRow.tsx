import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { ReactNode } from "react";

interface ContentRowProps {
  title: string;
  children: ReactNode;
}

export function ContentRow({ title, children }: ContentRowProps) {
  return (
    <section className="space-y-3 px-4 sm:px-6">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <ScrollArea>
        <div className="flex gap-3 pb-2">{children}</div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}
