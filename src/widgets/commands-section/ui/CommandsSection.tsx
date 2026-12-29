import React from "react";
import { CommandsDirectory } from "@/features/commands-filter";

export function CommandsSection() {
  return (
    <section id="commands" className="band band-handbook">
      <div className="wrap">
        <CommandsDirectory />
      </div>
    </section>
  );
}
