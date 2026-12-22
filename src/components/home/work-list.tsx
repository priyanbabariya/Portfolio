"use client";

import { cn } from "@/lib/utils";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export interface Job {
  company: string;
  title: string;
  href: string;
  logoUrl: string;
  period: string;
  points: string[];
}

export function WorkList({ jobs }: { jobs: Job[] }) {
  const [open, setOpen] = useState(0);

  return (
    <ol className="jobs">
      {jobs.map((job, i) => {
        const isOpen = open === i;
        return (
          <li key={job.company} className={cn("job", isOpen && "is-open")}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`job-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="job-logo">
                  <Image src={job.logoUrl} alt="" width={64} height={64} />
                </span>
                <span className="job-name">{job.company}</span>
                <span className="job-meta">
                  {job.title}
                  <br />
                  {job.period}
                </span>
                <Plus className="job-plus" aria-hidden />
              </button>
            </h3>
            <div id={`job-${i}`} className="job-body" {...{ inert: !isOpen }}>
              <div>
                <ul>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <a href={job.href} target="_blank" rel="noopener noreferrer">
                  Visit {job.company}
                  <ArrowUpRight aria-hidden />
                </a>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
