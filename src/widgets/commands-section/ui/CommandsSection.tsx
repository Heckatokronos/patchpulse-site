import React from "react";
import { CommandsDirectory } from "@/features/commands-filter";

export function CommandsSection() {
  return (
    <section id="commands" className="band">
      <div className="wrap">
        <CommandsDirectory />
      </div>
    </section>
  );
}
